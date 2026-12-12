import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/TestimonialsAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > HOME PAGE > TESTIMONIALS
   Rakhbe: tomar admin Banner.jsx / Offer.jsx / Achievements.jsx je folder e ache, SEI folder e
   (Testimonials.jsx naame, purono "Hello From Testimonials" er jaygay)
   Design: Banner er "bna-", Offer er "ofa-" ar nijer "tsa-" class

   Laravel API:
   GET    /api/admin/testimonials              lekha + shob review + limits
   PUT    /api/admin/testimonials/settings     bam pasher lekha save
   POST   /api/admin/testimonials              notun review (photo optional)
   PUT    /api/admin/testimonials/{id}         review bodlano
   DELETE /api/admin/testimonials/{id}
   POST   /api/admin/testimonials/reorder      ids[]
   ===================================================== */

const tstApi = {
  get: () => apiRequest("/admin/testimonials"),
  saveSettings: (fd) => apiRequest("/admin/testimonials/settings", { method: "PUT", body: fd }),
  add: (fd) => apiRequest("/admin/testimonials", { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`/admin/testimonials/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`/admin/testimonials/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest("/admin/testimonials/reorder", { method: "POST", body: fd }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_testimonials: 20,
  max_text: 600,
  max_image_kb: 1024,
  min_image_size: 100,
  min_seconds: 3,
  max_seconds: 20,
};

const SETTING_KEYS = ["label", "heading", "highlight", "heading_end", "subtitle", "button_label", "button_link", "auto_seconds"];

const EMPTY_SETTINGS = {
  label: "",
  heading: "",
  highlight: "",
  heading_end: "",
  subtitle: "",
  button_label: "",
  button_link: "",
  auto_seconds: "6",
};

const EMPTY_FORM = { name: "", location: "Dhaka, Bangladesh", tag: "", rating: 5, text: "", is_active: true };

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
  quote: <><path d="M4 11h5v6H4zM4 11c0-3 1.5-5 5-6M14 11h5v6h-5zM14 11c0-3 1.5-5 5-6" /></>,
  text: <><path d="M4 6V4h16v2M12 4v16M9 20h6" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  eye2: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
  link: <><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1" /><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" /></>,
  pin: <><path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

const StarIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path fill="currentColor" d="M12 2.5l2.94 6.1 6.56.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.56-.9L12 2.5z" />
  </svg>
);

const Stars = ({ n, size = 14 }) => (
  <span className="tsa-stars" role="img" aria-label={`${n} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={i <= n ? "on" : ""}>
        <StarIcon size={size} />
      </span>
    ))}
  </span>
);

/* Naam er prothom 2 akkhor ("Dr." bad diye) */
const initials = (name) =>
  String(name || "")
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

/* Chobi na thakle (ba load na hole) naam er akkhor */
const Avatar = ({ src, name, size = 48 }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <span className="tsa-avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}>
      {src && !failed ? <img src={src} alt="" onError={() => setFailed(true)} /> : <b>{initials(name)}</b>}
    </span>
  );
};

/* ---------------------------- HELPERS ---------------------------- */

/* Laravel 422: { errors: { name: ["..."] } } -> { name: "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

const normalizeSettings = (s) => {
  const src = s || {};
  return SETTING_KEYS.reduce((o, k) => {
    const v = src[k];
    o[k] = v === null || v === undefined ? EMPTY_SETTINGS[k] : String(v);
    return o;
  }, {});
};

const readImageSize = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

/* Upload er age chobi check (server o abar check kore) */
const checkImage = async (file, limits) => {
  if (!/^image\/(jpe?g|pjpeg|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP image.";
  if (file.size > limits.max_image_kb * 1024) return `The photo must be ${Math.round(limits.max_image_kb / 1024)} MB or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < limits.min_image_size || height < limits.min_image_size) {
    return `This photo is ${width} x ${height} px. Use at least ${limits.min_image_size} x ${limits.min_image_size} px.`;
  }
  return "";
};

/* =====================================================
   PAGE
   ===================================================== */
const TestimonialsAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [items, setItems] = useState([]);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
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
      const res = await tstApi.get();
      const data = (res && res.data) || {};
      const s = normalizeSettings(data.settings);
      setSettings(s);
      setSaved(s);
      setItems(Array.isArray(data.testimonials) ? data.testimonials : []);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The testimonials API is not ready on the server yet (/api/admin/testimonials)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading testimonials...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bna-banner bna-banner--error" role="alert">
        <Icon name="alert" />
        <span>{loadError}</span>
        <button type="button" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="bna ofa tsa">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} setSaved={setSaved} items={items} limits={limits} notify={notify} />
      <ReviewsCard items={items} setItems={setItems} limits={limits} notify={notify} />

      {toast && (
        <div key={toast.id} className={`bna-toast bna-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* =====================================================
   BAM PASHER LEKHA (heading, subtitle, button, auto time)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, setSaved, items, limits, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(saved), [settings, saved]);

  const shown = items.filter((x) => x.is_active);
  const avg = shown.length ? shown.reduce((s, x) => s + Number(x.rating || 0), 0) / shown.length : 0;

  // Save na kore page chhere gele shotorko kore
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;

    // Chhoto check (server o check kore)
    const local = {};
    const label = settings.button_label.trim();
    const link = settings.button_link.trim();
    const secs = Number(settings.auto_seconds);
    if (!settings.heading.trim()) local.heading = "Write the section heading.";
    if (label && !link) local.button_link = "Write the button link, or clear the button text.";
    if (link && !label) local.button_label = "Write the button text, or clear the button link.";
    if (link && !/^(\/|https?:\/\/)/i.test(link)) local.button_link = "Use a page link like /contact or a full https:// link.";
    if (!Number.isInteger(secs) || secs < limits.min_seconds || secs > limits.max_seconds) {
      local.auto_seconds = `Use ${limits.min_seconds} to ${limits.max_seconds} seconds.`;
    }
    if (Object.keys(local).length) {
      setErrors(local);
      notify("Please fix the marked fields.", "error");
      return;
    }

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    SETTING_KEYS.forEach((k) => fd.append(k, String(settings[k]).trim()));
    try {
      const res = await tstApi.saveSettings(fd);
      const s = normalizeSettings(res.data);
      setSettings(s);
      setSaved(s);
      notify("Section text saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(er.message, "error");
    }
    setSaving(false);
  };

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Section text</h3>
          <p>The heading, short text and button on the left side of the reviews.</p>
        </div>
      </header>

      <div className="bna-card-body tsa-settings">
        {/* Choto preview (website er moto) */}
        <div className="tsa-preview" aria-label="Section preview">
          <span className="ofa-preview-label">
            <Icon name="eye2" size={13} /> Preview
          </span>
          {settings.label.trim() && <span className="tsa-preview-label">{settings.label}</span>}
          <h4>
            {settings.heading || "Heading"} {settings.highlight.trim() && <span>{settings.highlight}</span>} {settings.heading_end}
          </h4>
          {settings.subtitle.trim() && <p>{settings.subtitle}</p>}

          {shown.length > 0 && (
            <div className="tsa-preview-score">
              <strong>{avg.toFixed(1)}</strong>
              <div>
                <Stars n={Math.round(avg)} size={14} />
                <small>Average rating from {shown.length} patient reviews</small>
              </div>
            </div>
          )}

          {shown.length > 0 && (
            <div className="tsa-preview-faces" aria-hidden="true">
              {shown.slice(0, 6).map((x) => (
                <Avatar key={x.id} src={x.image_url} name={x.name} size={34} />
              ))}
            </div>
          )}

          {settings.button_label.trim() && settings.button_link.trim() && <span className="tsa-preview-btn">{settings.button_label} →</span>}
        </div>

        <div className="tsa-fields">
          <Field label="Small label on top" optional hint='Like "Testimonials".' error={errors.label}>
            <input value={settings.label} maxLength={60} onChange={(e) => set("label", e.target.value)} placeholder="Testimonials" />
          </Field>

          <div className="tsa-head-row">
            <Field label="Heading" error={errors.heading}>
              <input value={settings.heading} maxLength={80} onChange={(e) => set("heading", e.target.value)} placeholder="What our" />
            </Field>
            <Field label="Coloured words" optional error={errors.highlight}>
              <input value={settings.highlight} maxLength={60} onChange={(e) => set("highlight", e.target.value)} placeholder="patients say" />
            </Field>
            <Field label="Last words" optional error={errors.heading_end}>
              <input value={settings.heading_end} maxLength={60} onChange={(e) => set("heading_end", e.target.value)} placeholder="about us" />
            </Field>
          </div>

          <Field label="Short text" optional error={errors.subtitle}>
            <textarea
              rows={3}
              value={settings.subtitle}
              maxLength={300}
              onChange={(e) => set("subtitle", e.target.value)}
              placeholder="Making patient's life easier with our services."
            />
          </Field>

          <div className="bna-row">
            <Field label="Button text" optional hint="Leave both empty to hide the button." error={errors.button_label}>
              <input value={settings.button_label} maxLength={40} onChange={(e) => set("button_label", e.target.value)} placeholder="Share Your Experience" />
            </Field>
            <Field label="Button link" optional error={errors.button_link}>
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={settings.button_link} maxLength={255} onChange={(e) => set("button_link", e.target.value)} placeholder="/contact" />
              </div>
            </Field>
          </div>

          <Field label="Next review after (seconds)" hint="The slider moves to the next review after this many seconds." error={errors.auto_seconds}>
            <input
              className="tsa-seconds"
              type="number"
              min={limits.min_seconds}
              max={limits.max_seconds}
              value={settings.auto_seconds}
              onChange={(e) => set("auto_seconds", e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className={`bna-savebar ${dirty ? "is-dirty" : ""}`}>
        <span>
          {dirty ? (
            <>
              <i className="bna-dot" aria-hidden="true" /> You have unsaved changes
            </>
          ) : (
            <>
              <Icon name="check" size={16} /> All changes saved
            </>
          )}
        </span>
        <div>
          <button
            type="button"
            className="bna-btn bna-btn--ghost"
            onClick={() => {
              setSettings(saved);
              setErrors({});
            }}
            disabled={!dirty || saving}
          >
            Discard
          </button>
          <button type="submit" className="bna-btn" disabled={!dirty || saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save text
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   REVIEW LIST
   ===================================================== */
const ReviewsCard = ({ items, setItems, limits, notify }) => {
  const [busyId, setBusyId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);

  const full = items.length >= limits.max_testimonials;
  const activeCount = items.filter((x) => x.is_active).length;

  /* ---------- On / off ---------- */
  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await tstApi.update(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `${item.name}'s review is now shown on the website.` : `${item.name}'s review is now hidden.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  /* ---------- Delete ---------- */
  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await tstApi.remove(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify("Review deleted.");
    } catch (err) {
      notify(err.message, "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  /* ---------- Order ---------- */
  const saveOrder = async (next, before) => {
    setItems(next);
    try {
      const fd = new FormData();
      next.forEach((x) => fd.append("ids[]", x.id));
      const res = await tstApi.reorder(fd);
      if (res && Array.isArray(res.data)) setItems(res.data);
    } catch (err) {
      setItems(before);
      notify(err.message, "error");
    }
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    const before = items;
    const next = items.slice();
    const [it] = next.splice(index, 1);
    next.splice(to, 0, it);
    saveOrder(next, before);
  };

  const onDropRow = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const before = items;
    const next = items.slice();
    const from = next.findIndex((x) => x.id === dragId);
    const to = next.findIndex((x) => x.id === targetId);
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    setDragId(null);
    saveOrder(next, before);
  };

  /* Modal theke save hole list update */
  const onSaved = (item, isNew) => {
    setItems((l) => (isNew ? l.concat(item) : l.map((x) => (x.id === item.id ? item : x))));
    setEditing(null);
    notify(isNew ? "Review added." : "Review updated.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="quote" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Patient reviews</h3>
          <p>
            {items.length} of {limits.max_testimonials} used · {activeCount} shown on the website.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setEditing("new")} disabled={full}>
          <Icon name="plus" /> Add review
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 1 && (
          <p className="bna-hint tsa-hint">
            <Icon name="grip" size={16} /> Drag a review or use the arrows to change the order on the website.
          </p>
        )}

        {items.length === 0 && (
          <button type="button" className="bna-drop tsa-empty" onClick={() => setEditing("new")}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>Add the first review</strong>
            <small>The section is hidden on the website until a review is shown.</small>
          </button>
        )}

        <div className="tsa-list">
          {items.map((x, i) => (
            <article
              key={x.id}
              className={`tsa-item ${x.is_active ? "" : "is-off"} ${dragId === x.id ? "is-dragging" : ""}`}
              draggable
              onDragStart={() => setDragId(x.id)}
              onDragEnd={() => setDragId(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDropRow(x.id)}
            >
              <span className="tsa-no">{i + 1}</span>

              <div className="tsa-main">
                <Avatar src={x.image_url} name={x.name} size={52} />
                <div className="tsa-info">
                  <div className="tsa-name-row">
                    <strong>{x.name}</strong>
                    <Stars n={x.rating} />
                  </div>
                  <div className="tsa-meta">
                    {x.location && (
                      <span>
                        <Icon name="pin" size={13} /> {x.location}
                      </span>
                    )}
                    {x.tag && <span className="tsa-tag">{x.tag}</span>}
                  </div>
                  <p>“{x.text}”</p>
                </div>
                {busyId === x.id && (
                  <span className="tsa-busy">
                    <span className="bna-spinner" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="tsa-actions">
                <span className={`bna-pill ${x.is_active ? "is-on" : ""}`}>
                  <i aria-hidden="true" />
                  {x.is_active ? "Shown" : "Hidden"}
                </span>
                <label className="bna-switch" title={x.is_active ? "Hide this review" : "Show this review"}>
                  <input type="checkbox" checked={x.is_active} disabled={busyId === x.id} onChange={() => toggle(x)} />
                  <span aria-hidden="true" />
                </label>
                <div className="bna-tools">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up">
                    <Icon name="up" size={16} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title="Move down">
                    <Icon name="down" size={16} />
                  </button>
                  <button type="button" onClick={() => setEditing(x)} aria-label={`Edit ${x.name}`} title="Edit">
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="is-danger" onClick={() => setDeleting(x)} aria-label={`Delete ${x.name}`} title="Delete">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {items.length > 0 && !full && (
          <button type="button" className="bna-drop tsa-add" onClick={() => setEditing("new")}>
            <Icon name="plus" size={20} />
            <strong>Add a review</strong>
          </button>
        )}
      </div>

      {editing && <ReviewForm item={editing === "new" ? null : editing} limits={limits} onClose={() => setEditing(null)} onSaved={onSaved} />}

      {deleting && (
        <Modal title="Delete this review?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The review from <strong>{deleting.name}</strong> and its photo will be removed from the website. This cannot be undone. To hide it for now,
              turn its switch off instead.
            </p>
            <div className="bna-modal-foot">
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button type="button" className="bna-btn bna-btn--red" onClick={confirmDelete} disabled={busyId === deleting.id}>
                {busyId === deleting.id ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="trash" />}
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
};

/* =====================================================
   ADD / EDIT FORM (modal)
   ===================================================== */
const ReviewForm = ({ item, limits, onClose, onSaved }) => {
  const isNew = !item;
  const fileRef = useRef(null);
  const [form, setForm] = useState(() =>
    isNew
      ? EMPTY_FORM
      : {
          name: item.name,
          location: item.location || "",
          tag: item.tag || "",
          rating: item.rating,
          text: item.text,
          is_active: item.is_active,
        }
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(isNew ? "" : item.image_url || "");
  const [removeImage, setRemoveImage] = useState(false);
  const [hoverStar, setHoverStar] = useState(0);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Local preview URL muche fela (memory leak na hoy)
  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const pickFile = async (f) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!f) return;
    const problem = await checkImage(f, limits);
    if (problem) {
      setErrors((er) => ({ ...er, image: problem }));
      return;
    }
    setErrors((er) => ({ ...er, image: undefined }));
    setFile(f);
    setRemoveImage(false);
  };

  const clearImage = () => {
    setFile(null);
    setPreview("");
    if (!isNew && item.image_url) setRemoveImage(true);
  };

  const undoRemove = () => {
    setRemoveImage(false);
    setPreview(item.image_url || "");
  };

  const textLen = form.text.trim().length;

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;

    // Chhoto check (server o check kore)
    const local = {};
    if (!form.name.trim()) local.name = "Write the patient name.";
    if (!form.text.trim()) local.text = "Write what the patient said.";
    else if (textLen < 20) local.text = "The review is too short. Write at least 20 characters.";
    else if (textLen > limits.max_text) local.text = `The review can be up to ${limits.max_text} characters.`;
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("location", form.location.trim());
    fd.append("tag", form.tag.trim());
    fd.append("rating", String(form.rating));
    fd.append("text", form.text.trim());
    fd.append("is_active", form.is_active ? "1" : "0");
    if (file) fd.append("image", file);
    else if (removeImage) fd.append("remove_image", "1");

    try {
      const res = isNew ? await tstApi.add(fd) : await tstApi.update(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
  };

  const starShown = hoverStar || form.rating;

  return (
    <Modal title={isNew ? "Add a review" : `Edit ${item.name}'s review`} onClose={saving ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" /> <span>{errors.form}</span>
          </div>
        )}

        <div className="tsa-form-top">
          {/* ---------- Photo ---------- */}
          <div className={`bna-field tsa-photo ${errors.image ? "has-error" : ""}`}>
            <span className="bna-label">
              Photo <span className="bna-optional">(optional)</span>
            </span>
            <button
              type="button"
              className="tsa-photo-box"
              onClick={() => fileRef.current && fileRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pickFile(e.dataTransfer.files && e.dataTransfer.files[0]);
              }}
              aria-label={preview ? "Change photo" : "Upload photo"}
            >
              {preview ? <img src={preview} alt="" /> : <b>{initials(form.name)}</b>}
              <span className="tsa-photo-cam">
                <Icon name="upload" size={15} />
              </span>
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickFile(e.target.files && e.target.files[0])} />
            <small className="bna-field-hint">
              Square photo · JPG, PNG or WEBP · up to {Math.round(limits.max_image_kb / 1024)} MB
            </small>
            {preview && (
              <button type="button" className="tsa-link-btn is-danger" onClick={clearImage}>
                <Icon name="trash" size={14} /> Remove photo
              </button>
            )}
            {removeImage && (
              <small className="bna-field-hint">
                The photo will be removed when you save.{" "}
                <button type="button" className="tsa-link-btn" onClick={undoRemove}>
                  Undo
                </button>
              </small>
            )}
            {errors.image && <em>{errors.image}</em>}
          </div>

          {/* ---------- Lekha ---------- */}
          <div className="ofa-form-fields">
            <Field label="Patient name" error={errors.name}>
              <input value={form.name} maxLength={80} onChange={(e) => set("name", e.target.value)} placeholder="Maleena Gomez" autoFocus />
            </Field>
            <div className="bna-row">
              <Field label="Location" optional error={errors.location}>
                <input value={form.location} maxLength={80} onChange={(e) => set("location", e.target.value)} placeholder="Dhaka, Bangladesh" />
              </Field>
              <Field label="Treatment tag" optional hint="Small badge on the review." error={errors.tag}>
                <input value={form.tag} maxLength={50} onChange={(e) => set("tag", e.target.value)} placeholder="Check-up & surgery" />
              </Field>
            </div>

            <div className={`bna-field ${errors.rating ? "has-error" : ""}`}>
              <span className="bna-label">Rating</span>
              <div className="tsa-star-pick" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHoverStar(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={form.rating === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    className={n <= starShown ? "on" : ""}
                    onMouseEnter={() => setHoverStar(n)}
                    onClick={() => set("rating", n)}
                  >
                    <StarIcon size={26} />
                  </button>
                ))}
                <span>{starShown} of 5</span>
              </div>
              {errors.rating && <em>{errors.rating}</em>}
            </div>
          </div>
        </div>

        <Field label="What the patient said" error={errors.text}>
          <textarea
            rows={5}
            value={form.text}
            maxLength={limits.max_text}
            onChange={(e) => set("text", e.target.value)}
            placeholder="Akashbari Medical guided me and my family during my treatment..."
          />
          <small className={`tsa-count ${textLen > limits.max_text - 40 ? "is-near" : ""}`}>
            {textLen} / {limits.max_text}
          </small>
        </Field>

        <label className="ofa-active">
          <span className="bna-switch">
            <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            <span aria-hidden="true" />
          </span>
          Show this review on the website
        </label>

        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            {isNew ? "Add review" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ---------------------------- SMALL PARTS ---------------------------- */

const Field = ({ label, optional, hint, error, children }) => (
  <div className={`bna-field ${error ? "has-error" : ""}`}>
    <span className="bna-label">
      {label} {optional && <span className="bna-optional">(optional)</span>}
    </span>
    {children}
    {hint && !error && <small className="bna-field-hint">{hint}</small>}
    {error && <em>{error}</em>}
  </div>
);

const Modal = ({ title, onClose, children, wide }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="bna-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`bna-modal ${wide ? "ofa-modal tsa-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="bna-modal-head">
          <h3>{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default TestimonialsAdmin;
