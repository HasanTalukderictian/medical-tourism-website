import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > HOME PAGE > BANNER SLIDER ("bna-" class)
   Rakhbe: src/assets/Backend/Home/Banner.jsx   (/admin/home/banner)

   Laravel API:
   GET    /api/admin/banner                 lekha + shob slide
   PUT    /api/admin/banner/settings        lekha save
   POST   /api/admin/banner/slides          notun chobi
   PUT    /api/admin/banner/slides/{id}     chobi / alt / on-off
   DELETE /api/admin/banner/slides/{id}
   POST   /api/admin/banner/slides/reorder  ids[]
   ===================================================== */

const bannerApi = {
  get: () => apiRequest("/admin/banner"),
  saveSettings: (fd) => apiRequest("/admin/banner/settings", { method: "PUT", body: fd }),
  addSlide: (fd) => apiRequest("/admin/banner/slides", { method: "POST", body: fd }),
  updateSlide: (id, fd) => apiRequest(`/admin/banner/slides/${id}`, { method: "PUT", body: fd }),
  deleteSlide: (id) => apiRequest(`/admin/banner/slides/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest("/admin/banner/slides/reorder", { method: "POST", body: fd }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = { max_slides: 10, max_image_kb: 4096, min_image_width: 1200, min_image_height: 500 };

/* Banner e kototi button rakha jabe (Laravel er 'buttons' => max:5 er sathe mil rakho) */
const MAX_BUTTONS = 5;

const EMPTY_SETTINGS = {
  tag_text: "",
  title: "",
  typed_words: [],
  description: "",
  trust_points: [],
  buttons: [],
  stats: [],
  slide_interval: 5000,
  contact: { address: "", map_link: "", email: "", phones: [] },
};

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
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 20h16" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  swap: <><path d="M4 7h13l-3-3M20 17H7l3 3" /></>,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  text: <><path d="M4 6V4h16v2M12 4v16M9 20h6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name]}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */

/* Nested object ke FormData banay: buttons[0][label] = ... (Laravel bujhe) */
const toFormData = (obj, fd = new FormData(), prefix = "") => {
  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    const name = prefix ? `${prefix}[${key}]` : key;
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item, i) => {
        if (item !== null && typeof item === "object") toFormData(item, fd, `${name}[${i}]`);
        else fd.append(`${name}[]`, item);
      });
    } else if (typeof value === "object") {
      toFormData(value, fd, name);
    } else if (typeof value === "boolean") {
      fd.append(name, value ? "1" : "0");
    } else {
      fd.append(name, value);
    }
  });
  return fd;
};

/* Laravel 422: { errors: { "buttons.0.url": ["..."] } } -> { "buttons.0.url": "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

/* Chobir pixel size ber kora (upload er age check) */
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

const checkImage = async (file, limits) => {
  if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP image.";
  if (file.size > limits.max_image_kb * 1024) return `The image must be ${Math.round(limits.max_image_kb / 1024)} MB or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < limits.min_image_width || height < limits.min_image_height) {
    return `This image is ${width} x ${height} px. Use at least ${limits.min_image_width} x ${limits.min_image_height} px.`;
  }
  return "";
};

const normalizeSettings = (s) => {
  const src = s || {};
  const c = src.contact || {};
  return {
    tag_text: src.tag_text || "",
    title: src.title || "",
    typed_words: Array.isArray(src.typed_words) ? src.typed_words : [],
    description: src.description || "",
    trust_points: Array.isArray(src.trust_points) ? src.trust_points : [],
    buttons: Array.isArray(src.buttons) ? src.buttons : [],
    stats: Array.isArray(src.stats) ? src.stats : [],
    slide_interval: Number(src.slide_interval) || 5000,
    contact: {
      address: c.address || "",
      map_link: c.map_link || "",
      email: c.email || "",
      phones: Array.isArray(c.phones) ? c.phones : [],
    },
  };
};

/* =====================================================
   PAGE
   ===================================================== */
const BannerAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [slides, setSlides] = useState([]);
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
      const res = await bannerApi.get();
      const data = (res && res.data) || {};
      const s = normalizeSettings(data.settings);
      setSettings(s);
      setSaved(s);
      setSlides(Array.isArray(data.slides) ? data.slides : []);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The banner API is not ready on the server yet (/api/admin/banner)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading banner...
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
    <div className="bna">
      <SlidesCard slides={slides} setSlides={setSlides} limits={limits} notify={notify} />
      <SettingsCard
        settings={settings}
        setSettings={setSettings}
        saved={saved}
        setSaved={setSaved}
        firstSlide={slides.find((s) => s.is_active)}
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
   SLIDES
   ===================================================== */
const SlidesCard = ({ slides, setSlides, limits, notify }) => {
  const fileRef = useRef(null);
  const replaceRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [replaceId, setReplaceId] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [editAlt, setEditAlt] = useState(null); // { id, value }

  const activeCount = slides.filter((s) => s.is_active).length;
  const full = slides.length >= limits.max_slides;

  /* ---------- Upload ---------- */
  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    let added = 0;
    for (const file of files) {
      if (slides.length + added >= limits.max_slides) {
        notify(`You can add up to ${limits.max_slides} slides.`, "error");
        break;
      }
      const problem = await checkImage(file, limits);
      if (problem) {
        notify(`${file.name}: ${problem}`, "error");
        continue;
      }
      try {
        const fd = new FormData();
        fd.append("image", file);
        fd.append("is_active", "1");
        const res = await bannerApi.addSlide(fd);
        setSlides((l) => l.concat(res.data));
        added += 1;
      } catch (err) {
        notify(err.message, "error");
      }
    }
    if (added) notify(added === 1 ? "Slide added." : `${added} slides added.`);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  /* ---------- Chobi bodlano ---------- */
  const replaceImage = async (file) => {
    const id = replaceId;
    setReplaceId(null);
    if (replaceRef.current) replaceRef.current.value = "";
    if (!file || !id) return;
    const problem = await checkImage(file, limits);
    if (problem) return notify(problem, "error");
    setBusyId(id);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await bannerApi.updateSlide(id, fd);
      setSlides((l) => l.map((s) => (s.id === id ? res.data : s)));
      notify("Image replaced.");
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  /* ---------- On / off ---------- */
  const toggle = async (slide) => {
    setBusyId(slide.id);
    try {
      const fd = new FormData();
      fd.append("is_active", slide.is_active ? "0" : "1");
      const res = await bannerApi.updateSlide(slide.id, fd);
      setSlides((l) => l.map((s) => (s.id === slide.id ? res.data : s)));
      notify(res.data.is_active ? "Slide is now shown on the website." : "Slide is now hidden.");
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  /* ---------- Alt text ---------- */
  const saveAlt = async () => {
    const { id, value } = editAlt;
    setBusyId(id);
    try {
      const fd = new FormData();
      fd.append("alt_text", value.trim());
      const res = await bannerApi.updateSlide(id, fd);
      setSlides((l) => l.map((s) => (s.id === id ? res.data : s)));
      setEditAlt(null);
      notify("Description saved.");
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  /* ---------- Delete ---------- */
  const confirmDelete = async () => {
    const slide = deleting;
    setBusyId(slide.id);
    try {
      await bannerApi.deleteSlide(slide.id);
      setSlides((l) => l.filter((s) => s.id !== slide.id));
      setDeleting(null);
      notify("Slide deleted.");
    } catch (err) {
      notify(err.message, "error");
      setDeleting(null);
    }
    setBusyId(null);
  };

  /* ---------- Order ---------- */
  const saveOrder = async (next, before) => {
    setSlides(next);
    try {
      const fd = new FormData();
      next.forEach((s) => fd.append("ids[]", s.id));
      const res = await bannerApi.reorder(fd);
      if (res && Array.isArray(res.data)) setSlides(res.data);
    } catch (err) {
      setSlides(before);
      notify(err.message, "error");
    }
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= slides.length) return;
    const before = slides;
    const next = slides.slice();
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item);
    saveOrder(next, before);
  };

  const onDropCard = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const before = slides;
    const next = slides.slice();
    const from = next.findIndex((s) => s.id === dragId);
    const to = next.findIndex((s) => s.id === targetId);
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setDragId(null);
    saveOrder(next, before);
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="image" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Slides</h3>
          <p>
            Background images of the banner. {slides.length} of {limits.max_slides} used · {activeCount} shown on the website.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => fileRef.current && fileRef.current.click()} disabled={uploading || full}>
          {uploading ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="upload" />}
          {uploading ? "Uploading..." : "Add slides"}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => uploadFiles(e.target.files)} />
        <input ref={replaceRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => replaceImage(e.target.files && e.target.files[0])} />
      </header>

      <div className="bna-card-body">
        {slides.length > 1 && (
          <p className="bna-hint">
            <Icon name="grip" size={16} /> Drag a slide or use the arrows to change the order. The first shown slide appears first on the website.
          </p>
        )}

        <div className="bna-slides">
          {slides.map((s, i) => (
            <article
              key={s.id}
              className={`bna-slide ${s.is_active ? "" : "is-off"} ${dragId === s.id ? "is-dragging" : ""}`}
              draggable
              onDragStart={() => setDragId(s.id)}
              onDragEnd={() => setDragId(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDropCard(s.id)}
            >
              <div className="bna-slide-media">
                <img src={s.image_url} alt={s.alt_text || `Slide ${i + 1}`} loading="lazy" />
                <span className="bna-slide-no">{i + 1}</span>
                <span className={`bna-pill ${s.is_active ? "is-on" : ""}`}>
                  <i aria-hidden="true" />
                  {s.is_active ? "Shown" : "Hidden"}
                </span>
                {busyId === s.id && (
                  <span className="bna-slide-busy">
                    <span className="bna-spinner" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="bna-slide-body">
                {editAlt && editAlt.id === s.id ? (
                  <div className="bna-alt-edit">
                    <input
                      value={editAlt.value}
                      maxLength={150}
                      onChange={(e) => setEditAlt({ id: s.id, value: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveAlt();
                        if (e.key === "Escape") setEditAlt(null);
                      }}
                      placeholder="Describe the image"
                      aria-label="Image description"
                      autoFocus
                    />
                    <button type="button" onClick={saveAlt} aria-label="Save description">
                      <Icon name="check" size={16} />
                    </button>
                    <button type="button" onClick={() => setEditAlt(null)} aria-label="Cancel">
                      <Icon name="close" size={16} />
                    </button>
                  </div>
                ) : (
                  <button type="button" className="bna-alt" onClick={() => setEditAlt({ id: s.id, value: s.alt_text || "" })}>
                    {s.alt_text ? s.alt_text : <span>+ Add image description</span>}
                  </button>
                )}
              </div>

              <div className="bna-slide-foot">
                <label className="bna-switch" title={s.is_active ? "Hide this slide" : "Show this slide"}>
                  <input type="checkbox" checked={s.is_active} disabled={busyId === s.id} onChange={() => toggle(s)} />
                  <span aria-hidden="true" />
                </label>
                <div className="bna-tools">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left" title="Move left">
                    <Icon name="left" size={16} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === slides.length - 1} aria-label="Move right" title="Move right">
                    <Icon name="right" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceId(s.id);
                      if (replaceRef.current) replaceRef.current.click();
                    }}
                    aria-label="Replace image"
                    title="Replace image"
                  >
                    <Icon name="swap" size={16} />
                  </button>
                  <button type="button" className="is-danger" onClick={() => setDeleting(s)} aria-label="Delete slide" title="Delete">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* Notun chobi drop korar ghor */}
          {!full && (
            <button
              type="button"
              className={`bna-drop ${dragOver ? "is-over" : ""}`}
              onClick={() => fileRef.current && fileRef.current.click()}
              onDragOver={(e) => {
                if (dragId) return;
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                if (dragId) return;
                e.preventDefault();
                setDragOver(false);
                uploadFiles(e.dataTransfer.files);
              }}
              disabled={uploading}
            >
              <span>
                <Icon name="upload" size={26} />
              </span>
              <strong>{uploading ? "Uploading..." : "Drop images here or click"}</strong>
              <small>
                JPG, PNG or WEBP · up to {Math.round(limits.max_image_kb / 1024)} MB · at least {limits.min_image_width} x {limits.min_image_height} px
              </small>
            </button>
          )}
        </div>

        {slides.length === 0 && (
          <p className="bna-note">
            <Icon name="info" size={16} /> No slides yet. Until you add one, the website keeps showing its built-in images.
          </p>
        )}
      </div>

      {deleting && (
        <Modal title="Delete this slide?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <img src={deleting.image_url} alt="" />
            <p>The image will be removed from the website and the server. This cannot be undone.</p>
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
   SETTINGS (banner er lekha)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, setSaved, firstSlide, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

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
    setErrors((er) => {
      const next = { ...er };
      Object.keys(next).forEach((k) => {
        if (k === key || k.indexOf(`${key}.`) === 0) delete next[k];
      });
      return next;
    });
  };

  const setContact = (key, value) => {
    setSettings((s) => ({ ...s, contact: { ...s.contact, [key]: value } }));
    setErrors((er) => {
      const next = { ...er };
      Object.keys(next).forEach((k) => {
        if (k === key || k.indexOf(`${key}.`) === 0) delete next[k];
      });
      return next;
    });
  };

  const err = (key) => errors[key];
  const errStartsWith = (key) => Object.keys(errors).find((k) => k.indexOf(`${key}.`) === 0);

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError("");
    setErrors({});

    const payload = {
      tag_text: settings.tag_text.trim(),
      title: settings.title.trim(),
      typed_words: settings.typed_words,
      description: settings.description.trim(),
      trust_points: settings.trust_points,
      buttons: settings.buttons.map((b) => ({ label: (b.label || "").trim(), url: (b.url || "").trim(), style: b.style || "green" })),
      stats: settings.stats.map((s) => ({ value: (s.value || "").trim(), label: (s.label || "").trim() })),
      slide_interval: settings.slide_interval,
      address: settings.contact.address.trim(),
      map_link: settings.contact.map_link.trim(),
      email: settings.contact.email.trim(),
      phones: settings.contact.phones,
    };

    try {
      const res = await bannerApi.saveSettings(toFormData(payload));
      const s = normalizeSettings(res.data);
      setSettings(s);
      setSaved(s);
      notify("Banner text saved. The website shows it now.");
    } catch (er) {
      setErrors(flatErrors(er));
      setFormError(er.message);
      notify("Please fix the highlighted fields.", "error");
    }
    setSaving(false);
  };

  const reset = () => {
    setSettings(saved);
    setErrors({});
    setFormError("");
  };

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Banner text</h3>
          <p>Heading, typing words, buttons, numbers and contact cards under the banner.</p>
        </div>
      </header>

      <div className="bna-card-body bna-settings">
        {/* ---------- Live preview ---------- */}
        <Preview settings={settings} slide={firstSlide} />

        {formError && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" /> <span>{formError}</span>
          </div>
        )}

        {/* ---------- Heading ---------- */}
        <fieldset className="bna-group">
          <legend>Heading</legend>
          <div className="bna-row">
            <Field label="Small tag above the title" optional error={err("tag_text")}>
              <input value={settings.tag_text} maxLength={80} onChange={(e) => set("tag_text", e.target.value)} placeholder="Akashbari Medical Tourism" />
            </Field>
            <Field label="Title" error={err("title")}>
              <input value={settings.title} maxLength={120} onChange={(e) => set("title", e.target.value)} placeholder="Saving lives by" />
            </Field>
          </div>
          <Field
            label="Typing words"
            hint="These appear one by one after the title, like a typewriter. Press Enter to add."
            error={err("typed_words") || (errStartsWith("typed_words") && errors[errStartsWith("typed_words")])}
          >
            <ChipList items={settings.typed_words} onChange={(v) => set("typed_words", v)} max={6} maxLength={40} placeholder="e.g. CONNECTING HOSPITALS" upper />
          </Field>
          <Field label="Description" optional error={err("description")}>
            <textarea rows="3" maxLength={500} value={settings.description} onChange={(e) => set("description", e.target.value)} placeholder="One or two sentences about what you do." />
            <small className="bna-count">{settings.description.length}/500</small>
          </Field>
          <Field label="Trust points" optional hint="Small check marks under the description." error={errStartsWith("trust_points") && errors[errStartsWith("trust_points")]}>
            <ChipList items={settings.trust_points} onChange={(v) => set("trust_points", v)} max={6} maxLength={60} placeholder="e.g. Free medical opinion" />
          </Field>
        </fieldset>

        {/* ---------- Buttons ---------- */}
        <fieldset className="bna-group">
          <legend>Buttons</legend>
          <div className="bna-rows">
            {settings.buttons.map((b, i) => (
              <div key={i} className="bna-line">
                <Field label={`Button ${i + 1} text`} error={err(`buttons.${i}.label`)}>
                  <input
                    value={b.label}
                    maxLength={30}
                    onChange={(e) => set("buttons", settings.buttons.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                    placeholder="Explore Packages"
                  />
                </Field>
                <Field label="Link" error={err(`buttons.${i}.url`)}>
                  <input
                    value={b.url}
                    maxLength={255}
                    onChange={(e) => set("buttons", settings.buttons.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                    placeholder="/packages"
                  />
                </Field>
                <Field label="Style">
                  <select value={b.style} onChange={(e) => set("buttons", settings.buttons.map((x, j) => (j === i ? { ...x, style: e.target.value } : x)))}>
                    <option value="green">Green</option>
                    <option value="glass">Glass (see-through)</option>
                  </select>
                </Field>
                <button type="button" className="bna-remove" onClick={() => set("buttons", settings.buttons.filter((_, j) => j !== i))} aria-label={`Remove button ${i + 1}`}>
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}
          </div>
          {/* Button shob shomoy dekhay, limit e pouchale bondho hoy */}
          <div className="bna-add-row">
            <button
              type="button"
              className="bna-add"
              onClick={() => set("buttons", settings.buttons.concat({ label: "", url: "/", style: "green" }))}
              disabled={settings.buttons.length >= MAX_BUTTONS}
            >
              <Icon name="plus" size={16} /> Add button
            </button>
            <small className="bna-count">
              {settings.buttons.length}/{MAX_BUTTONS}
              {settings.buttons.length >= MAX_BUTTONS && " · limit reached"}
            </small>
          </div>
        </fieldset>

        {/* ---------- Stats + timing ---------- */}
        <div className="bna-two">
          <fieldset className="bna-group">
            <legend>Numbers</legend>
            <div className="bna-rows">
              {settings.stats.map((s, i) => (
                <div key={i} className="bna-line bna-line--stat">
                  <Field label="Number" error={err(`stats.${i}.value`)}>
                    <input
                      value={s.value}
                      maxLength={12}
                      onChange={(e) => set("stats", settings.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                      placeholder="40+"
                    />
                  </Field>
                  <Field label="Label" error={err(`stats.${i}.label`)}>
                    <input
                      value={s.label}
                      maxLength={40}
                      onChange={(e) => set("stats", settings.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                      placeholder="Partner hospitals"
                    />
                  </Field>
                  <button type="button" className="bna-remove" onClick={() => set("stats", settings.stats.filter((_, j) => j !== i))} aria-label={`Remove number ${i + 1}`}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              ))}
            </div>
            {settings.stats.length < 4 && (
              <button type="button" className="bna-add" onClick={() => set("stats", settings.stats.concat({ value: "", label: "" }))}>
                <Icon name="plus" size={16} /> Add number
              </button>
            )}
          </fieldset>

          <fieldset className="bna-group">
            <legend>Slide timing</legend>
            <Field label="Time on each slide" error={err("slide_interval")}>
              <div className="bna-range">
                <Icon name="clock" size={18} />
                <input
                  type="range"
                  min="3"
                  max="20"
                  step="1"
                  value={Math.round(settings.slide_interval / 1000)}
                  onChange={(e) => set("slide_interval", Number(e.target.value) * 1000)}
                  aria-label="Seconds per slide"
                />
                <strong>{Math.round(settings.slide_interval / 1000)} sec</strong>
              </div>
            </Field>
            <p className="bna-hint">5 seconds gives visitors time to read the heading.</p>
          </fieldset>
        </div>

        {/* ---------- Contact cards ---------- */}
        <fieldset className="bna-group">
          <legend>Contact cards (under the banner)</legend>
          <div className="bna-row">
            <Field label="Address" optional error={err("address")}>
              <div className="bna-icon-input">
                <Icon name="pin" size={16} />
                <input value={settings.contact.address} maxLength={255} onChange={(e) => setContact("address", e.target.value)} placeholder="House, road, area, city" />
              </div>
            </Field>
            <Field label="Google Maps link" optional error={err("map_link")}>
              <input value={settings.contact.map_link} maxLength={500} onChange={(e) => setContact("map_link", e.target.value)} placeholder="https://maps.google.com/?q=..." />
            </Field>
          </div>
          <div className="bna-row">
            <Field label="Email" optional error={err("email")}>
              <div className="bna-icon-input">
                <Icon name="mail" size={16} />
                <input type="email" value={settings.contact.email} onChange={(e) => setContact("email", e.target.value)} placeholder="info@example.com" />
              </div>
            </Field>
            <Field label="Emergency phones" optional hint="Up to 3. Press Enter to add." error={errStartsWith("phones") && errors[errStartsWith("phones")]}>
              <ChipList items={settings.contact.phones} onChange={(v) => setContact("phones", v)} max={3} maxLength={20} placeholder="+8801XXXXXXXXX" icon="phone" />
            </Field>
          </div>
        </fieldset>
      </div>

      {/* ---------- Save bar ---------- */}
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
          <button type="button" className="bna-btn bna-btn--ghost" onClick={reset} disabled={!dirty || saving}>
            Discard
          </button>
          <button type="submit" className="bna-btn" disabled={!dirty || saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save banner text
          </button>
        </div>
      </div>
    </form>
  );
};

/* ---------------------------- LIVE PREVIEW ---------------------------- */
const Preview = ({ settings, slide }) => {
  const words = settings.typed_words.length ? settings.typed_words : ["..."];
  const [i, setI] = useState(0);

  // Typing er shobdo gula ek ek kore bodlay (asol website er moto)
  useEffect(() => {
    if (words.length < 2) return undefined;
    const t = setInterval(() => setI((n) => n + 1), 2200);
    return () => clearInterval(t);
  }, [words.length]);

  return (
    <div className="bna-preview" aria-label="Banner preview">
      <div className="bna-preview-bg" style={slide ? { backgroundImage: `url(${slide.image_url})` } : undefined} />
      <div className="bna-preview-in">
        <span className="bna-preview-label">
          <Icon name="eye" size={14} /> Live preview
        </span>
        {settings.tag_text && <span className="bna-preview-tag">{settings.tag_text}</span>}
        <h4>
          {settings.title || "Title"}
          <br />
          <em key={i}>{words[i % words.length]}</em>
        </h4>
        {settings.description && <p>{settings.description}</p>}
        {settings.trust_points.length > 0 && (
          <ul>
            {settings.trust_points.map((t) => (
              <li key={t}>
                <Icon name="check" size={11} /> {t}
              </li>
            ))}
          </ul>
        )}
        {settings.buttons.length > 0 && (
          <div className="bna-preview-btns">
            {settings.buttons.map((b, n) => (
              <span key={n} className={b.style === "glass" ? "is-glass" : ""}>
                {b.label || "Button"} {b.style !== "glass" && <Icon name="arrow" size={12} />}
              </span>
            ))}
          </div>
        )}
      </div>
      {settings.stats.length > 0 && (
        <div className="bna-preview-stats">
          {settings.stats.map((s, n) => (
            <div key={n}>
              <strong>{s.value || "0"}</strong>
              <small>{s.label}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------------------- SMALL PARTS ---------------------------- */

/* Lekhar list: Enter dile add, x dile muche */
/* Lekhar list: Enter dile add, x dile muche, box theke beriye gele o add hoy */
const ChipList = ({ items, onChange, max, maxLength, placeholder, upper, icon }) => {
  const [value, setValue] = useState("");

  const add = () => {
    let v = value.trim();
    if (!v) return;
    if (upper) v = v.toUpperCase();
    if (items.includes(v) || items.length >= max) {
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
          {icon && <Icon name={icon} size={13} />}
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
      {value.trim() && <small className="bna-chip-pending">Press Enter to add</small>}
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

const Modal = ({ title, onClose, children }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="bna-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bna-modal" role="dialog" aria-modal="true" aria-label={title}>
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

export default BannerAdmin;