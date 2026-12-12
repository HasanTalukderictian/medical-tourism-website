import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/GalleryAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > MEDIA > GALLERY
   Rakhbe: src/assets/Backend/AdminGallery.jsx (purono "Admin Gallery" file er jaygay)
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-" ar nijer "agl-" class

   Laravel API (/api/admin/gallery ...):
   GET    /                          lekha + category + photo + limits
   PUT    /settings                  page er lekha
   POST/PUT/DELETE /categories ...   /categories/reorder
   POST/PUT/DELETE /photos ...       (image: multipart), /photos/reorder, /photos/batch
   ===================================================== */

const BASE = "/admin/gallery";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const galleryApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  categories: listApi("categories"),
  photos: {
    ...listApi("photos"),
    batch: (fd) => apiRequest(`${BASE}/photos/batch`, { method: "POST", body: fd }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_categories: 12,
  max_photos: 300,
  max_batch: 100,
  image_max_kb: 4096,
  image_min_width: 600,
  image_min_height: 400,
};

const SETTING_KEYS = [
  "hero_badge", "hero_title", "hero_highlight", "hero_text",
  "cta_title", "cta_text", "cta_btn_label", "cta_btn_link",
];

const EMPTY_SETTINGS = SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {});

/* Server er moto: "/contact", "#...", "https://...", "mailto:...", "tel:..." */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;

/* Ek bar e koyta photo list e dekhabe (baki "Show more" e) */
const PAGE_SIZE = 60;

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
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  folder: <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */

/* Laravel 422: { errors: { name: ["..."] } } -> { name: "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      if (!out[k]) out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

/* Server er error lekha (422 hole prothom field er ta) */
const errorText = (err) => {
  const fe = flatErrors(err);
  const keys = Object.keys(fe);
  return keys.length ? fe[keys[0]] : err.message;
};

const str = (v) => (v === null || v === undefined ? "" : String(v));

const normalizeSettings = (s) => {
  const src = s || {};
  return SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: str(src[k]) }), {});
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

/* Upload er age chobi check (server o abar check kore). rules: { maxKb, minW, minH } */
const checkImage = async (file, rules) => {
  if (!/^image\/(jpe?g|pjpeg|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP photo.";
  if (file.size > rules.maxKb * 1024) return `The photo must be ${sizeText(rules.maxKb)} or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < rules.minW || height < rules.minH) {
    return `This photo is ${width} x ${height} px. Use at least ${rules.minW} x ${rules.minH} px.`;
  }
  return "";
};

const sizeText = (kb) => (kb >= 1024 ? `${Math.round(kb / 1024)} MB` : `${kb} KB`);

const moveItem = (list, from, to) => {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

const idsForm = (list) => {
  const fd = new FormData();
  list.forEach((x) => fd.append("ids[]", x.id));
  return fd;
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* =====================================================
   PAGE
   ===================================================== */
const AdminGallery = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [toast, setToast] = useState(null);

  const notify = (text, type = "success") => setToast({ text, type, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const applySettings = (data) => {
    const s = normalizeSettings(data);
    setSettings(s);
    setSaved(s);
  };

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await galleryApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setPhotos(Array.isArray(data.photos) ? data.photos : []);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Gallery API is not ready on the server yet (/api/admin/gallery)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  /* Category te koyta photo (shob / website e dekhay) - photo list theke gune nei */
  const counts = useMemo(() => {
    const out = {};
    photos.forEach((p) => {
      if (!out[p.category_id]) out[p.category_id] = { all: 0, shown: 0 };
      out[p.category_id].all += 1;
      if (p.is_active) out[p.category_id].shown += 1;
    });
    return out;
  }, [photos]);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Gallery...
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

  const countOf = (id) => counts[id] || { all: 0, shown: 0 };

  return (
    <div className="bna ofa aba agl">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} notify={notify} />

      <ListCard
        title="Categories"
        subtitle={`${categories.length} of ${limits.max_categories} used · the buttons above the photos. "All" is added by itself.`}
        icon="tag"
        red
        addLabel="Add category"
        emptyTitle="Add the first category"
        emptyText='Like "Hospitals" or "Events". Every photo needs a category.'
        items={categories}
        setItems={setCategories}
        max={limits.max_categories}
        api={galleryApi.categories}
        nameOf={(x) => `"${x.name}"`}
        layout="list"
        notify={notify}
        deleteBlocked={(x) => {
          const n = countOf(x.id).all;
          return n ? `Move or delete its ${plural(n, "photo", "photos")} first.` : "";
        }}
        renderItem={(x) => {
          const c = countOf(x.id);
          return (
            <div className="agl-cat">
              <strong>{x.name}</strong>
              <small>
                {plural(c.all, "photo", "photos")}
                {c.all > 0 && ` · ${c.shown} shown`}
                {x.is_active && c.shown === 0 && <em> · Not on the website until a photo is shown</em>}
              </small>
            </div>
          );
        }}
        renderForm={(props) => <CategoryForm {...props} />}
      />

      <PhotosCard photos={photos} setPhotos={setPhotos} categories={categories} setCategories={setCategories} limits={limits} notify={notify} />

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
   PAGE ER LEKHA (upor er hero + nicher Contact box)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, onSaved, notify }) => {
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

  const discard = () => {
    setSettings(saved);
    setErrors({});
  };

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    const label = settings.cta_btn_label.trim();
    const link = settings.cta_btn_link.trim();
    if (label && !link) out.cta_btn_link = "Add a link for this button, like /contact.";
    else if (link && !LINK_RE.test(link)) out.cta_btn_link = "Use a page link like /contact, or a full link starting with https://";
    return out;
  };

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    const local = validate();
    if (Object.keys(local).length) {
      setErrors(local);
      notify("Please fix the marked fields.", "error");
      return;
    }
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    SETTING_KEYS.forEach((k) => fd.append(k, settings[k].trim()));
    try {
      const res = await galleryApi.saveSettings(fd);
      onSaved(res.data);
      notify("Gallery page saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(er.message, "error");
    }
    setSaving(false);
  };

  const input = (key, label, opts) => {
    const o = opts || {};
    return (
      <Field label={label} optional={o.optional !== false} hint={o.hint} error={errors[key]}>
        {o.textarea ? (
          <textarea rows={o.rows || 3} value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
        ) : (
          <input value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
        )}
      </Field>
    );
  };

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>The heading at the top of the Gallery page and the "Contact Us" box at the bottom.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        <section className="aba-group">
          <h4>Top of the page</h4>
          <div className="aba-hero-preview" aria-label="Top of page preview">
            <div>
              {settings.hero_badge.trim() && <span className="aba-chip">{settings.hero_badge}</span>}
              <strong>
                {settings.hero_title || "Heading"} {settings.hero_highlight.trim() && <em>{settings.hero_highlight}</em>}
              </strong>
            </div>
          </div>
          {input("hero_badge", "Small label", { max: 40, placeholder: "Gallery" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 80, placeholder: "Moments of", optional: false })}
            {input("hero_highlight", "Coloured words (after the heading)", { max: 60, placeholder: "care & trust" })}
          </div>
          {input("hero_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "A look at our work, our partner hospitals..." })}
        </section>

        <section className="aba-group">
          <h4>"Contact Us" box (bottom of the page)</h4>
          <p className="agl-group-hint">Leave the heading, text and button empty to hide this box.</p>
          {input("cta_title", "Heading", { max: 100, placeholder: "Ready to start your treatment journey?" })}
          {input("cta_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Talk to our team and get clear guidance..." })}
          <div className="bna-row">
            {input("cta_btn_label", "Button text", { max: 30, placeholder: "Contact Us", hint: "Leave empty to hide the button." })}
            <Field label="Button link" optional error={errors.cta_btn_link} hint="A page like /contact, or https://...">
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={settings.cta_btn_link} maxLength={255} onChange={(e) => set("cta_btn_link", e.target.value)} placeholder="/contact" />
              </div>
            </Field>
          </div>
        </section>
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
          <button type="button" className="bna-btn bna-btn--ghost" onClick={discard} disabled={!dirty || saving}>
            Discard
          </button>
          <button type="submit" className="bna-btn" disabled={!dirty || saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save page
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   PHOTOS: upload, filter, select, show/hide/move/delete, order
   ===================================================== */
const PhotosCard = ({ photos, setPhotos, categories, setCategories, limits, notify }) => {
  const api = galleryApi.photos;
  const [filterCat, setFilterCat] = useState("all");
  const [filterState, setFilterState] = useState("all");
  const [search, setSearch] = useState("");
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState([]);
  const [moveTo, setMoveTo] = useState("");
  const [batchBusy, setBatchBusy] = useState(false);
  const [confirmBatch, setConfirmBatch] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);

  const catName = (id) => {
    const c = categories.find((x) => x.id === id);
    return c ? c.name : "No category";
  };

  // Filter bodlale abar prothom theke dekhay
  useEffect(() => {
    setShownCount(PAGE_SIZE);
  }, [filterCat, filterState, search]);

  // Category muche gele oi filter bad
  useEffect(() => {
    if (filterCat !== "all" && !categories.some((c) => String(c.id) === filterCat)) setFilterCat("all");
  }, [categories, filterCat]);

  // Muche jawa photo selection theke bad
  useEffect(() => {
    setSelected((sel) => sel.filter((id) => photos.some((p) => p.id === id)));
  }, [photos]);

  const q = search.trim().toLowerCase();
  const visible = photos.filter((p) => {
    if (filterCat !== "all" && String(p.category_id) !== filterCat) return false;
    if (filterState === "shown" && !p.is_active) return false;
    if (filterState === "hidden" && p.is_active) return false;
    if (q && p.title.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const page = visible.slice(0, shownCount);
  const filtered = filterCat !== "all" || filterState !== "all" || q !== "";
  const allVisibleSelected = visible.length > 0 && visible.every((p) => selected.indexOf(p.id) !== -1);

  const toggleSelect = (id) => setSelected((sel) => (sel.indexOf(id) === -1 ? sel.concat(id) : sel.filter((x) => x !== id)));

  const selectAllVisible = () => {
    if (allVisibleSelected) {
      const ids = visible.map((p) => p.id);
      setSelected((sel) => sel.filter((id) => ids.indexOf(id) === -1));
    } else {
      setSelected((sel) => {
        const next = sel.slice();
        visible.forEach((p) => {
          if (next.indexOf(p.id) === -1) next.push(p.id);
        });
        return next;
      });
    }
  };

  /* ---------- ekta photo ---------- */
  const toggle = async (p) => {
    setBusyId(p.id);
    try {
      const fd = new FormData();
      fd.append("is_active", p.is_active ? "0" : "1");
      const res = await api.update(p.id, fd);
      setPhotos((l) => l.map((x) => (x.id === p.id ? res.data : x)));
      notify(res.data.is_active ? `"${p.title}" is now shown.` : `"${p.title}" is now hidden.`);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    const p = deleting;
    setBusyId(p.id);
    try {
      await api.remove(p.id);
      setPhotos((l) => l.filter((x) => x.id !== p.id));
      notify(`"${p.title}" deleted.`);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  /* ---------- order (puro list er order server e jay) ---------- */
  const reorder = async (next) => {
    const before = photos;
    setPhotos(next);
    try {
      const res = await api.reorder(idsForm(next));
      if (res && Array.isArray(res.data)) setPhotos(res.data);
    } catch (err) {
      setPhotos(before);
      notify(errorText(err), "error");
    }
  };

  // Filter kora list e pasher photo-r sathe jayga bodlay
  const move = (p, dir) => {
    const i = visible.findIndex((x) => x.id === p.id);
    const other = visible[i + dir];
    if (!other) return;
    const from = photos.findIndex((x) => x.id === p.id);
    const to = photos.findIndex((x) => x.id === other.id);
    const next = photos.slice();
    next[from] = other;
    next[to] = p;
    reorder(next);
  };

  const dropOn = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const from = photos.findIndex((x) => x.id === dragId);
    const to = photos.findIndex((x) => x.id === targetId);
    setDragId(null);
    if (from === -1 || to === -1) return undefined;
    reorder(moveItem(photos, from, to));
    return undefined;
  };

  /* ---------- onek photo ekshathe ---------- */
  const runBatch = async (action) => {
    if (!selected.length || batchBusy) return;
    if (selected.length > limits.max_batch) {
      notify(`You can change up to ${limits.max_batch} photos at once.`, "error");
      return;
    }
    if (action === "move" && !moveTo) {
      notify("Choose the category to move the photos to.", "error");
      return;
    }
    setBatchBusy(true);
    const fd = idsForm(selected.map((id) => ({ id })));
    fd.append("action", action);
    if (action === "move") fd.append("gallery_category_id", moveTo);
    try {
      const res = await api.batch(fd);
      const data = (res && res.data) || {};
      if (Array.isArray(data.photos)) setPhotos(data.photos);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      setSelected([]);
      setMoveTo("");
      notify(res.message || "Done.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBatchBusy(false);
    setConfirmBatch(false);
  };

  const full = photos.length >= limits.max_photos;

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="image" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Photos</h3>
          <p>
            {photos.length} of {limits.max_photos} used · {photos.filter((p) => p.is_active).length} shown on the website. New photos go to the top.
          </p>
        </div>
      </header>

      <div className="bna-card-body">
        <Uploader categories={categories} limits={limits} left={limits.max_photos - photos.length} full={full} onUploaded={(p) => setPhotos((l) => [p].concat(l))} notify={notify} />

        {photos.length > 0 && (
          <>
            {/* ---------- Filter ---------- */}
            <div className="agl-toolbar">
              <div className="ofa-search">
                <Icon name="search" size={16} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title" aria-label="Search photos by title" />
                {search && (
                  <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                    <Icon name="close" size={14} />
                  </button>
                )}
              </div>
              <select className="agl-select" value={filterCat} onChange={(e) => setFilterCat(e.target.value)} aria-label="Filter by category">
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select className="agl-select" value={filterState} onChange={(e) => setFilterState(e.target.value)} aria-label="Filter by shown or hidden">
                <option value="all">Shown and hidden</option>
                <option value="shown">Shown only</option>
                <option value="hidden">Hidden only</option>
              </select>
              <label className="agl-selectall">
                <input type="checkbox" checked={allVisibleSelected} onChange={selectAllVisible} disabled={!visible.length} />
                Select all{filtered ? " shown here" : ""} ({visible.length})
              </label>
            </div>

            <p className="bna-hint aba-hint">
              <Icon name="grip" size={16} /> Drag a photo or use the arrows to change the order.
              {filtered && " The order is for all photos, even when a filter is on."}
            </p>

            {/* ---------- Selected photo der kaj ---------- */}
            {selected.length > 0 && (
              <div className="agl-batch" role="region" aria-label="Selected photos">
                <strong>{plural(selected.length, "photo", "photos")} selected</strong>
                <div className="agl-batch-actions">
                  <button type="button" className="bna-btn bna-btn--ghost" onClick={() => runBatch("show")} disabled={batchBusy}>
                    <Icon name="eye" size={16} /> Show
                  </button>
                  <button type="button" className="bna-btn bna-btn--ghost" onClick={() => runBatch("hide")} disabled={batchBusy}>
                    <Icon name="eyeOff" size={16} /> Hide
                  </button>
                  <span className="agl-move">
                    <select className="agl-select" value={moveTo} onChange={(e) => setMoveTo(e.target.value)} aria-label="Move to category">
                      <option value="">Move to...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <button type="button" className="bna-btn bna-btn--ghost" onClick={() => runBatch("move")} disabled={batchBusy || !moveTo}>
                      <Icon name="folder" size={16} /> Move
                    </button>
                  </span>
                  <button type="button" className="bna-btn bna-btn--red" onClick={() => setConfirmBatch(true)} disabled={batchBusy}>
                    <Icon name="trash" size={16} /> Delete
                  </button>
                  <button type="button" className="aba-link-btn" onClick={() => setSelected([])} disabled={batchBusy}>
                    Clear
                  </button>
                </div>
                {batchBusy && <span className="bna-spinner" aria-hidden="true" />}
              </div>
            )}

            {/* ---------- Photo grid ---------- */}
            {visible.length === 0 ? (
              <p className="agl-none">No photos match this filter.</p>
            ) : (
              <div className="agl-grid">
                {page.map((p) => {
                  const i = visible.findIndex((x) => x.id === p.id);
                  const isSel = selected.indexOf(p.id) !== -1;
                  return (
                    <article
                      key={p.id}
                      className={`agl-tile ${p.is_active ? "" : "is-off"} ${isSel ? "is-selected" : ""} ${dragId === p.id ? "is-dragging" : ""}`}
                      draggable
                      onDragStart={() => setDragId(p.id)}
                      onDragEnd={() => setDragId(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => dropOn(p.id)}
                    >
                      <div className="agl-thumb">
                        <img src={p.image_url} alt="" loading="lazy" draggable={false} />
                        <label className="agl-check" title="Select">
                          <input type="checkbox" checked={isSel} onChange={() => toggleSelect(p.id)} aria-label={`Select "${p.title}"`} />
                          <span aria-hidden="true">
                            <Icon name="check" size={14} />
                          </span>
                        </label>
                        {!p.is_active && (
                          <span className="agl-badge">
                            <Icon name="eyeOff" size={13} /> Hidden
                          </span>
                        )}
                        {busyId === p.id && (
                          <span className="aba-busy">
                            <span className="bna-spinner" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="agl-tile-text">
                        <strong title={p.title}>{p.title}</strong>
                        <small>{catName(p.category_id)}</small>
                      </div>
                      <div className="aba-tools">
                        <label className="bna-switch" title={p.is_active ? "Hide" : "Show"}>
                          <input type="checkbox" checked={p.is_active} disabled={busyId === p.id} onChange={() => toggle(p)} aria-label={p.is_active ? `Hide "${p.title}"` : `Show "${p.title}"`} />
                          <span aria-hidden="true" />
                        </label>
                        <div className="bna-tools">
                          <button type="button" onClick={() => move(p, -1)} disabled={i === 0} aria-label="Move left" title="Move left">
                            <Icon name="left" size={16} />
                          </button>
                          <button type="button" onClick={() => move(p, 1)} disabled={i === visible.length - 1} aria-label="Move right" title="Move right">
                            <Icon name="right" size={16} />
                          </button>
                          <button type="button" onClick={() => setEditing(p)} aria-label="Edit" title="Edit">
                            <Icon name="edit" size={16} />
                          </button>
                          <button type="button" className="is-danger" onClick={() => setDeleting(p)} aria-label="Delete" title="Delete">
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {visible.length > page.length && (
              <div className="agl-more">
                <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setShownCount((n) => n + PAGE_SIZE)}>
                  Show more ({visible.length - page.length} left)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {editing && (
        <PhotoForm
          item={editing}
          api={api}
          categories={categories}
          limits={limits}
          onClose={() => setEditing(null)}
          onSaved={(p) => {
            setPhotos((l) => l.map((x) => (x.id === p.id ? p : x)));
            setEditing(null);
            notify("Saved.");
          }}
        />
      )}

      {deleting && (
        <Modal title="Delete this photo?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              <strong>"{deleting.title}"</strong> will be removed from the website and the server. This cannot be undone. To hide it for now, turn its switch off instead.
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

      {confirmBatch && (
        <Modal title={`Delete ${plural(selected.length, "photo", "photos")}?`} onClose={() => (batchBusy ? null : setConfirmBatch(false))}>
          <div className="bna-confirm">
            <p>
              <strong>{plural(selected.length, "selected photo", "selected photos")}</strong> will be removed from the website and the server. This cannot be undone. To hide
              them for now, use "Hide" instead.
            </p>
            <div className="bna-modal-foot">
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setConfirmBatch(false)} disabled={batchBusy}>
                Cancel
              </button>
              <button type="button" className="bna-btn bna-btn--red" onClick={() => runBatch("delete")} disabled={batchBusy}>
                {batchBusy ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="trash" />}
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
   UPLOAD: onek photo ekshathe, server e ekta ekta kore jay
   ===================================================== */
let queueKey = 0;

const Uploader = ({ categories, limits, left, full, onUploaded, notify }) => {
  const fileRef = useRef(null);
  const busyRef = useRef(false);
  const [catId, setCatId] = useState("");
  const [active, setActive] = useState(true);
  const [queue, setQueue] = useState([]);
  const [over, setOver] = useState(false);

  // Prothom category age thekei bacha thake
  useEffect(() => {
    if (!categories.some((c) => String(c.id) === catId)) setCatId(categories.length ? String(categories[0].id) : "");
  }, [categories, catId]);

  const working = queue.some((x) => x.status === "waiting" || x.status === "uploading" || x.status === "checking");

  // Upload cholar shomoy page chhere gele shotorko kore
  useEffect(() => {
    if (!working) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [working]);

  // Preview er link gula pore muche dei
  const queueRef = useRef(queue);
  queueRef.current = queue;
  useEffect(
    () => () => {
      queueRef.current.forEach((x) => URL.revokeObjectURL(x.preview));
    },
    []
  );

  const patch = (key, values) => setQueue((l) => l.map((x) => (x.key === key ? { ...x, ...values } : x)));

  /* Ekta ekta kore pathay. Sheshe theke shuru, jate gallery te prothom bachai kora photo upore thake */
  useEffect(() => {
    if (busyRef.current) return;
    let next = null;
    for (let i = queue.length - 1; i >= 0; i -= 1) {
      if (queue[i].status === "waiting") {
        next = queue[i];
        break;
      }
    }
    if (!next) return;
    busyRef.current = true;
    patch(next.key, { status: "uploading" });

    const fd = new FormData();
    fd.append("image", next.file);
    fd.append("gallery_category_id", next.catId);
    fd.append("is_active", next.active ? "1" : "0");
    galleryApi.photos
      .add(fd)
      .then((res) => {
        patch(next.key, { status: "done", title: res.data.title });
        onUploaded(res.data);
      })
      .catch((err) => {
        patch(next.key, { status: "error", error: errorText(err) });
      })
      .then(() => {
        busyRef.current = false;
        setQueue((l) => l.slice()); // porer ta shuru kori
      });
  }, [queue]);

  // Shob shesh hole ekbar janai
  const wasWorking = useRef(false);
  useEffect(() => {
    if (wasWorking.current && !working) {
      const done = queue.filter((x) => x.status === "done").length;
      const failed = queue.filter((x) => x.status === "error").length;
      if (done || failed) {
        notify(
          failed ? `${plural(done, "photo", "photos")} added, ${failed} could not be added.` : `${plural(done, "photo", "photos")} added.`,
          failed ? "error" : "success"
        );
      }
    }
    wasWorking.current = working;
  }, [working]);

  const addFiles = async (list) => {
    // Age copy kori, tarpor input khali kori (khali korle list o khali hoye jay)
    const files = Array.prototype.slice.call(list || []);
    if (fileRef.current) fileRef.current.value = "";
    if (!files.length) return;
    if (!catId) {
      notify("Add a category first, then upload photos.", "error");
      return;
    }

    const waitingNow = queue.filter((x) => x.status === "waiting" || x.status === "uploading" || x.status === "checking").length;
    let room = left - waitingNow;
    const rules = { maxKb: limits.image_max_kb, minW: limits.image_min_width, minH: limits.image_min_height };

    const items = files.map((file) => {
      queueKey += 1;
      return { key: queueKey, file, name: file.name, preview: URL.createObjectURL(file), catId, active, status: "checking", error: "" };
    });
    setQueue((l) => l.concat(items));

    // Check kore "waiting" ba "error" kori (order thik rakhte ekshathe boshai)
    const results = [];
    for (let i = 0; i < items.length; i += 1) {
      const problem = await checkImage(items[i].file, rules);
      if (problem) results.push({ key: items[i].key, status: "error", error: problem });
      else if (room <= 0) results.push({ key: items[i].key, status: "error", error: `The gallery is full (${limits.max_photos} photos). Delete some old photos first.` });
      else {
        room -= 1;
        results.push({ key: items[i].key, status: "waiting", error: "" });
      }
    }
    setQueue((l) =>
      l.map((x) => {
        const r = results.find((y) => y.key === x.key);
        return r ? { ...x, status: r.status, error: r.error } : x;
      })
    );
  };

  const clearFinished = () => {
    setQueue((l) =>
      l.filter((x) => {
        const keep = x.status === "waiting" || x.status === "uploading" || x.status === "checking";
        if (!keep) URL.revokeObjectURL(x.preview);
        return keep;
      })
    );
  };

  const doneCount = queue.filter((x) => x.status === "done").length;
  const errorCount = queue.filter((x) => x.status === "error").length;
  const waitingCount = queue.filter((x) => x.status === "waiting" || x.status === "uploading" || x.status === "checking").length;
  const noCategory = categories.length === 0;

  const STATUS = {
    checking: "Checking...",
    waiting: "Waiting",
    uploading: "Uploading...",
    done: "Added",
    error: "Not added",
  };

  return (
    <div className="agl-upload">
      <div className="agl-upload-opts">
        <label className="bna-field">
          <span className="bna-label">Category for new photos</span>
          <select value={catId} onChange={(e) => setCatId(e.target.value)} disabled={noCategory}>
            {noCategory && <option value="">Add a category first</option>}
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="ofa-active">
          <span className="bna-switch">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            <span aria-hidden="true" />
          </span>
          Show new photos on the website
        </label>
      </div>

      <button
        type="button"
        className={`bna-drop agl-drop ${over ? "is-over" : ""}`}
        onClick={() => fileRef.current && fileRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          addFiles(e.dataTransfer.files);
        }}
        disabled={noCategory || full}
      >
        <span>
          <Icon name="upload" size={26} />
        </span>
        <strong>{full ? "The gallery is full" : noCategory ? "Add a category first" : "Click or drop photos here"}</strong>
        <small>
          You can pick many photos at once · JPG, PNG or WEBP · at least {limits.image_min_width} x {limits.image_min_height} px · up to {sizeText(limits.image_max_kb)} each. The file name becomes the
          title; you can change it later.
        </small>
      </button>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addFiles(e.target.files)} />

      {queue.length > 0 && (
        <div className="agl-queue">
          <div className="agl-queue-head">
            <span>
              {waitingCount > 0 && (
                <>
                  <span className="bna-spinner" aria-hidden="true" /> Uploading {waitingCount} ·{" "}
                </>
              )}
              {doneCount} added{errorCount > 0 && ` · ${errorCount} not added`}
            </span>
            {waitingCount === 0 && (
              <button type="button" className="aba-link-btn" onClick={clearFinished}>
                Clear list
              </button>
            )}
          </div>
          <ul>
            {queue.map((x) => (
              <li key={x.key} className={`is-${x.status}`}>
                <img src={x.preview} alt="" />
                <span className="agl-queue-text">
                  <strong title={x.name}>{x.title || x.name}</strong>
                  <small>{x.status === "error" ? x.error : STATUS[x.status]}</small>
                </span>
                <span className="agl-queue-icon" aria-hidden="true">
                  {x.status === "done" && <Icon name="check" size={16} />}
                  {x.status === "error" && <Icon name="alert" size={16} />}
                  {x.status === "uploading" && <span className="bna-spinner" />}
                  {(x.status === "waiting" || x.status === "checking") && <Icon name="clock" size={16} />}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/* =====================================================
   LIST CARD (category) - on/off, order, edit, delete
   ===================================================== */
const ListCard = ({ title, subtitle, icon, red, addLabel, emptyTitle, emptyText, items, setItems, max, api, nameOf, layout, notify, deleteBlocked, renderItem, renderForm }) => {
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);
  const full = items.length >= max;
  const vertical = layout === "list";

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await api.update(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `${nameOf(item)} is now shown.` : `${nameOf(item)} is now hidden.`);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const reorder = async (next) => {
    const before = items;
    setItems(next);
    try {
      const res = await api.reorder(idsForm(next));
      if (res && Array.isArray(res.data)) setItems(res.data);
    } catch (err) {
      setItems(before);
      notify(errorText(err), "error");
    }
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    reorder(moveItem(items, index, to));
  };

  const dropOn = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const from = items.findIndex((x) => x.id === dragId);
    const to = items.findIndex((x) => x.id === targetId);
    setDragId(null);
    reorder(moveItem(items, from, to));
    return undefined;
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await api.remove(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify(`${nameOf(item)} deleted.`);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const onSaved = (item, isNew) => {
    setItems((l) => (isNew ? l.concat(item) : l.map((x) => (x.id === item.id ? item : x))));
    setForm(null);
    notify(isNew ? "Added." : "Saved.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className={`bna-card-icon ${red ? "bna-card-icon--red" : ""}`}>
          <Icon name={icon} size={22} />
        </span>
        <div className="bna-card-title">
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setForm("new")} disabled={full}>
          <Icon name="plus" /> {addLabel}
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 1 && (
          <p className="bna-hint aba-hint">
            <Icon name="grip" size={16} /> Drag or use the arrows to change the order.
          </p>
        )}
        {items.length === 0 && (
          <button type="button" className="bna-drop aba-empty" onClick={() => setForm("new")}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>{emptyTitle}</strong>
            <small>{emptyText}</small>
          </button>
        )}

        <div className={`aba-items aba-items--${layout}`}>
          {items.map((x, i) => {
            const blocked = deleteBlocked ? deleteBlocked(x) : "";
            return (
              <article
                key={x.id}
                className={`aba-item ${x.is_active ? "" : "is-off"} ${dragId === x.id ? "is-dragging" : ""}`}
                draggable
                onDragStart={() => setDragId(x.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => dropOn(x.id)}
              >
                <div className="aba-item-main">
                  <span className="aba-no">{i + 1}</span>
                  {renderItem(x)}
                  {busyId === x.id && (
                    <span className="aba-busy">
                      <span className="bna-spinner" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="aba-tools">
                  <label className="bna-switch" title={x.is_active ? "Hide" : "Show"}>
                    <input type="checkbox" checked={x.is_active} disabled={busyId === x.id} onChange={() => toggle(x)} />
                    <span aria-hidden="true" />
                  </label>
                  <div className="bna-tools">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title={vertical ? "Move up" : "Move left"}>
                      <Icon name={vertical ? "up" : "left"} size={16} />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title={vertical ? "Move down" : "Move right"}>
                      <Icon name={vertical ? "down" : "right"} size={16} />
                    </button>
                    <button type="button" onClick={() => setForm(x)} aria-label="Edit" title="Edit">
                      <Icon name="edit" size={16} />
                    </button>
                    <button type="button" className="is-danger" onClick={() => setDeleting(x)} disabled={!!blocked} aria-label="Delete" title={blocked || "Delete"}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {form &&
        renderForm({
          item: form === "new" ? null : form,
          api,
          onClose: () => setForm(null),
          onSaved,
        })}

      {deleting && (
        <Modal title="Delete this item?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              <strong>{nameOf(deleting)}</strong> will be removed from the website. This cannot be undone. To hide it for now, turn its switch off instead.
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

/* Shob form er common: save, error */
const useItemForm = ({ item, api, onSaved, initial, check, toForm }) => {
  const isNew = !item;
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    const local = check(form);
    if (Object.keys(local).length) return setErrors(local);
    setSaving(true);
    setErrors({});
    const fd = toForm(form);
    fd.append("is_active", form.is_active ? "1" : "0");
    try {
      const res = isNew ? await api.add(fd) : await api.update(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
    return undefined;
  };

  return { isNew, form, set, errors, saving, submit };
};

const FormShell = ({ title, f, onClose, submitLabel, children }) => (
  <Modal title={title} onClose={f.saving ? () => {} : onClose} wide>
    <form className="ofa-form" onSubmit={f.submit} noValidate>
      {f.errors.form && (
        <div className="bna-banner bna-banner--error" role="alert">
          <Icon name="alert" /> <span>{f.errors.form}</span>
        </div>
      )}
      {Object.keys(f.errors).some((k) => f.errors[k]) && !f.errors.form && (
        <div className="bna-banner bna-banner--error" role="alert">
          <Icon name="alert" /> <span>Please fix the marked fields.</span>
        </div>
      )}
      {children}
      <label className="ofa-active">
        <span className="bna-switch">
          <input type="checkbox" checked={f.form.is_active} onChange={(e) => f.set("is_active", e.target.checked)} />
          <span aria-hidden="true" />
        </span>
        Show on the website
      </label>
      <div className="bna-modal-foot">
        <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={f.saving}>
          Cancel
        </button>
        <button type="submit" className="bna-btn" disabled={f.saving}>
          {f.saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
          {f.isNew ? submitLabel : "Save changes"}
        </button>
      </div>
    </form>
  </Modal>
);

/* ---------- Category form ---------- */
const CategoryForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { name: item.name, is_active: item.is_active } : { name: "", is_active: true },
    check: (v) => {
      const out = {};
      const name = v.name.trim();
      if (!name) out.name = 'Write the category name, like "Hospitals".';
      else if (name.toLowerCase() === "all") out.name = 'The website already shows "All". Use another name.';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a category" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add category">
      <Field label="Category name" error={f.errors.name} hint="Shown as a button above the photos on the website.">
        <input value={f.form.name} maxLength={40} onChange={(e) => f.set("name", e.target.value)} placeholder="Hospitals" autoFocus />
      </Field>
    </FormShell>
  );
};

/* ---------- Photo edit form ---------- */
const PhotoForm = ({ item, api, categories, limits, onClose, onSaved }) => {
  const fileRef = useRef(null);
  const [problem, setProblem] = useState("");
  const [preview, setPreview] = useState("");

  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: { title: item.title, category_id: String(item.category_id), image: null, is_active: item.is_active },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = "Write a short title for the photo.";
      if (!v.category_id) out.gallery_category_id = "Choose a category.";
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("title", v.title.trim());
      fd.append("gallery_category_id", v.category_id);
      if (v.image) fd.append("image", v.image);
      return fd;
    },
  });

  useEffect(() => {
    if (!f.form.image) {
      setPreview("");
      return undefined;
    }
    const u = URL.createObjectURL(f.form.image);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [f.form.image]);

  const pick = async (file) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    const p = await checkImage(file, { maxKb: limits.image_max_kb, minW: limits.image_min_width, minH: limits.image_min_height });
    setProblem(p);
    if (!p) f.set("image", file);
  };

  const imgError = problem || f.errors.image;

  return (
    <FormShell title={`Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Save">
      <div className={`bna-field agl-edit-image ${imgError ? "has-error" : ""}`}>
        <span className="bna-label">Photo</span>
        <button type="button" className="agl-edit-box" onClick={() => fileRef.current && fileRef.current.click()} aria-label="Change photo">
          <img src={preview || item.image_url} alt="" />
          <span className="aba-image-cam">
            <Icon name="upload" size={15} />
          </span>
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files && e.target.files[0])} />
        <small className="bna-field-hint">
          Click the photo to change it · at least {limits.image_min_width} x {limits.image_min_height} px · up to {sizeText(limits.image_max_kb)}
        </small>
        {f.form.image && (
          <div className="aba-image-actions">
            <button type="button" className="aba-link-btn" onClick={() => f.set("image", null)}>
              Undo new photo
            </button>
          </div>
        )}
        {imgError && <em>{imgError}</em>}
      </div>
      <Field label="Title" error={f.errors.title} hint="Shown when someone opens the photo. Also helps people who use screen readers.">
        <input value={f.form.title} maxLength={100} onChange={(e) => f.set("title", e.target.value)} placeholder="World-class medical facilities" autoFocus />
      </Field>
      <Field label="Category" error={f.errors.gallery_category_id}>
        <select value={f.form.category_id} onChange={(e) => f.set("category_id", e.target.value)}>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
    </FormShell>
  );
};

/* ---------------------------- SMALL PARTS ---------------------------- */

const Field = ({ label, optional, hint, error, children }) => (
  <label className={`bna-field ${error ? "has-error" : ""}`}>
    <span className="bna-label">
      {label} {optional && <span className="bna-optional">(optional)</span>}
    </span>
    {children}
    {hint && !error && <small className="bna-field-hint">{hint}</small>}
    {error && <em>{error}</em>}
  </label>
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
      <div className={`bna-modal ${wide ? "ofa-modal aba-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default AdminGallery;
