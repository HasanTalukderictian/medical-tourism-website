import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/HomePackagesAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > HOME PAGE > TREATMENT PACKAGES
   Rakhbe: tomar admin Banner.jsx / Offer.jsx je folder e ache, SEI folder e (HomePackages.jsx naame)
   Design: Banner er "bna-", Offer er "ofa-" ar nijer "hpa-" class

   Laravel API:
   GET    /api/admin/home-packages              heading + shob card + icons + limits
   PUT    /api/admin/home-packages/settings     heading / note / button save
   POST   /api/admin/home-packages              notun card
   PUT    /api/admin/home-packages/{id}         card bodlano (remove_image=1 dile chobi muche)
   DELETE /api/admin/home-packages/{id}
   POST   /api/admin/home-packages/reorder      ids[]
   ===================================================== */

const packageApi = {
  get: () => apiRequest("/admin/home-packages"),
  saveSettings: (fd) => apiRequest("/admin/home-packages/settings", { method: "PUT", body: fd }),
  add: (fd) => apiRequest("/admin/home-packages", { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`/admin/home-packages/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`/admin/home-packages/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest("/admin/home-packages/reorder", { method: "POST", body: fd }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = { max_packages: 12, max_items: 10, max_image_kb: 2048, min_image_width: 400, min_image_height: 250 };

/* Estimated cost er shorbochcho length (server o eki check kore) */
const COST_MAX = 60;

const ICON_LABELS = {
  heart: "Heart",
  ribbon: "Cancer",
  bone: "Bone",
  brain: "Brain",
  eye: "Eye",
  female: "Women",
  tooth: "Dental",
  kidney: "Kidney",
  lungs: "Lungs",
  baby: "Child",
  stomach: "Stomach",
  stetho: "General",
};

const SETTING_KEYS = ["label", "heading", "highlight", "subtitle", "note", "button_label", "button_link", "quote_link"];
const EMPTY_SETTINGS = SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {});
const EMPTY_FORM = { title: "", icon: "heart", items: [], estimated_cost: "", link: "", is_popular: false, is_active: true };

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
  /* Package icon (website er Packages.jsx er sathe eki) */
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  ribbon: <><path d="M12 3a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4z" /><path d="M10 13l-4 8 3-1 1.5 2.5L13 15M14 13l4 8-3-1-1.5 2.5L11 15" /></>,
  bone: <path d="M7 4a2.5 2.5 0 0 0-2.4 3.2A2.5 2.5 0 1 0 7.8 10L14 16.2a2.5 2.5 0 1 0 2.8 3.2A2.5 2.5 0 1 0 20 16.6 2.5 2.5 0 1 0 16.2 14L10 7.8A2.5 2.5 0 0 0 7 4z" />,
  brain: <><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  female: <><circle cx="12" cy="9" r="5" /><path d="M12 14v7M9 18h6" /></>,
  tooth: <path d="M8 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.5 1 6 2.5 6s1.8-4 3.5-4 2 4 3.5 4 2.1-3.5 2.5-6c.5-3 2-4.5 2-7.5C20 5 18.5 3 16 3c-1.8 0-2.6 1-4 1S9.8 3 8 3z" />,
  kidney: <><path d="M9 4C5.5 4 4 7.5 4 11s1.5 8 5 8c2 0 3-1.5 3-3.5 0-1.6-1.5-2.3-1.5-4s1.5-2.3 1.5-4C12 5.5 11 4 9 4z" /><path d="M15 4c3.5 0 5 3.5 5 7s-1.5 8-5 8" /><path d="M12 11.5h3" /></>,
  lungs: <><path d="M12 4v8M12 10l-3 2M12 10l3 2" /><path d="M8.5 7C6 7 4 11 4 15.5 4 18 5 20 7 20c2 0 2.5-1.5 2.5-3.5V8.5C9.5 7.6 9.1 7 8.5 7zM15.5 7C18 7 20 11 20 15.5c0 2.5-1 4.5-3 4.5s-2.5-1.5-2.5-3.5V8.5c0-.9.4-1.5 1-1.5z" /></>,
  baby: <><circle cx="12" cy="12" r="8.5" /><path d="M9 11h.01M15 11h.01M9.5 15a3.5 3.5 0 0 0 5 0" /><path d="M12 3.5c-1 1.3-1 2.5 0 3.5" /></>,
  stomach: <path d="M9 3v4c0 1.5-1 2-2.5 2.5C4.5 10.2 4 12 4 14c0 4 3 7 7.5 7 4 0 8.5-2.5 8.5-7 0-2.5-1.5-4-3.5-4-1.8 0-2.5 1.3-4 1.3-1.2 0-1.5-.8-1.5-2.3V3" />,
  stetho: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,

  /* Admin er kaj er icon */
  box: <><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5l9 4.5 9-4.5M12 12v9" /></>,
  text: <><path d="M4 6V4h16v2M12 4v16M9 20h6" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 20h16" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  eye2: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,
  /* Estimated cost er icon (price tag) */
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.heart}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */

/* Laravel 422: { errors: { "items.0": ["..."] } } -> { "items.0": "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      out[k] = err.data.errors[k][0];
    });
  }
  return out;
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
  if (file.size > limits.max_image_kb * 1024) return `The image must be ${Math.round(limits.max_image_kb / 1024)} MB or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < limits.min_image_width || height < limits.min_image_height) {
    return `This image is ${width} x ${height} px. Use at least ${limits.min_image_width} x ${limits.min_image_height} px.`;
  }
  return "";
};

const normalizeSettings = (s) => {
  const src = s || {};
  return SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: src[k] || "" }), {});
};

/* =====================================================
   PAGE
   ===================================================== */
const HomePackagesAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [packages, setPackages] = useState([]);
  const [icons, setIcons] = useState(Object.keys(ICON_LABELS));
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
      const res = await packageApi.get();
      const data = (res && res.data) || {};
      const s = normalizeSettings(data.settings);
      setSettings(s);
      setSaved(s);
      setPackages(Array.isArray(data.packages) ? data.packages : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The packages API is not ready on the server yet (/api/admin/home-packages)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading packages...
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
    <div className="bna ofa hpa">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} setSaved={setSaved} notify={notify} />
      <PackagesCard
        packages={packages}
        setPackages={setPackages}
        icons={icons}
        limits={limits}
        quoteLink={saved.quote_link}
        notify={notify}
      />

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
   SECTION TEXT (heading + niche er note/button)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, setSaved, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(saved), [settings, saved]);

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
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    SETTING_KEYS.forEach((k) => fd.append(k, settings[k].trim()));
    try {
      const res = await packageApi.saveSettings(fd);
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
          <p>The heading above the cards, and the note and button under them.</p>
        </div>
      </header>

      <div className="bna-card-body ofa-heading">
        {/* Choto preview (website er moto) */}
        <div className="ofa-head-preview hpa-preview" aria-label="Section preview">
          <span className="ofa-preview-label">
            <Icon name="eye2" size={13} /> Preview
          </span>
          {settings.label && <span className="ofa-hp-label">{settings.label}</span>}
          <h4>
            {settings.heading || "Heading"} {settings.highlight && <span>{settings.highlight}</span>}
          </h4>
          {settings.subtitle && <p>{settings.subtitle}</p>}
          <div className="hpa-preview-cards" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          {settings.note && (
            <p className="hpa-preview-note">
              <Icon name="info" size={13} /> {settings.note}
            </p>
          )}
          {settings.button_label && (
            <span className="hpa-preview-btn">
              {settings.button_label} <Icon name="arrow" size={13} />
            </span>
          )}
        </div>

        <div className="ofa-head-fields">
          <div className="bna-row">
            <Field label="Small label" optional error={errors.label}>
              <input value={settings.label} maxLength={60} onChange={(e) => set("label", e.target.value)} placeholder="Medical Packages" />
            </Field>
            <Field label="Heading" error={errors.heading}>
              <input value={settings.heading} maxLength={80} onChange={(e) => set("heading", e.target.value)} placeholder="Our" />
            </Field>
          </div>
          <Field label="Coloured words" optional hint="Shown after the heading in colour." error={errors.highlight}>
            <input value={settings.highlight} maxLength={60} onChange={(e) => set("highlight", e.target.value)} placeholder="Treatment Packages" />
          </Field>
          <Field label="Short text" optional error={errors.subtitle}>
            <textarea rows="2" maxLength={300} value={settings.subtitle} onChange={(e) => set("subtitle", e.target.value)} placeholder="One sentence about your packages." />
            <small className="bna-count">{settings.subtitle.length}/300</small>
          </Field>

          <fieldset className="bna-group">
            <legend>Under the cards</legend>
            <Field label="Note" optional error={errors.note}>
              <textarea rows="2" maxLength={300} value={settings.note} onChange={(e) => set("note", e.target.value)} placeholder="Costs are estimates..." />
            </Field>
            <div className="bna-row">
              <Field label="Button text" optional error={errors.button_label}>
                <input value={settings.button_label} maxLength={40} onChange={(e) => set("button_label", e.target.value)} placeholder="View All Packages" />
              </Field>
              <Field label="Button link" optional error={errors.button_link}>
                <div className="bna-icon-input">
                  <Icon name="link" size={16} />
                  <input value={settings.button_link} maxLength={255} onChange={(e) => set("button_link", e.target.value)} placeholder="/packages" />
                </div>
              </Field>
            </div>
            <Field label='"Free Quote" page' hint="Cards without their own page also go here." error={errors.quote_link}>
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={settings.quote_link} maxLength={255} onChange={(e) => set("quote_link", e.target.value)} placeholder="/services/medical-consultation" />
              </div>
            </Field>
          </fieldset>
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
            Save section text
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   PACKAGE CARDS
   ===================================================== */
const PackagesCard = ({ packages, setPackages, icons, limits, quoteLink, notify }) => {
  const [busyId, setBusyId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | package
  const [deleting, setDeleting] = useState(null);
  const [query, setQuery] = useState("");

  const full = packages.length >= limits.max_packages;
  const activeCount = packages.filter((p) => p.is_active).length;
  const q = query.trim().toLowerCase();
  const shown = q
    ? packages.filter((p) => (p.title + " " + (p.items || []).join(" ") + " " + (p.estimated_cost || "")).toLowerCase().includes(q))
    : packages;
  const canMove = !q; // khoja-khuji cholar shomoy order bodlano bondho

  /* ---------- On / off ---------- */
  const toggle = async (pkg) => {
    setBusyId(pkg.id);
    try {
      const fd = new FormData();
      fd.append("is_active", pkg.is_active ? "0" : "1");
      const res = await packageApi.update(pkg.id, fd);
      setPackages((l) => l.map((p) => (p.id === pkg.id ? res.data : p)));
      notify(res.data.is_active ? `"${pkg.title}" is now shown on the website.` : `"${pkg.title}" is now hidden.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  /* ---------- Delete ---------- */
  const confirmDelete = async () => {
    const pkg = deleting;
    setBusyId(pkg.id);
    try {
      await packageApi.remove(pkg.id);
      setPackages((l) => l.filter((p) => p.id !== pkg.id));
      notify("Package deleted.");
    } catch (err) {
      notify(err.message, "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  /* ---------- Order ---------- */
  const saveOrder = async (next, before) => {
    setPackages(next);
    try {
      const fd = new FormData();
      next.forEach((p) => fd.append("ids[]", p.id));
      const res = await packageApi.reorder(fd);
      if (res && Array.isArray(res.data)) setPackages(res.data);
    } catch (err) {
      setPackages(before);
      notify(err.message, "error");
    }
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= packages.length) return;
    const before = packages;
    const next = packages.slice();
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item);
    saveOrder(next, before);
  };

  const onDropCard = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const before = packages;
    const next = packages.slice();
    const from = next.findIndex((p) => p.id === dragId);
    const to = next.findIndex((p) => p.id === targetId);
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setDragId(null);
    saveOrder(next, before);
  };

  /* Modal theke save hole list update */
  const onSaved = (pkg, isNew) => {
    setPackages((l) => (isNew ? l.concat(pkg) : l.map((p) => (p.id === pkg.id ? pkg : p))));
    setEditing(null);
    notify(isNew ? "Package added." : "Package updated.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="box" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Package cards</h3>
          <p>
            {packages.length} of {limits.max_packages} used · {activeCount} shown on the website.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setEditing("new")} disabled={full}>
          <Icon name="plus" /> Add package
        </button>
      </header>

      <div className="bna-card-body">
        {packages.length > 0 && (
          <div className="ofa-toolbar">
            <label className="ofa-search">
              <Icon name="search" size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search packages or treatments" aria-label="Search packages" />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  <Icon name="close" size={14} />
                </button>
              )}
            </label>
            {packages.length > 1 && (
              <p className="bna-hint">
                <Icon name="grip" size={16} /> {canMove ? "Drag a card or use the arrows to change the order." : "Clear the search to change the order."}
              </p>
            )}
          </div>
        )}

        <div className="ofa-grid">
          {shown.map((p) => {
            const i = packages.indexOf(p);
            const items = p.items || [];
            return (
              <article
                key={p.id}
                className={`ofa-item ${p.is_active ? "" : "is-off"} ${dragId === p.id ? "is-dragging" : ""}`}
                draggable={canMove}
                onDragStart={() => setDragId(p.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDropCard(p.id)}
              >
                <div className="ofa-media">
                  {p.image_url ? (
                    <img src={p.image_url} alt="" loading="lazy" />
                  ) : (
                    <div className="ofa-noimg">
                      <Icon name="image" size={26} />
                      <small>No image</small>
                    </div>
                  )}
                  <span className="bna-slide-no">{i + 1}</span>
                  <span className={`bna-pill ${p.is_active ? "is-on" : ""}`}>
                    <i aria-hidden="true" />
                    {p.is_active ? "Shown" : "Hidden"}
                  </span>
                  {p.is_popular && (
                    <span className="hpa-popular">
                      <Icon name="star" size={12} /> Most Popular
                    </span>
                  )}
                  {busyId === p.id && (
                    <span className="bna-slide-busy">
                      <span className="bna-spinner" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="ofa-body">
                  <div className="ofa-title">
                    <span className="ofa-icon">
                      <Icon name={p.icon} size={18} />
                    </span>
                    <div className="hpa-title-text">
                      <h4>{p.title}</h4>
                      <small>
                        {items.length} {items.length === 1 ? "treatment" : "treatments"}
                      </small>
                    </div>
                  </div>

                  {/* Estimated cost */}
                  <div className={`hpa-cost ${p.estimated_cost ? "" : "is-empty"}`}>
                    <Icon name="tag" size={14} />
                    <span>Estimated cost</span>
                    <b>{p.estimated_cost || "Not set"}</b>
                  </div>

                  <ul className="hpa-items">
                    {items.slice(0, 4).map((it) => (
                      <li key={it}>
                        <Icon name="check" size={11} /> {it}
                      </li>
                    ))}
                    {items.length > 4 && <li className="hpa-more">+{items.length - 4} more</li>}
                  </ul>
                  <span className={`ofa-link ${p.link ? "" : "hpa-link-quote"}`}>
                    <Icon name="link" size={13} /> {p.link ? p.link : `No page · goes to ${quoteLink || "quote page"}`}
                  </span>
                </div>

                <div className="bna-slide-foot">
                  <label className="bna-switch" title={p.is_active ? "Hide this package" : "Show this package"}>
                    <input type="checkbox" checked={p.is_active} disabled={busyId === p.id} onChange={() => toggle(p)} />
                    <span aria-hidden="true" />
                  </label>
                  <div className="bna-tools">
                    <button type="button" onClick={() => move(i, -1)} disabled={!canMove || i === 0} aria-label="Move left" title="Move left">
                      <Icon name="left" size={16} />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={!canMove || i === packages.length - 1} aria-label="Move right" title="Move right">
                      <Icon name="right" size={16} />
                    </button>
                    <button type="button" onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`} title="Edit">
                      <Icon name="edit" size={16} />
                    </button>
                    <button type="button" className="is-danger" onClick={() => setDeleting(p)} aria-label={`Delete ${p.title}`} title="Delete">
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {!full && !q && (
            <button type="button" className="bna-drop ofa-add" onClick={() => setEditing("new")}>
              <span>
                <Icon name="plus" size={26} />
              </span>
              <strong>Add a package</strong>
              <small>Title, icon, image, cost, treatments and a page link</small>
            </button>
          )}
        </div>

        {q && shown.length === 0 && <p className="bna-note">No package matches "{query}".</p>}
      </div>

      {editing && (
        <PackageForm
          pkg={editing === "new" ? null : editing}
          icons={icons}
          limits={limits}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}

      {deleting && (
        <Modal title="Delete this package?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            {deleting.image_url && <img src={deleting.image_url} alt="" />}
            <p>
              <strong>{deleting.title}</strong> and its image will be removed from the website and the server. This cannot be undone. To hide it for now, turn
              its switch off instead.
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
const PackageForm = ({ pkg, icons, limits, onClose, onSaved }) => {
  const isNew = !pkg;
  const fileRef = useRef(null);
  const [form, setForm] = useState(() =>
    isNew
      ? EMPTY_FORM
      : {
          title: pkg.title,
          icon: pkg.icon,
          items: Array.isArray(pkg.items) ? pkg.items : [],
          estimated_cost: pkg.estimated_cost || "",
          link: pkg.link || "",
          is_popular: pkg.is_popular,
          is_active: pkg.is_active,
        }
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(isNew ? "" : pkg.image_url || "");
  const [removeImage, setRemoveImage] = useState(false);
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
    setErrors((er) => {
      const next = { ...er };
      Object.keys(next).forEach((k) => {
        if (k === key || k.indexOf(`${key}.`) === 0) delete next[k];
      });
      return next;
    });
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
    if (!isNew && pkg.image_url) setRemoveImage(true);
  };

  const itemsError = errors.items || Object.keys(errors).filter((k) => k.indexOf("items.") === 0).map((k) => errors[k])[0];

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;

    // Chhoto check (server o check kore)
    const local = {};
    if (!form.title.trim()) local.title = "Write the package title.";
    if (!form.items.length) local.items = "Add at least one treatment.";
    if (form.estimated_cost.trim().length > COST_MAX) local.estimated_cost = `Use ${COST_MAX} characters or fewer.`;
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("title", form.title.trim());
    fd.append("icon", form.icon);
    form.items.forEach((it) => fd.append("items[]", it));
    fd.append("estimated_cost", form.estimated_cost.trim());
    fd.append("link", form.link.trim());
    fd.append("is_popular", form.is_popular ? "1" : "0");
    fd.append("is_active", form.is_active ? "1" : "0");
    if (file) fd.append("image", file);
    else if (removeImage) fd.append("remove_image", "1");

    try {
      const res = isNew ? await packageApi.add(fd) : await packageApi.update(pkg.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
  };

  return (
    <Modal title={isNew ? "Add a package" : `Edit "${pkg.title}"`} onClose={saving ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" /> <span>{errors.form}</span>
          </div>
        )}

        <div className="ofa-form-grid">
          {/* ---------- Chobi ---------- */}
          <div className={`bna-field ${errors.image ? "has-error" : ""}`}>
            <span className="bna-label">
              Image <span className="bna-optional">(optional)</span>
            </span>
            {preview ? (
              <div className="ofa-img-box">
                <img src={preview} alt="" />
                <div className="ofa-img-actions">
                  <button type="button" onClick={() => fileRef.current && fileRef.current.click()}>
                    <Icon name="upload" size={15} /> Change
                  </button>
                  <button type="button" className="is-danger" onClick={clearImage}>
                    <Icon name="trash" size={15} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="bna-drop ofa-img-drop"
                onClick={() => fileRef.current && fileRef.current.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  pickFile(e.dataTransfer.files && e.dataTransfer.files[0]);
                }}
              >
                <span>
                  <Icon name="upload" size={22} />
                </span>
                <strong>Drop an image or click</strong>
                <small>
                  JPG, PNG or WEBP · up to {Math.round(limits.max_image_kb / 1024)} MB · at least {limits.min_image_width} x {limits.min_image_height} px
                </small>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickFile(e.target.files && e.target.files[0])} />
            {removeImage && <small className="bna-field-hint">The current image will be removed when you save.</small>}
            {errors.image && <em>{errors.image}</em>}
          </div>

          {/* ---------- Lekha ---------- */}
          <div className="ofa-form-fields">
            <Field label="Title" error={errors.title}>
              <input value={form.title} maxLength={80} onChange={(e) => set("title", e.target.value)} placeholder="Cardiology" autoFocus />
            </Field>

            {/* ---------- Estimated cost ---------- */}
            <Field
              label="Estimated Cost"
              optional
              hint="Shown on the card. Write a price or a range. Leave empty to hide it."
              error={errors.estimated_cost}
            >
              <div className="bna-icon-input">
                <Icon name="tag" size={16} />
                <input
                  value={form.estimated_cost}
                  maxLength={COST_MAX}
                  onChange={(e) => set("estimated_cost", e.target.value)}
                  placeholder="৳1,50,000 – ৳3,00,000"
                />
              </div>
              <small className="bna-count">
                {form.estimated_cost.length}/{COST_MAX}
              </small>
            </Field>

            <Field
              label="Details page"
              optional
              hint='Leave empty if there is no page yet. The card then shows "Get Quote".'
              error={errors.link}
            >
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={form.link} maxLength={255} onChange={(e) => set("link", e.target.value)} placeholder="/packages/cardiac-care" />
              </div>
            </Field>
            <label className="ofa-active hpa-popular-toggle">
              <span className="bna-switch">
                <input type="checkbox" checked={form.is_popular} onChange={(e) => set("is_popular", e.target.checked)} />
                <span aria-hidden="true" />
              </span>
              Show the "Most Popular" badge
            </label>
          </div>
        </div>

        {/* ---------- Treatment list ---------- */}
        <Field label="Treatments in this package" hint="Press Enter to add each one." error={itemsError}>
          <ChipList items={form.items} onChange={(v) => set("items", v)} max={limits.max_items} maxLength={60} placeholder="e.g. Bypass Surgery" />
        </Field>

        {/* ---------- Icon ---------- */}
        <div className={`bna-field ${errors.icon ? "has-error" : ""}`}>
          <span className="bna-label">Icon</span>
          <div className="ofa-icons" role="radiogroup" aria-label="Icon">
            {icons.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={form.icon === name}
                className={form.icon === name ? "is-active" : ""}
                onClick={() => set("icon", name)}
                title={ICON_LABELS[name] || name}
              >
                <Icon name={name} size={20} />
                <small>{ICON_LABELS[name] || name}</small>
              </button>
            ))}
          </div>
          {errors.icon && <em>{errors.icon}</em>}
        </div>

        <label className="ofa-active">
          <span className="bna-switch">
            <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            <span aria-hidden="true" />
          </span>
          Show this package on the website
        </label>

        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            {isNew ? "Add package" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ---------------------------- SMALL PARTS ---------------------------- */

/* Lekhar list: Enter / comma dile add, box theke beriye gele o add, x dile muche */
const ChipList = ({ items, onChange, max, maxLength, placeholder }) => {
  const [value, setValue] = useState("");

  const add = () => {
    const v = value.trim();
    if (!v) return;
    const exists = items.some((x) => x.toLowerCase() === v.toLowerCase());
    if (exists || items.length >= max) {
      setValue("");
      return;
    }
    onChange(items.concat(v));
    setValue("");
  };

  return (
    <div className="bna-chips">
      {items.map((t, i) => (
        <span key={`${t}-${i}`} className="bna-chip">
          {t}
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${t}`}>
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      {items.length < max && (
        <span className="bna-chip-add">
          <input
            value={value}
            maxLength={maxLength}
            onChange={(e) => setValue(e.target.value)}
            onBlur={add}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                add();
              }
            }}
            placeholder={placeholder}
            aria-label={placeholder}
          />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={add} disabled={!value.trim()} aria-label="Add">
            <Icon name="plus" size={14} />
          </button>
        </span>
      )}
      <small className="bna-count">
        {items.length}/{max}
      </small>
    </div>
  );
};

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
      <div className={`bna-modal ${wide ? "ofa-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default HomePackagesAdmin;
