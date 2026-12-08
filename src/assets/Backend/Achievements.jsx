import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AchievementsAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > HOME PAGE > ACHIEVEMENTS
   Rakhbe: tomar admin Banner.jsx / Offer.jsx / HomePackages.jsx je folder e ache, SEI folder e
   (Achievements.jsx naame, purono "Hello From Achievements" er jaygay)
   Design: Banner er "bna-", Offer er "ofa-" ar nijer "aca-" class

   Laravel API:
   GET    /api/admin/achievements              heading + shob card + icons + limits
   PUT    /api/admin/achievements/settings     heading save
   POST   /api/admin/achievements              notun card
   PUT    /api/admin/achievements/{id}         card bodlano
   DELETE /api/admin/achievements/{id}
   POST   /api/admin/achievements/reorder      ids[]
   ===================================================== */

const achApi = {
  get: () => apiRequest("/admin/achievements"),
  saveSettings: (fd) => apiRequest("/admin/achievements/settings", { method: "PUT", body: fd }),
  add: (fd) => apiRequest("/admin/achievements", { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`/admin/achievements/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`/admin/achievements/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest("/admin/achievements/reorder", { method: "POST", body: fd }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = { max_achievements: 8, max_value: 9999999 };

const ICON_LABELS = {
  globe: "Globe",
  caduceus: "Medical",
  hospital: "Hospital",
  doctor: "Doctor",
  people: "People",
  award: "Award",
  heart: "Heart",
  plane: "Plane",
  calendar: "Calendar",
  star: "Star",
};

const EMPTY_SETTINGS = { eyebrow: "", heading: "" };
const EMPTY_FORM = { label: "", value: "", suffix: "+", icon: "globe", is_active: true };

/* ---------------- Achievement icon (website er Achievements.jsx er sathe eki) ---------------- */
const statBase = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const statPaths = {
  globe: <><circle cx="24" cy="24" r="20" /><ellipse cx="24" cy="24" rx="9" ry="20" /><path d="M4 24h40M7 14h34M7 34h34" /></>,
  caduceus: <><path d="M24 9v35" /><circle cx="24" cy="6" r="3" /><path d="M21 14C16 10 10 11 3 14c4 1 6 3 7 5-3 0-5 1-6 3 4 0 8 1 11 3" /><path d="M27 14c5-4 11-3 18 0-4 1-6 3-7 5 3 0 5 1 6 3-4 0-8 1-11 3" /><path d="M24 22c-7 2-7 7 0 9s7 7 0 9" /><path d="M24 22c7 2 7 7 0 9" /></>,
  hospital: <><path d="M10 44V10h28v34M4 44h40" /><path d="M24 13v8M20 17h8" /><path d="M20 44V35h8v9" /><rect x="14" y="25" width="3" height="3" /><rect x="31" y="25" width="3" height="3" /><rect x="14" y="31" width="3" height="3" /><rect x="31" y="31" width="3" height="3" /></>,
  doctor: <><circle cx="24" cy="12" r="7" /><path d="M6 44v-8c0-5 4-9 9-10l9 9 9-9c5 1 9 5 9 10v8" /><path d="M17 30v5a4 4 0 0 0 8 0" /></>,
  people: <><circle cx="18" cy="14" r="7" /><path d="M4 44c0-9 6-15 14-15s14 6 14 15" /><circle cx="34" cy="16" r="6" /><path d="M34 28c7 0 12 6 12 14" /></>,
  award: <><circle cx="24" cy="18" r="13" /><circle cx="24" cy="18" r="7" /><path d="M15 28l-5 16 8-4 4 7 4-12M33 28l5 16-8-4-4 7" /></>,
  heart: <><path d="M24 42S5 31 5 17A10 10 0 0 1 24 12a10 10 0 0 1 19 5c0 14-19 25-19 25z" /><path d="M9 24h9l3-6 5 12 3-6h10" /></>,
  plane: <><path d="M44 6L4 22l14 5 5 15 7-10 10 6z" /><path d="M18 27L44 6 23 42" /></>,
  calendar: <><rect x="5" y="9" width="38" height="34" rx="3" /><path d="M5 19h38M15 4v10M33 4v10" /><path d="M17 31l5 5 9-10" /></>,
  star: <path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" />,
};

const StatIcon = ({ name, size = 28 }) => (
  <svg {...statBase} width={size} height={size}>
    {statPaths[name] || statPaths.globe}
  </svg>
);

/* ---------------------------- Kaj er ICONS ---------------------------- */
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
  trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4" /></>,
  text: <><path d="M4 6V4h16v2M12 4v16M9 20h6" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  eye2: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */

/* Laravel 422: { errors: { label: ["..."] } } -> { label: "..." } */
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
  return { eyebrow: src.eyebrow || "", heading: src.heading || "" };
};

/* 1000 -> "1,000" */
const fmt = (n) => Number(n || 0).toLocaleString("en-US");

/* "1,000" / "1000" -> 1000 (bhul hole NaN) */
const toNumber = (v) => {
  const clean = String(v).replace(/[,\s]/g, "");
  return /^\d+$/.test(clean) ? Number(clean) : NaN;
};

/* =====================================================
   PAGE
   ===================================================== */
const AchievementsAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [items, setItems] = useState([]);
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
      const res = await achApi.get();
      const data = (res && res.data) || {};
      const s = normalizeSettings(data.settings);
      setSettings(s);
      setSaved(s);
      setItems(Array.isArray(data.achievements) ? data.achievements : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The achievements API is not ready on the server yet (/api/admin/achievements)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading achievements...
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
    <div className="bna ofa aca">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} setSaved={setSaved} items={items} notify={notify} />
      <StatsCard items={items} setItems={setItems} icons={icons} limits={limits} notify={notify} />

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
   HEADING ("Our" + "Achievements")
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, setSaved, items, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(saved), [settings, saved]);
  const shown = items.filter((x) => x.is_active).slice(0, 5);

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
    fd.append("eyebrow", settings.eyebrow.trim());
    fd.append("heading", settings.heading.trim());
    try {
      const res = await achApi.saveSettings(fd);
      const s = normalizeSettings(res.data);
      setSettings(s);
      setSaved(s);
      notify("Heading saved.");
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
          <p>The two lines shown above the numbers.</p>
        </div>
      </header>

      <div className="bna-card-body ofa-heading">
        {/* Choto preview (website er moto) */}
        <div className="ofa-head-preview aca-preview" aria-label="Section preview">
          <span className="ofa-preview-label">
            <Icon name="eye2" size={13} /> Preview
          </span>
          {settings.eyebrow && <span className="aca-preview-eyebrow">{settings.eyebrow}</span>}
          <h4>{settings.heading || "Heading"}</h4>
          {shown.length > 0 && (
            <div className="aca-preview-stats" aria-hidden="true">
              {shown.map((x) => (
                <span key={x.id}>
                  <StatIcon name={x.icon} size={18} />
                  <b>
                    {fmt(x.value)}
                    {x.suffix}
                  </b>
                  <small>{x.label}</small>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="ofa-head-fields">
          <Field label="Small word on top" optional hint='Shown in red above the heading, like "Our".' error={errors.eyebrow}>
            <input value={settings.eyebrow} maxLength={60} onChange={(e) => set("eyebrow", e.target.value)} placeholder="Our" />
          </Field>
          <Field label="Heading" error={errors.heading}>
            <input value={settings.heading} maxLength={80} onChange={(e) => set("heading", e.target.value)} placeholder="Achievements" />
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
   NUMBER CARDS
   ===================================================== */
const StatsCard = ({ items, setItems, icons, limits, notify }) => {
  const [busyId, setBusyId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);

  const full = items.length >= limits.max_achievements;
  const activeCount = items.filter((x) => x.is_active).length;

  /* ---------- On / off ---------- */
  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await achApi.update(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `"${item.label}" is now shown on the website.` : `"${item.label}" is now hidden.`);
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
      await achApi.remove(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify("Card deleted.");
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
      const res = await achApi.reorder(fd);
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

  const onDropCard = (targetId) => {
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
    notify(isNew ? "Card added." : "Card updated.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="trophy" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Number cards</h3>
          <p>
            {items.length} of {limits.max_achievements} used · {activeCount} shown on the website.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setEditing("new")} disabled={full}>
          <Icon name="plus" /> Add card
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 1 && (
          <p className="bna-hint aca-hint">
            <Icon name="grip" size={16} /> Drag a card or use the arrows to change the order.
          </p>
        )}

        <div className="aca-grid">
          {items.map((x, i) => (
            <article
              key={x.id}
              className={`aca-item ${x.is_active ? "" : "is-off"} ${dragId === x.id ? "is-dragging" : ""}`}
              draggable
              onDragStart={() => setDragId(x.id)}
              onDragEnd={() => setDragId(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDropCard(x.id)}
            >
              <div className="aca-top">
                <span className="aca-no">{i + 1}</span>
                <span className={`bna-pill ${x.is_active ? "is-on" : ""}`}>
                  <i aria-hidden="true" />
                  {x.is_active ? "Shown" : "Hidden"}
                </span>
              </div>

              <div className="aca-stat">
                <span className="aca-icon">
                  <StatIcon name={x.icon} size={34} />
                </span>
                <div className="aca-info">
                  <strong>
                    {fmt(x.value)}
                    {x.suffix && <sup>{x.suffix}</sup>}
                  </strong>
                  <span>{x.label}</span>
                </div>
                {busyId === x.id && (
                  <span className="aca-busy">
                    <span className="bna-spinner" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="bna-slide-foot">
                <label className="bna-switch" title={x.is_active ? "Hide this card" : "Show this card"}>
                  <input type="checkbox" checked={x.is_active} disabled={busyId === x.id} onChange={() => toggle(x)} />
                  <span aria-hidden="true" />
                </label>
                <div className="bna-tools">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left" title="Move left">
                    <Icon name="left" size={16} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move right" title="Move right">
                    <Icon name="right" size={16} />
                  </button>
                  <button type="button" onClick={() => setEditing(x)} aria-label={`Edit ${x.label}`} title="Edit">
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="is-danger" onClick={() => setDeleting(x)} aria-label={`Delete ${x.label}`} title="Delete">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {!full && (
            <button type="button" className="bna-drop aca-add" onClick={() => setEditing("new")}>
              <span>
                <Icon name="plus" size={26} />
              </span>
              <strong>Add a card</strong>
              <small>A number, a label and an icon</small>
            </button>
          )}
        </div>
      </div>

      {editing && (
        <StatForm item={editing === "new" ? null : editing} icons={icons} limits={limits} onClose={() => setEditing(null)} onSaved={onSaved} />
      )}

      {deleting && (
        <Modal title="Delete this card?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              <strong>
                {fmt(deleting.value)}
                {deleting.suffix} {deleting.label}
              </strong>{" "}
              will be removed from the website. This cannot be undone. To hide it for now, turn its switch off instead.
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
const StatForm = ({ item, icons, limits, onClose, onSaved }) => {
  const isNew = !item;
  const [form, setForm] = useState(() =>
    isNew
      ? EMPTY_FORM
      : {
          label: item.label,
          value: fmt(item.value),
          suffix: item.suffix || "",
          icon: item.icon,
          is_active: item.is_active,
        }
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const num = toNumber(form.value);

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;

    // Chhoto check (server o check kore)
    const local = {};
    if (!form.label.trim()) local.label = 'Write the label, for example "Hospitals".';
    if (String(form.value).trim() === "") local.value = "Write the number.";
    else if (Number.isNaN(num)) local.value = "Write a whole number, like 75.";
    else if (num > limits.max_value) local.value = `The number can be up to ${fmt(limits.max_value)}.`;
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("label", form.label.trim());
    fd.append("value", String(num));
    fd.append("suffix", form.suffix.trim());
    fd.append("icon", form.icon);
    fd.append("is_active", form.is_active ? "1" : "0");

    try {
      const res = isNew ? await achApi.add(fd) : await achApi.update(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
  };

  return (
    <Modal title={isNew ? "Add a card" : `Edit "${item.label}"`} onClose={saving ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" /> <span>{errors.form}</span>
          </div>
        )}

        <div className="aca-form-top">
          {/* Live preview */}
          <div className="aca-form-preview" aria-label="Card preview">
            <span className="aca-icon">
              <StatIcon name={form.icon} size={40} />
            </span>
            <div className="aca-info">
              <strong>
                {Number.isNaN(num) ? "0" : fmt(num)}
                {form.suffix.trim() && <sup>{form.suffix.trim()}</sup>}
              </strong>
              <span>{form.label.trim() || "Label"}</span>
            </div>
          </div>

          <div className="ofa-form-fields">
            <div className="bna-row aca-num-row">
              <Field label="Number" hint="Counts up from 0 on the website." error={errors.value}>
                <input value={form.value} inputMode="numeric" maxLength={9} onChange={(e) => set("value", e.target.value)} placeholder="1000" autoFocus />
              </Field>
              <Field label="Sign after" optional hint='Like "+" or "%".' error={errors.suffix}>
                <input value={form.suffix} maxLength={5} onChange={(e) => set("suffix", e.target.value)} placeholder="+" />
              </Field>
            </div>
            <Field label="Label" error={errors.label}>
              <input value={form.label} maxLength={60} onChange={(e) => set("label", e.target.value)} placeholder="Specialist Doctors" />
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
                <StatIcon name={name} size={24} />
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
          Show this card on the website
        </label>

        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            {isNew ? "Add card" : "Save changes"}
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
      <div className={`bna-modal ${wide ? "ofa-modal aca-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default AchievementsAdmin;
