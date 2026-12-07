import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > HOME PAGE > WHAT WE OFFER
   Rakhbe: tomar admin Banner.jsx je folder e ache, SEI folder e (Offer.jsx naame)
   Design: Banner page er "bna-" class + nijer "ofa-" class

   Laravel API:
   GET    /api/admin/offers              heading + shob card + icons + limits
   PUT    /api/admin/offers/settings     heading save
   POST   /api/admin/offers              notun card
   PUT    /api/admin/offers/{id}         card bodlano (remove_image=1 dile chobi muche)
   DELETE /api/admin/offers/{id}
   POST   /api/admin/offers/reorder      ids[]
   ===================================================== */

const offerApi = {
  get: () => apiRequest("/admin/offers"),
  saveSettings: (fd) => apiRequest("/admin/offers/settings", { method: "PUT", body: fd }),
  add: (fd) => apiRequest("/admin/offers", { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`/admin/offers/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`/admin/offers/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest("/admin/offers/reorder", { method: "POST", body: fd }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = { max_offers: 24, max_image_kb: 2048, min_image_width: 400, min_image_height: 250 };

const ICON_LABELS = {
  stetho: "Stethoscope",
  globe: "Globe",
  plane: "Plane",
  home: "Home",
  heart: "Heart",
  language: "Language",
  video: "Video",
  car: "Car",
  map: "Map",
  bed: "Bed",
  calendar: "Calendar",
  passport: "Passport",
  ticket: "Ticket",
  pill: "Medicine",
  support: "Support",
};

const EMPTY_SETTINGS = { label: "", heading: "", highlight: "", subtitle: "" };
const EMPTY_FORM = { title: "", icon: "stetho", link: "/services/", text: "", is_active: true };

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
  /* Service icon (website er Offer.jsx er sathe eki) */
  stetho: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  language: <><path d="M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.5 3-3 6-6.5 8" /><path d="M13 21l4-10 4 10M14.5 18h5" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  map: <><path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5L9 4z" /><path d="M9 4v13.5M15 6.5V20" /></>,
  bed: <><path d="M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6" /><circle cx="7" cy="11" r="2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M8 14h3v3H8z" /></>,
  passport: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 17h6" /></>,
  ticket: <><path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3z" /><path d="M14 6v12" strokeDasharray="2 2" /></>,
  pill: <><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  support: <><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19a3 3 0 0 1-3 3h-3" /></>,

  /* Admin er kaj er icon */
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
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
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.heart}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */

/* Laravel 422: { errors: { title: ["..."] } } -> { title: "..." } */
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
  return {
    label: src.label || "",
    heading: src.heading || "",
    highlight: src.highlight || "",
    subtitle: src.subtitle || "",
  };
};

/* =====================================================
   PAGE
   ===================================================== */
const OfferAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [offers, setOffers] = useState([]);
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
      const res = await offerApi.get();
      const data = (res && res.data) || {};
      const s = normalizeSettings(data.settings);
      setSettings(s);
      setSaved(s);
      setOffers(Array.isArray(data.offers) ? data.offers : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The offers API is not ready on the server yet (/api/admin/offers)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading services...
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
    <div className="bna ofa">
      <HeadingCard settings={settings} setSettings={setSettings} saved={saved} setSaved={setSaved} notify={notify} />
      <ServicesCard offers={offers} setOffers={setOffers} icons={icons} limits={limits} notify={notify} />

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
   SECTION HEADING
   ===================================================== */
const HeadingCard = ({ settings, setSettings, saved, setSaved, notify }) => {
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
    Object.keys(settings).forEach((k) => fd.append(k, settings[k].trim()));
    try {
      const res = await offerApi.saveSettings(fd);
      const s = normalizeSettings(res.data);
      setSettings(s);
      setSaved(s);
      notify("Section heading saved.");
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
          <h3>Section heading</h3>
          <p>The title and short text above the service cards.</p>
        </div>
      </header>

      <div className="bna-card-body ofa-heading">
        {/* Choto preview (website er moto) */}
        <div className="ofa-head-preview" aria-label="Heading preview">
          <span className="ofa-preview-label">
            <Icon name="eye" size={13} /> Preview
          </span>
          {settings.label && <span className="ofa-hp-label">{settings.label}</span>}
          <h4>
            {settings.heading || "Heading"} {settings.highlight && <span>{settings.highlight}</span>}
          </h4>
          {settings.subtitle && <p>{settings.subtitle}</p>}
        </div>

        <div className="ofa-head-fields">
          <div className="bna-row">
            <Field label="Small label" optional error={errors.label}>
              <input value={settings.label} maxLength={60} onChange={(e) => set("label", e.target.value)} placeholder="Our Services" />
            </Field>
            <Field label="Heading" error={errors.heading}>
              <input value={settings.heading} maxLength={80} onChange={(e) => set("heading", e.target.value)} placeholder="What We" />
            </Field>
          </div>
          <Field label="Coloured word" optional hint="Shown after the heading in colour." error={errors.highlight}>
            <input value={settings.highlight} maxLength={40} onChange={(e) => set("highlight", e.target.value)} placeholder="Offer" />
          </Field>
          <Field label="Short text" optional error={errors.subtitle}>
            <textarea rows="2" maxLength={300} value={settings.subtitle} onChange={(e) => set("subtitle", e.target.value)} placeholder="One sentence about your services." />
            <small className="bna-count">{settings.subtitle.length}/300</small>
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
            Save heading
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   SERVICE CARDS
   ===================================================== */
const ServicesCard = ({ offers, setOffers, icons, limits, notify }) => {
  const [busyId, setBusyId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | offer
  const [deleting, setDeleting] = useState(null);
  const [query, setQuery] = useState("");

  const full = offers.length >= limits.max_offers;
  const activeCount = offers.filter((o) => o.is_active).length;
  const q = query.trim().toLowerCase();
  const shown = q ? offers.filter((o) => (o.title + " " + o.text).toLowerCase().includes(q)) : offers;
  const canMove = !q; // khoja-khuji cholar shomoy order bodlano bondho

  /* ---------- On / off ---------- */
  const toggle = async (offer) => {
    setBusyId(offer.id);
    try {
      const fd = new FormData();
      fd.append("is_active", offer.is_active ? "0" : "1");
      const res = await offerApi.update(offer.id, fd);
      setOffers((l) => l.map((o) => (o.id === offer.id ? res.data : o)));
      notify(res.data.is_active ? `"${offer.title}" is now shown on the website.` : `"${offer.title}" is now hidden.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  /* ---------- Delete ---------- */
  const confirmDelete = async () => {
    const offer = deleting;
    setBusyId(offer.id);
    try {
      await offerApi.remove(offer.id);
      setOffers((l) => l.filter((o) => o.id !== offer.id));
      notify("Service deleted.");
    } catch (err) {
      notify(err.message, "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  /* ---------- Order ---------- */
  const saveOrder = async (next, before) => {
    setOffers(next);
    try {
      const fd = new FormData();
      next.forEach((o) => fd.append("ids[]", o.id));
      const res = await offerApi.reorder(fd);
      if (res && Array.isArray(res.data)) setOffers(res.data);
    } catch (err) {
      setOffers(before);
      notify(err.message, "error");
    }
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= offers.length) return;
    const before = offers;
    const next = offers.slice();
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item);
    saveOrder(next, before);
  };

  const onDropCard = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const before = offers;
    const next = offers.slice();
    const from = next.findIndex((o) => o.id === dragId);
    const to = next.findIndex((o) => o.id === targetId);
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setDragId(null);
    saveOrder(next, before);
  };

  /* Modal theke save hole list update */
  const onSaved = (offer, isNew) => {
    setOffers((l) => (isNew ? l.concat(offer) : l.map((o) => (o.id === offer.id ? offer : o))));
    setEditing(null);
    notify(isNew ? "Service added." : "Service updated.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="grid" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Service cards</h3>
          <p>
            {offers.length} of {limits.max_offers} used · {activeCount} shown on the website.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setEditing("new")} disabled={full}>
          <Icon name="plus" /> Add service
        </button>
      </header>

      <div className="bna-card-body">
        {offers.length > 0 && (
          <div className="ofa-toolbar">
            <label className="ofa-search">
              <Icon name="search" size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services" aria-label="Search services" />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  <Icon name="close" size={14} />
                </button>
              )}
            </label>
            {offers.length > 1 && (
              <p className="bna-hint">
                <Icon name="grip" size={16} /> {canMove ? "Drag a card or use the arrows to change the order." : "Clear the search to change the order."}
              </p>
            )}
          </div>
        )}

        <div className="ofa-grid">
          {shown.map((o) => {
            const i = offers.indexOf(o);
            return (
              <article
                key={o.id}
                className={`ofa-item ${o.is_active ? "" : "is-off"} ${dragId === o.id ? "is-dragging" : ""}`}
                draggable={canMove}
                onDragStart={() => setDragId(o.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDropCard(o.id)}
              >
                <div className="ofa-media">
                  {o.image_url ? (
                    <img src={o.image_url} alt="" loading="lazy" />
                  ) : (
                    <div className="ofa-noimg">
                      <Icon name="image" size={26} />
                      <small>No image</small>
                    </div>
                  )}
                  <span className="bna-slide-no">{i + 1}</span>
                  <span className={`bna-pill ${o.is_active ? "is-on" : ""}`}>
                    <i aria-hidden="true" />
                    {o.is_active ? "Shown" : "Hidden"}
                  </span>
                  {busyId === o.id && (
                    <span className="bna-slide-busy">
                      <span className="bna-spinner" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="ofa-body">
                  <div className="ofa-title">
                    <span className="ofa-icon">
                      <Icon name={o.icon} size={18} />
                    </span>
                    <h4>{o.title}</h4>
                  </div>
                  <p className="ofa-text">{o.text}</p>
                  <span className="ofa-link">
                    <Icon name="link" size={13} /> {o.link}
                  </span>
                </div>

                <div className="bna-slide-foot">
                  <label className="bna-switch" title={o.is_active ? "Hide this service" : "Show this service"}>
                    <input type="checkbox" checked={o.is_active} disabled={busyId === o.id} onChange={() => toggle(o)} />
                    <span aria-hidden="true" />
                  </label>
                  <div className="bna-tools">
                    <button type="button" onClick={() => move(i, -1)} disabled={!canMove || i === 0} aria-label="Move left" title="Move left">
                      <Icon name="left" size={16} />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={!canMove || i === offers.length - 1} aria-label="Move right" title="Move right">
                      <Icon name="right" size={16} />
                    </button>
                    <button type="button" onClick={() => setEditing(o)} aria-label={`Edit ${o.title}`} title="Edit">
                      <Icon name="edit" size={16} />
                    </button>
                    <button type="button" className="is-danger" onClick={() => setDeleting(o)} aria-label={`Delete ${o.title}`} title="Delete">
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
              <strong>Add a service</strong>
              <small>Title, icon, image, link and a short text</small>
            </button>
          )}
        </div>

        {q && shown.length === 0 && <p className="bna-note">No service matches "{query}".</p>}
      </div>

      {editing && (
        <OfferForm
          offer={editing === "new" ? null : editing}
          icons={icons}
          limits={limits}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}

      {deleting && (
        <Modal title="Delete this service?" onClose={() => setDeleting(null)}>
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
const OfferForm = ({ offer, icons, limits, onClose, onSaved }) => {
  const isNew = !offer;
  const fileRef = useRef(null);
  const [form, setForm] = useState(() =>
    isNew ? EMPTY_FORM : { title: offer.title, icon: offer.icon, link: offer.link, text: offer.text, is_active: offer.is_active }
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(isNew ? "" : offer.image_url || "");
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
    if (!isNew && offer.image_url) setRemoveImage(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;

    // Chhoto check (server o check kore)
    const local = {};
    if (!form.title.trim()) local.title = "Write the service title.";
    if (!form.link.trim()) local.link = "Write the page link, for example /services/hotel.";
    if (form.text.trim().length < 20) local.text = "The description should be at least 20 characters.";
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("title", form.title.trim());
    fd.append("icon", form.icon);
    fd.append("link", form.link.trim());
    fd.append("text", form.text.trim());
    fd.append("is_active", form.is_active ? "1" : "0");
    if (file) fd.append("image", file);
    else if (removeImage) fd.append("remove_image", "1");

    try {
      const res = isNew ? await offerApi.add(fd) : await offerApi.update(offer.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
  };

  return (
    <Modal title={isNew ? "Add a service" : `Edit "${offer.title}"`} onClose={saving ? () => {} : onClose} wide>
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
              <input value={form.title} maxLength={80} onChange={(e) => set("title", e.target.value)} placeholder="Medical Consultation" autoFocus />
            </Field>
            <Field label="Page link" hint="A page on this site like /services/hotel, or a full https:// link." error={errors.link}>
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={form.link} maxLength={255} onChange={(e) => set("link", e.target.value)} placeholder="/services/hotel" />
              </div>
            </Field>
            <Field label="Short description" error={errors.text}>
              <textarea rows="4" maxLength={600} value={form.text} onChange={(e) => set("text", e.target.value)} placeholder="Two or three sentences about this service." />
              <small className="bna-count">{form.text.length}/600</small>
            </Field>
          </div>
        </div>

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
          Show this service on the website
        </label>

        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            {isNew ? "Add service" : "Save changes"}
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

export default OfferAdmin;
