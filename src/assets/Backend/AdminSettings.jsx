import { useEffect, useRef, useState } from "react";
import "../Backend/Css/AdminAccount.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > SETTINGS ("acc-" class, Profile page er shathe ek CSS)
   Rakhbe: src/assets/Backend/AdminSettings.jsx   (/admin/settings)

   Backend (pore banabo):
   GET /api/admin/settings  -> { data: { site_name, tagline, ..., logo_url, favicon_url } }
   PUT /api/admin/settings  FormData: niche FIELDS er shob key + logo / favicon (file),
                            remove_logo / remove_favicon (1), toggle gula "1" / "0"
   API na thakle (404/405) page ta khule, upore notice dekhay.
   ===================================================== */

const API = {
  get: () => apiRequest("/admin/settings"),
  save: (fd) => apiRequest("/admin/settings", { method: "PUT", body: fd }),
};

const IMAGE_MAX_MB = 2;

/* Tab + field. Notun setting lagle ekhane add korlei form e chole ashbe. */
const TABS = [
  {
    key: "general",
    label: "General",
    icon: "globe",
    desc: "Website name and branding.",
    fields: [
      { key: "site_name", label: "Website name", required: true, max: 100, placeholder: "Akashbari Medical Services" },
      { key: "tagline", label: "Tagline", max: 150, placeholder: "Your trusted medical travel partner" },
      { key: "logo", label: "Logo", type: "image", hint: "PNG or SVG with a clear background works best." },
      { key: "favicon", label: "Browser icon (favicon)", type: "image", hint: "Square image, 64 × 64 px or larger." },
      { key: "footer_text", label: "Footer text", type: "textarea", max: 300, wide: true, placeholder: "© Akashbari Medical Services. All rights reserved." },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    icon: "phone",
    desc: "Shown in the website header, footer and contact page.",
    fields: [
      { key: "hotline", label: "Hotline", type: "tel", max: 20, placeholder: "+880 1XXX-XXXXXX" },
      { key: "whatsapp", label: "WhatsApp number", type: "tel", max: 20, placeholder: "+880 1XXX-XXXXXX" },
      { key: "email", label: "Email", type: "email", max: 150, placeholder: "info@example.com" },
      { key: "office_hours", label: "Office hours", max: 100, placeholder: "Sat to Thu, 9:00 AM to 8:00 PM" },
      { key: "address", label: "Office address", type: "textarea", max: 300, wide: true, placeholder: "House, road, area, city" },
      { key: "map_url", label: "Google Maps link", type: "url", max: 500, wide: true, placeholder: "https://maps.google.com/..." },
    ],
  },
  {
    key: "social",
    label: "Social links",
    icon: "share",
    desc: "Leave a box empty to hide that icon on the website.",
    fields: [
      { key: "facebook_url", label: "Facebook", type: "url", max: 300, placeholder: "https://facebook.com/..." },
      { key: "instagram_url", label: "Instagram", type: "url", max: 300, placeholder: "https://instagram.com/..." },
      { key: "youtube_url", label: "YouTube", type: "url", max: 300, placeholder: "https://youtube.com/..." },
      { key: "linkedin_url", label: "LinkedIn", type: "url", max: 300, placeholder: "https://linkedin.com/company/..." },
      { key: "x_url", label: "X (Twitter)", type: "url", max: 300, placeholder: "https://x.com/..." },
      { key: "tiktok_url", label: "TikTok", type: "url", max: 300, placeholder: "https://tiktok.com/@..." },
    ],
  },
  {
    key: "notifications",
    label: "Notifications",
    icon: "bell",
    desc: "Get an email when a new request comes from the website.",
    fields: [
      { key: "notify_email", label: "Send emails to", type: "email", max: 150, wide: true, placeholder: "team@example.com", hint: "Separate more than one email with a comma." },
      { key: "notify_new_query", label: "New patient query", type: "toggle", hint: "When someone sends the contact form." },
      { key: "notify_medicine_request", label: "New medicine request", type: "toggle", hint: "When someone asks for a medicine." },
      { key: "notify_urgent_only", label: "Urgent requests only", type: "toggle", hint: "Skip emails for regular medicine requests." },
    ],
  },
];

const ALL_FIELDS = TABS.reduce((a, t) => a.concat(t.fields), []);
const TEXT_FIELDS = ALL_FIELDS.filter((f) => f.type !== "image" && f.type !== "toggle");
const TOGGLES = ALL_FIELDS.filter((f) => f.type === "toggle");
const IMAGES = ALL_FIELDS.filter((f) => f.type === "image");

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
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 20h16" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  undo: <><path d="M9 14L4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></>,
};
const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name]}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const notReady = (err) => Boolean(err) && (err.status === 404 || err.status === 405);

const errorText = (err) => {
  if (notReady(err)) return "The settings API is not ready yet. Your changes were not saved.";
  if (err && err.status === 403) return "You do not have permission for Settings.";
  return (err && err.message) || "Something went wrong.";
};

const toBool = (v) => v === true || v === 1 || v === "1" || v === "true";

/* API er data -> form er value */
const fromApi = (d) => {
  const v = {};
  TEXT_FIELDS.forEach((f) => {
    v[f.key] = d && d[f.key] !== null && d[f.key] !== undefined ? String(d[f.key]) : "";
  });
  TOGGLES.forEach((f) => {
    v[f.key] = d ? toBool(d[f.key]) : false;
  });
  IMAGES.forEach((f) => {
    v[`${f.key}_url`] = (d && d[`${f.key}_url`]) || "";
  });
  return v;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (f, value) => {
  const v = typeof value === "string" ? value.trim() : value;
  if (f.required && !v) return `Enter the ${f.label.toLowerCase()}.`;
  if (!v || typeof v !== "string") return "";
  if (f.max && v.length > f.max) return `Use up to ${f.max} characters.`;
  if (f.type === "email") {
    const list = v.split(",").map((x) => x.trim()).filter(Boolean);
    if (list.some((x) => !EMAIL_RE.test(x))) return "Enter a valid email address.";
  }
  if (f.type === "url" && !/^https?:\/\/\S+\.\S+/.test(v)) return "Enter a full link starting with https://";
  if (f.type === "tel" && !/^\+?[\d\s-]{7,20}$/.test(v)) return "Enter a valid phone number.";
  return "";
};

/* =====================================================
   PAGE
   ===================================================== */
const AdminSettings = () => {
  const [tab, setTab] = useState(TABS[0].key);
  const [saved, setSaved] = useState(fromApi(null)); // server e ja ache
  const [form, setForm] = useState(fromApi(null));
  const [files, setFiles] = useState({}); // { logo: File }
  const [removed, setRemoved] = useState({}); // { logo: true }
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [apiMissing, setApiMissing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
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
      const v = fromApi((res && res.data) || {});
      setSaved(v);
      setForm(v);
      setFiles({});
      setRemoved({});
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

  const changedKeys = ALL_FIELDS.filter((f) => {
    if (f.type === "image") return Boolean(files[f.key]) || Boolean(removed[f.key]);
    if (f.type === "toggle") return form[f.key] !== saved[f.key];
    return String(form[f.key]).trim() !== String(saved[f.key]).trim();
  }).map((f) => f.key);
  const dirty = changedKeys.length > 0;

  // Save na kore page chere gele browser shotorko kore
  useEffect(() => {
    if (!dirty) return undefined;
    const onLeave = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const setValue = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const pickImage = (key, file) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|svg\+xml|x-icon|vnd\.microsoft\.icon)$/.test(file.type)) {
      setErrors((e) => ({ ...e, [key]: "Choose a PNG, JPG, WEBP, SVG or ICO image." }));
      return;
    }
    if (file.size > IMAGE_MAX_MB * 1024 * 1024) {
      setErrors((e) => ({ ...e, [key]: `The image can be up to ${IMAGE_MAX_MB} MB.` }));
      return;
    }
    setErrors((e) => ({ ...e, [key]: "" }));
    setFiles((f) => ({ ...f, [key]: file }));
    setRemoved((r) => ({ ...r, [key]: false }));
  };

  const removeImage = (key) => {
    setFiles((f) => ({ ...f, [key]: null }));
    setRemoved((r) => ({ ...r, [key]: Boolean(saved[`${key}_url`]) }));
  };

  const discard = () => {
    setForm(saved);
    setFiles({});
    setRemoved({});
    setErrors({});
    setSaveError("");
  };

  const save = async () => {
    if (!dirty || saving) return;
    // Shob field check; bhul thakle oi tab e niye jay
    const errs = {};
    TEXT_FIELDS.forEach((f) => {
      const m = validateField(f, form[f.key]);
      if (m) errs[f.key] = m;
    });
    if (Object.keys(errs).length) {
      setErrors(errs);
      const bad = TABS.find((t) => t.fields.some((f) => errs[f.key]));
      if (bad) setTab(bad.key);
      setSaveError("Fix the highlighted boxes, then save again.");
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      const fd = new FormData();
      TEXT_FIELDS.forEach((f) => fd.append(f.key, String(form[f.key]).trim()));
      TOGGLES.forEach((f) => fd.append(f.key, form[f.key] ? "1" : "0"));
      IMAGES.forEach((f) => {
        if (files[f.key]) fd.append(f.key, files[f.key]);
        if (removed[f.key]) fd.append(`remove_${f.key}`, "1");
      });
      const res = await API.save(fd);
      const d = res && res.data;
      const next = d
        ? fromApi(d)
        : { ...form, ...IMAGES.reduce((a, f) => ({ ...a, [`${f.key}_url`]: removed[f.key] ? "" : form[`${f.key}_url`] }), {}) };
      setSaved(next);
      setForm(next);
      setFiles({});
      setRemoved({});
      notify("Settings saved.");
    } catch (err) {
      const fe = err && err.data && err.data.errors;
      if (fe) {
        const out = {};
        Object.keys(fe).forEach((k) => {
          out[k.replace(/^remove_/, "")] = Array.isArray(fe[k]) ? fe[k][0] : String(fe[k]);
        });
        setErrors(out);
        const bad = TABS.find((t) => t.fields.some((f) => out[f.key]));
        if (bad) setTab(bad.key);
        setSaveError("Fix the highlighted boxes, then save again.");
      } else {
        setSaveError(errorText(err));
      }
    }
    setSaving(false);
  };

  const current = TABS.find((t) => t.key === tab) || TABS[0];
  const tabHasError = (t) => t.fields.some((f) => errors[f.key]);
  const tabChanged = (t) => t.fields.some((f) => changedKeys.includes(f.key));

  return (
    <div className={`acc ${dirty ? "has-savebar" : ""}`}>
      <section className="acc-head">
        <div>
          <span className="acc-kicker">
            <Icon name="settings" size={15} /> System
          </span>
          <h2>Settings</h2>
          <p>Website name, contact details, social links and email alerts.</p>
        </div>
      </section>

      {apiMissing && (
        <div className="acc-banner acc-banner--info" role="status">
          <Icon name="info" />
          <span>The settings API is not connected yet, so saving will not work. Saved values will load here once the backend is added.</span>
        </div>
      )}
      {loadError && (
        <div className="acc-banner acc-banner--error" role="alert">
          <Icon name="alert" />
          <span>{loadError}</span>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      <div className="acc-settings">
        {/* Tabs */}
        <nav className="acc-tabs" role="tablist" aria-label="Settings sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`${tab === t.key ? "is-on" : ""} ${tabHasError(t) ? "has-error" : ""}`}
              onClick={() => setTab(t.key)}
            >
              <Icon name={t.icon} size={18} />
              <span>{t.label}</span>
              {tabHasError(t) ? <i className="acc-tab-flag is-error" title="Has errors" /> : tabChanged(t) ? <i className="acc-tab-flag" title="Unsaved changes" /> : null}
            </button>
          ))}
        </nav>

        {/* Form */}
        <section className="acc-card" role="tabpanel" aria-label={current.label}>
          <header className="acc-card-head">
            <div>
              <h3>{current.label}</h3>
              <p>{current.desc}</p>
            </div>
          </header>

          {loading ? (
            <div className="acc-fields">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="acc-field">
                  <span className="acc-skel" style={{ width: "40%" }} />
                  <span className="acc-skel acc-skel--input" />
                </div>
              ))}
            </div>
          ) : (
            <div className={`acc-fields ${current.key === "notifications" ? "acc-fields--list" : ""}`}>
              {current.fields.map((f) => {
                if (f.type === "toggle") {
                  return (
                    <label key={f.key} className="acc-toggle-row">
                      <span>
                        <strong>{f.label}</strong>
                        {f.hint && <small>{f.hint}</small>}
                      </span>
                      <input
                        type="checkbox"
                        className="acc-switch"
                        checked={Boolean(form[f.key])}
                        onChange={(e) => setValue(f.key, e.target.checked)}
                      />
                    </label>
                  );
                }
                if (f.type === "image") {
                  return (
                    <ImageField
                      key={f.key}
                      field={f}
                      url={removed[f.key] ? "" : form[`${f.key}_url`]}
                      file={files[f.key]}
                      error={errors[f.key]}
                      onPick={(file) => pickImage(f.key, file)}
                      onRemove={() => removeImage(f.key)}
                    />
                  );
                }
                const value = form[f.key];
                const common = {
                  value,
                  onChange: (e) => setValue(f.key, e.target.value),
                  onBlur: () => setErrors((er) => ({ ...er, [f.key]: validateField(f, form[f.key]) })),
                  placeholder: f.placeholder,
                  maxLength: f.max,
                  "aria-invalid": Boolean(errors[f.key]),
                };
                return (
                  <label key={f.key} className={`acc-field ${f.wide ? "acc-field--wide" : ""} ${errors[f.key] ? "has-error" : ""}`}>
                    <span className="acc-label">
                      {f.label}
                      {f.required && <em aria-hidden="true">*</em>}
                    </span>
                    {f.type === "textarea" ? (
                      <textarea rows="3" {...common} />
                    ) : (
                      <input type={f.type || "text"} {...common} />
                    )}
                    {errors[f.key] ? (
                      <small className="acc-err">{errors[f.key]}</small>
                    ) : f.hint ? (
                      <small className="acc-hint">{f.hint}</small>
                    ) : f.max && f.type === "textarea" ? (
                      <small className="acc-hint">
                        {String(value).length} / {f.max}
                      </small>
                    ) : null}
                  </label>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Save bar: kichu bodlale niche ashe */}
      {dirty && (
        <div className="acc-savebar" role="region" aria-label="Unsaved changes">
          <div className="acc-savebar-in">
            <span className={saveError ? "acc-err" : ""}>
              {saveError || `${changedKeys.length} unsaved ${changedKeys.length === 1 ? "change" : "changes"}`}
            </span>
            <div className="acc-btn-row">
              <button type="button" className="acc-btn acc-btn--ghost" onClick={discard} disabled={saving}>
                <Icon name="undo" size={16} /> Discard
              </button>
              <button type="button" className="acc-btn" onClick={save} disabled={saving}>
                {saving ? <span className="acc-spinner" aria-hidden="true" /> : <Icon name="check" size={17} />} Save settings
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div key={toast.id} className={`acc-toast acc-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* ---------------------------- Image field ---------------------------- */
const ImageField = ({ field, url, file, error, onPick, onRemove }) => {
  const [preview, setPreview] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const src = preview || url;

  return (
    <div className={`acc-field ${error ? "has-error" : ""}`}>
      <span className="acc-label">{field.label}</span>
      <div className="acc-image">
        <div className={`acc-image-box ${field.key === "favicon" ? "is-square" : ""}`}>
          {src ? <img src={src} alt="" /> : <Icon name="image" size={26} />}
        </div>
        <div className="acc-image-actions">
          <button type="button" className="acc-btn acc-btn--ghost acc-btn--sm" onClick={() => ref.current && ref.current.click()}>
            <Icon name="upload" size={16} /> {src ? "Change" : "Upload"}
          </button>
          {src && (
            <button type="button" className="acc-btn acc-btn--text acc-btn--sm" onClick={onRemove}>
              <Icon name="trash" size={16} /> Remove
            </button>
          )}
        </div>
      </div>
      {error ? <small className="acc-err">{error}</small> : field.hint ? <small className="acc-hint">{field.hint}</small> : null}
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
        hidden
        onChange={(e) => {
          const f = e.target.files && e.target.files[0];
          e.target.value = "";
          onPick(f);
        }}
      />
    </div>
  );
};

export default AdminSettings;