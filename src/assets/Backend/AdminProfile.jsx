import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/AdminAccount.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > MY PROFILE ("acc-" class, Settings page er shathe ek CSS)
   Rakhbe: src/assets/Backend/AdminProfile.jsx   (/admin/profile)

   Backend (pore banabo):
   GET  /api/admin/profile            -> { data: { id, name, email, phone, role, photo_url, created_at, last_login_at } }
   PUT  /api/admin/profile            FormData: name, email, phone, photo (file), remove_photo (1)
   PUT  /api/admin/profile/password   current_password, password, password_confirmation
   API na thakle (404/405) page ta khule, upore notice dekhay.
   ===================================================== */

const API = {
  get: () => apiRequest("/admin/profile"),
  save: (fd) => apiRequest("/admin/profile", { method: "PUT", body: fd }),
  password: (fd) => apiRequest("/admin/profile/password", { method: "PUT", body: fd }),
};

const PHOTO_MAX_MB = 2;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/* ---------------------------- ICONS ---------------------------- */
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};
const paths = {
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};
const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name]}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const notReady = (err) => Boolean(err) && (err.status === 404 || err.status === 405);

const errorText = (err) => {
  if (notReady(err)) return "The profile API is not ready yet. Your changes were not saved.";
  if (err && err.status === 403) return "You do not have permission to do this.";
  return (err && err.message) || "Something went wrong.";
};

/* Laravel er { errors: { field: [msg] } } -> { field: msg } */
const fieldErrors = (err) => {
  const errs = err && err.data && err.data.errors;
  if (!errs) return null;
  const out = {};
  Object.keys(errs).forEach((k) => {
    out[k] = Array.isArray(errs[k]) ? errs[k][0] : String(errs[k]);
  });
  return out;
};

const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const initialsOf = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Password koto shokto (0-4) */
const strengthOf = (p) => {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 8) s += 1;
  if (p.length >= 12) s += 1;
  if (/[a-z]/i.test(p) && /\d/.test(p)) s += 1;
  if (/[^a-z0-9]/i.test(p) || (/[a-z]/.test(p) && /[A-Z]/.test(p))) s += 1;
  return Math.min(4, s);
};
const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];

const EMPTY = { name: "", email: "", phone: "", role: "", photo_url: "", created_at: "", last_login_at: "" };

/* =====================================================
   PAGE
   ===================================================== */
const AdminProfile = () => {
  const [profile, setProfile] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [apiMissing, setApiMissing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState(null);

  const notify = (text, type = "success") => setToast({ text, type, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await API.get();
      const d = (res && res.data) || {};
      setProfile({ ...EMPTY, ...d, phone: d.phone || "", photo_url: d.photo_url || "" });
      setApiMissing(false);
    } catch (err) {
      if (notReady(err)) setApiMissing(true);
      else setLoadError(errorText(err));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const onSaved = (d) => {
    const next = { ...profile, ...d };
    setProfile(next);
    // AdminLayout chaile ei event shune header er naam/chobi bodlate pare
    window.dispatchEvent(new CustomEvent("admin:profile", { detail: next }));
  };

  return (
    <div className="acc">
      <section className="acc-head">
        <div>
          <span className="acc-kicker">
            <Icon name="user" size={15} /> Account
          </span>
          <h2>My Profile</h2>
          <p>Update your name, contact details, photo and password.</p>
        </div>
      </section>

      {apiMissing && (
        <div className="acc-banner acc-banner--info" role="status">
          <Icon name="info" />
          <span>The profile API is not connected yet, so saving will not work. The page will load your real profile once the backend is added.</span>
        </div>
      )}
      {loadError && (
        <div className="acc-banner acc-banner--error" role="alert">
          <Icon name="alert" />
          <span>{loadError}</span>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      <div className="acc-grid">
        <ProfileCard profile={profile} loading={loading} />
        <div className="acc-stack">
          <DetailsForm key={`d-${profile.email}-${loading}`} profile={profile} loading={loading} onSaved={onSaved} notify={notify} />
          <PasswordForm notify={notify} />
        </div>
      </div>

      {toast && (
        <div key={toast.id} className={`acc-toast acc-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* ---------------------------- Left card ---------------------------- */
const ProfileCard = ({ profile, loading }) => (
  <aside className="acc-card acc-profile">
    <div className="acc-profile-cover" aria-hidden="true" />
    <div className="acc-avatar acc-avatar--xl">
      {profile.photo_url ? <img src={profile.photo_url} alt="" /> : loading ? null : initialsOf(profile.name)}
    </div>
    {loading ? (
      <div className="acc-profile-skel">
        <span className="acc-skel" style={{ width: "60%" }} />
        <span className="acc-skel" style={{ width: "40%" }} />
      </div>
    ) : (
      <>
        <h3>{profile.name || "Your name"}</h3>
        {profile.role && <span className="acc-role">{profile.role}</span>}
      </>
    )}
    <ul className="acc-profile-facts">
      <li>
        <Icon name="mail" size={16} />
        <span>{profile.email || "-"}</span>
      </li>
      <li>
        <Icon name="shield" size={16} />
        <span>{profile.role || "Role not set"}</span>
      </li>
      {profile.created_at && (
        <li>
          <Icon name="user" size={16} />
          <span>Member since {fmtDate(profile.created_at)}</span>
        </li>
      )}
      {profile.last_login_at && (
        <li>
          <Icon name="clock" size={16} />
          <span>Last login {fmtDate(profile.last_login_at)}</span>
        </li>
      )}
    </ul>
  </aside>
);

/* ---------------------------- Details form ---------------------------- */
const DetailsForm = ({ profile, loading, onSaved, notify }) => {
  const [form, setForm] = useState({ name: profile.name, email: profile.email, phone: profile.phone });
  const [photo, setPhoto] = useState(null); // notun file
  const [preview, setPreview] = useState("");
  const [removePhoto, setRemovePhoto] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return undefined;
    }
    const u = URL.createObjectURL(photo);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);

  const shownPhoto = preview || (removePhoto ? "" : profile.photo_url);
  const dirty =
    form.name.trim() !== (profile.name || "") ||
    form.email.trim() !== (profile.email || "") ||
    form.phone.trim() !== (profile.phone || "") ||
    Boolean(photo) ||
    removePhoto;

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };

  const pickPhoto = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!PHOTO_TYPES.includes(f.type)) {
      setErrors((x) => ({ ...x, photo: "Choose a JPG, PNG or WEBP image." }));
      return;
    }
    if (f.size > PHOTO_MAX_MB * 1024 * 1024) {
      setErrors((x) => ({ ...x, photo: `The photo can be up to ${PHOTO_MAX_MB} MB.` }));
      return;
    }
    setErrors((x) => ({ ...x, photo: "" }));
    setPhoto(f);
    setRemovePhoto(false);
  };

  const dropPhoto = () => {
    setPhoto(null);
    setRemovePhoto(Boolean(profile.photo_url));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter your name.";
    if (!form.email.trim()) e.email = "Enter your email.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address.";
    if (form.phone.trim() && !/^\+?[\d\s-]{7,20}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!dirty || saving || !validate()) return;
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("email", form.email.trim());
      fd.append("phone", form.phone.trim());
      if (photo) fd.append("photo", photo);
      if (removePhoto) fd.append("remove_photo", "1");
      const res = await API.save(fd);
      const d = (res && res.data) || {};
      onSaved({
        name: d.name || form.name.trim(),
        email: d.email || form.email.trim(),
        phone: d.phone !== undefined ? d.phone || "" : form.phone.trim(),
        photo_url: d.photo_url !== undefined ? d.photo_url || "" : removePhoto ? "" : profile.photo_url,
      });
      notify("Profile saved.");
    } catch (err) {
      const fe = fieldErrors(err);
      if (fe) setErrors(fe);
      else setError(errorText(err));
    }
    setSaving(false);
  };

  return (
    <form className="acc-card" onSubmit={submit} noValidate>
      <header className="acc-card-head">
        <div>
          <h3>Personal details</h3>
          <p>This name and photo show in the admin header.</p>
        </div>
      </header>

      <div className="acc-photo-row">
        <div className="acc-avatar acc-avatar--lg">{shownPhoto ? <img src={shownPhoto} alt="" /> : initialsOf(form.name)}</div>
        <div className="acc-photo-actions">
          <div className="acc-btn-row">
            <button type="button" className="acc-btn acc-btn--ghost acc-btn--sm" onClick={() => fileRef.current && fileRef.current.click()} disabled={loading}>
              <Icon name="camera" size={16} /> {shownPhoto ? "Change photo" : "Upload photo"}
            </button>
            {shownPhoto && (
              <button type="button" className="acc-btn acc-btn--text acc-btn--sm" onClick={dropPhoto}>
                <Icon name="trash" size={16} /> Remove
              </button>
            )}
          </div>
          <small className={errors.photo ? "acc-err" : "acc-hint"}>{errors.photo || `JPG, PNG or WEBP, up to ${PHOTO_MAX_MB} MB.`}</small>
          <input ref={fileRef} type="file" accept={PHOTO_TYPES.join(",")} onChange={pickPhoto} hidden />
        </div>
      </div>

      <div className="acc-fields">
        <Field label="Full name" error={errors.name} required>
          <input type="text" value={form.name} onChange={set("name")} autoComplete="name" disabled={loading} maxLength={100} />
        </Field>
        <Field label="Email" error={errors.email} required>
          <input type="email" value={form.email} onChange={set("email")} autoComplete="email" disabled={loading} maxLength={150} />
        </Field>
        <Field label="Phone" error={errors.phone} hint="Optional">
          <input type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" disabled={loading} placeholder="+880 1XXX-XXXXXX" maxLength={20} />
        </Field>
        <Field label="Role" hint="Only a super admin can change roles">
          <input type="text" value={profile.role || ""} disabled readOnly />
        </Field>
      </div>

      {error && (
        <div className="acc-banner acc-banner--error" role="alert">
          <Icon name="alert" /> <span>{error}</span>
        </div>
      )}

      <footer className="acc-card-foot">
        <button type="submit" className="acc-btn" disabled={!dirty || saving || loading}>
          {saving ? <span className="acc-spinner" aria-hidden="true" /> : <Icon name="check" size={17} />} Save changes
        </button>
      </footer>
    </form>
  );
};

/* ---------------------------- Password form ---------------------------- */
const PasswordForm = ({ notify }) => {
  const [form, setForm] = useState({ current: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const strength = useMemo(() => strengthOf(form.password), [form.password]);
  const rules = [
    { ok: form.password.length >= 8, text: "At least 8 characters" },
    { ok: /[a-z]/i.test(form.password) && /\d/.test(form.password), text: "Letters and numbers" },
    { ok: Boolean(form.password) && form.password !== form.current, text: "Different from the current password" },
  ];

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.current) e.current = "Enter your current password.";
    if (!rules[0].ok || !rules[1].ok) e.password = "Use at least 8 characters with letters and numbers.";
    else if (!rules[2].ok) e.password = "Choose a password different from the current one.";
    if (form.confirm !== form.password) e.confirm = "The passwords do not match.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("current_password", form.current);
      fd.append("password", form.password);
      fd.append("password_confirmation", form.confirm);
      await API.password(fd);
      setForm({ current: "", password: "", confirm: "" });
      notify("Password changed.");
    } catch (err) {
      const fe = fieldErrors(err);
      if (fe) {
        setErrors({
          current: fe.current_password || "",
          password: fe.password || "",
          confirm: fe.password_confirmation || "",
        });
      } else setError(errorText(err));
    }
    setSaving(false);
  };

  const type = show ? "text" : "password";
  const filled = form.current || form.password || form.confirm;

  return (
    <form className="acc-card" onSubmit={submit} noValidate>
      <header className="acc-card-head">
        <div>
          <h3>Change password</h3>
          <p>You stay logged in on this device after changing it.</p>
        </div>
        <button type="button" className="acc-btn acc-btn--text acc-btn--sm" onClick={() => setShow((v) => !v)} aria-pressed={show}>
          <Icon name={show ? "eyeOff" : "eye"} size={16} /> {show ? "Hide" : "Show"}
        </button>
      </header>

      <div className="acc-fields">
        <Field label="Current password" error={errors.current} required wide>
          <input type={type} value={form.current} onChange={set("current")} autoComplete="current-password" />
        </Field>
        <Field label="New password" error={errors.password} required>
          <input type={type} value={form.password} onChange={set("password")} autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password" error={errors.confirm} required>
          <input type={type} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
        </Field>
      </div>

      {form.password && (
        <div className="acc-strength">
          <div className={`acc-strength-bar is-${strength}`} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <small>{STRENGTH[strength]}</small>
        </div>
      )}
      <ul className="acc-rules">
        {rules.map((r) => (
          <li key={r.text} className={r.ok ? "is-ok" : ""}>
            <Icon name={r.ok ? "check" : "lock"} size={14} /> {r.text}
          </li>
        ))}
      </ul>

      {error && (
        <div className="acc-banner acc-banner--error" role="alert">
          <Icon name="alert" /> <span>{error}</span>
        </div>
      )}

      <footer className="acc-card-foot">
        <button type="submit" className="acc-btn" disabled={!filled || saving}>
          {saving ? <span className="acc-spinner" aria-hidden="true" /> : <Icon name="lock" size={17} />} Update password
        </button>
      </footer>
    </form>
  );
};

/* ---------------------------- Field ---------------------------- */
const Field = ({ label, error, hint, required, wide, children }) => (
  <label className={`acc-field ${wide ? "acc-field--wide" : ""} ${error ? "has-error" : ""}`}>
    <span className="acc-label">
      {label}
      {required && <em aria-hidden="true">*</em>}
    </span>
    {children}
    {error ? <small className="acc-err">{error}</small> : hint ? <small className="acc-hint">{hint}</small> : null}
  </label>
);

export default AdminProfile;
