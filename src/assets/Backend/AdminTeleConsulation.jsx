import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/AdminTeleConsulation.css";
import "../Backend/Css/TeleAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   MEDICAL SERVICES > TELE CONSULTATION   (/admin/medical-services/tele-consultation)
   Rakhbe: tomar purono AdminTeleConsulation placeholder file er jaygay
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-", Consultation er "mca-" ar nijer "tca-" class

   Laravel API (/api/admin/tele-consultation ...):
   GET    /                                       page er lekha + highlights + steps + notices + limits
   PUT    /settings                               page er lekha + 2 ta chobi (multipart)
   POST/PUT/DELETE /highlights|steps|notices      ... /{list}/reorder  (step e chobi o jay)
   ===================================================== */

const BASE = "/admin/tele-consultation";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const teleApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  highlights: listApi("highlights"),
  steps: listApi("steps"),
  notices: listApi("notices"),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_highlights: 8,
  max_steps: 8,
  max_notices: 6,
  max_hero_points: 5,
  image_max_kb: 4096,
  images: {
    hero_image: { min_width: 1200, min_height: 600 },
    cta_image: { min_width: 500, min_height: 400 },
    step: { min_width: 600, min_height: 400 },
  },
};

const TEXT_KEYS = [
  "hero_eyebrow", "hero_title", "hero_highlight", "hero_text",
  "hero_btn_label", "hero_btn_link", "hero_btn2_label", "hero_btn2_link",
  "hero_card_title", "hero_card_text",
  "process_label", "process_title",
  "notice_title", "notice_text",
  "cta_label", "cta_title", "cta_text",
  "cta_btn_label", "cta_btn_link", "cta_btn2_label", "cta_btn2_link",
  "cta_note", "cta_card_title", "cta_card_text",
];

/* Chobi: boro hero chobi ar nicher CTA box er chobi */
const IMAGE_KEYS = ["hero_image", "cta_image"];

/* Button text thakle link lagbe: [lekha, link, udahoron] */
const LINK_PAIRS = [
  ["hero_btn_label", "hero_btn_link", "/contact"],
  ["hero_btn2_label", "hero_btn2_link", "#process"],
  ["cta_btn_label", "cta_btn_link", "/contact"],
  ["cta_btn2_label", "cta_btn2_link", "/contact"],
];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {
  hero_points: [],
  hero_image_url: "",
  cta_image_url: "",
});

/* Server er moto: "/contact", "#...", "https://...", "mailto:...", "tel:..." */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;

const ICON_LABELS = {
  doctor: "Doctor",
  file: "Records",
  language: "Language",
  plane: "Travel",
  video: "Video",
  clock: "Time",
  target: "Target",
  hospital: "Hospital",
  shield: "Safe",
};
const DEFAULT_ICONS = Object.keys(ICON_LABELS);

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
  /* website er icon (highlight box) */
  doctor: <><circle cx="12" cy="7" r="3.5" /><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /><path d="M12 14.5v3M10.5 16h3" /></>,
  file: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></>,
  language: <><path d="M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.5 3-3 6-6.5 8" /><path d="M13 21l4-10 4 10M14.5 18h5" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>,
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  shield: <><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  /* admin er icon */
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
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
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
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

/* "steps.1.title" er moto error -> list er error */
const listError = (errors, key) => {
  if (errors[key]) return errors[key];
  const k = Object.keys(errors).find((x) => x.indexOf(`${key}.`) === 0 && errors[x]);
  return k ? errors[k] : "";
};

const str = (v) => (v === null || v === undefined ? "" : String(v));
const strList = (v) => (Array.isArray(v) ? v.map(str).filter((x) => x.trim() !== "") : []);

const normalizeSettings = (s) => {
  const src = s || {};
  const out = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: str(src[k]) }), {});
  out.hero_points = strList(src.hero_points);
  IMAGE_KEYS.forEach((k) => {
    out[`${k}_url`] = str(src[`${k}_url`]);
  });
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

const sizeText = (kb) => (kb >= 1024 ? `${Math.round(kb / 1024)} MB` : `${kb} KB`);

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

/* =====================================================
   PAGE
   ===================================================== */
const TeleConsultationAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [highlights, setHighlights] = useState([]);
  const [steps, setSteps] = useState([]);
  const [notices, setNotices] = useState([]);
  const [icons, setIcons] = useState(DEFAULT_ICONS);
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
      const res = await teleApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setHighlights(Array.isArray(data.highlights) ? data.highlights : []);
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      setNotices(Array.isArray(data.notices) ? data.notices : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      const l = data.limits || {};
      setLimits({ ...DEFAULT_LIMITS, ...l, images: { ...DEFAULT_LIMITS.images, ...(l.images || {}) } });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Tele Consultation API is not ready on the server yet (/api/admin/tele-consultation)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Tele Consultation...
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

  const stepRule = limits.images.step || DEFAULT_LIMITS.images.step;

  return (
    <div className="bna ofa aba mca tca">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} />

      <ListCard
        title="Highlights"
        subtitle={`${highlights.length} of ${limits.max_highlights} used · the small boxes just under the top of the page. 4 look best.`}
        icon="star"
        red
        addLabel="Add highlight"
        emptyTitle="Add the first highlight"
        emptyText='Like "Top Chinese Doctors" or "Travel Optional".'
        items={highlights}
        setItems={setHighlights}
        max={limits.max_highlights}
        api={teleApi.highlights}
        nameOf={(x) => `"${x.title}"`}
        layout="cards"
        notify={notify}
        renderItem={(x) => (
          <div className="mca-item">
            <span className="ofa-icon">
              <Icon name={x.icon || "doctor"} size={18} />
            </span>
            <div>
              <strong>{x.title}</strong>
              {x.text && <p>{x.text}</p>}
            </div>
          </div>
        )}
        renderForm={(props) => <HighlightForm {...props} icons={icons} />}
      />

      <ListCard
        title="Process steps"
        subtitle={`${steps.length} of ${limits.max_steps} used · the steps under "${saved.process_title || "How the second opinion process works"}". Each step can have a photo.`}
        icon="list"
        addLabel="Add step"
        emptyTitle="Add the first step"
        emptyText='Like "Submit Your Medical Records".'
        items={steps}
        setItems={setSteps}
        max={limits.max_steps}
        api={teleApi.steps}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => (
          <div className="tca-step">
            <span className="tca-step-pic">{x.image_url ? <img src={x.image_url} alt="" /> : <Icon name="image" size={22} />}</span>
            <div className="mca-faq">
              <strong>{x.title}</strong>
              {x.text && <p>{x.text}</p>}
              {!x.image_url && <small className="tca-muted">No photo · the website shows its own picture.</small>}
            </div>
          </div>
        )}
        renderForm={(props) => <StepForm {...props} rule={stepRule} maxKb={limits.image_max_kb} />}
      />

      <ListCard
        title="Notice points"
        subtitle={`${notices.length} of ${limits.max_notices} used · the small boxes inside "${saved.notice_title || "Important medical notice"}".`}
        icon="alert"
        addLabel="Add notice"
        emptyTitle="Add the first notice point"
        emptyText='Like "Not Emergency Care".'
        items={notices}
        setItems={setNotices}
        max={limits.max_notices}
        api={teleApi.notices}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => (
          <div className="mca-faq">
            <strong>{x.title}</strong>
            {x.text && <p>{x.text}</p>}
          </div>
        )}
        renderForm={(props) => <NoticeForm {...props} />}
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
   PAGE ER LEKHA (hero + chobi, process heading, notice box, sesher CTA box + chobi)
   ===================================================== */
const NO_FILES = { hero_image: null, cta_image: null };
const NO_REMOVES = { hero_image: false, cta_image: false };

const SettingsCard = ({ settings, setSettings, saved, onSaved, limits, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [files, setFiles] = useState(NO_FILES); // notun chobi (File)
  const [removes, setRemoves] = useState(NO_REMOVES);

  const dirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(saved) || IMAGE_KEYS.some((k) => !!files[k] || removes[k]),
    [settings, saved, files, removes]
  );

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

  const clearError = (key) =>
    setErrors((er) => {
      const next = { ...er, [key]: undefined };
      Object.keys(next).forEach((k) => {
        if (k.indexOf(`${key}.`) === 0) next[k] = undefined;
      });
      return next;
    });

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    clearError(key);
  };

  const discard = () => {
    setSettings(saved);
    setFiles(NO_FILES);
    setRemoves(NO_REMOVES);
    setErrors({});
  };

  const pickImage = async (key, file) => {
    if (!file) return;
    const rule = limits.images[key] || DEFAULT_LIMITS.images[key];
    const problem = await checkImage(file, { maxKb: limits.image_max_kb, minW: rule.min_width, minH: rule.min_height });
    setErrors((er) => ({ ...er, [key]: problem || undefined }));
    if (!problem) {
      setFiles((f) => ({ ...f, [key]: file }));
      setRemoves((r) => ({ ...r, [key]: false }));
    }
  };

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    LINK_PAIRS.forEach(([labelKey, linkKey, example]) => {
      const label = settings[labelKey].trim();
      const link = settings[linkKey].trim();
      if (label && !link) out[linkKey] = `Add a link for this button, like ${example}.`;
      else if (link && !LINK_RE.test(link)) out[linkKey] = "Use a page link like /contact, or a full link starting with https://";
    });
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
    TEXT_KEYS.forEach((k) => fd.append(k, settings[k].trim()));
    fd.append("hero_points", JSON.stringify(settings.hero_points));
    IMAGE_KEYS.forEach((k) => {
      if (files[k]) fd.append(k, files[k]);
      else if (removes[k]) fd.append(`remove_${k}`, "1");
    });
    try {
      const res = await teleApi.saveSettings(fd);
      onSaved(res.data);
      setFiles(NO_FILES);
      setRemoves(NO_REMOVES);
      notify("Tele Consultation page saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(errorText(er), "error");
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

  const linkInput = (key, label, placeholder) => (
    <Field label={label} optional error={errors[key]} hint="A page like /contact, a part like #process, or https://...">
      <div className="bna-icon-input">
        <Icon name="link" size={16} />
        <input value={settings[key]} maxLength={255} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} />
      </div>
    </Field>
  );

  const imageField = (key, label, emptyText, wide) => {
    const rule = limits.images[key] || DEFAULT_LIMITS.images[key];
    return (
      <ImageField
        label={label}
        emptyText={emptyText}
        wide={wide}
        url={settings[`${key}_url`]}
        file={files[key]}
        removed={removes[key]}
        error={errors[key]}
        hint={`JPG, PNG or WEBP · at least ${rule.min_width} x ${rule.min_height} px · up to ${sizeText(limits.image_max_kb)}`}
        onPick={(f) => pickImage(key, f)}
        onUndo={() => setFiles((f) => ({ ...f, [key]: null }))}
        onRemove={(v) => setRemoves((r) => ({ ...r, [key]: v }))}
      />
    );
  };

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text & photos</h3>
          <p>The top of the page, the process heading, the medical notice and the box at the bottom.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {/* ---------- HERO ---------- */}
        <section className="aba-group">
          <h4>Top of the page</h4>
          <div className="mca-why">
            <div className="mca-why-fields">
              {input("hero_eyebrow", "Small line above the heading", { max: 80, placeholder: "Online consultation with top Chinese specialists" })}
              <div className="bna-row">
                {input("hero_title", "Heading", { max: 100, placeholder: "Not sure about your diagnosis or", optional: false })}
                {input("hero_highlight", "Coloured words (after the heading)", { max: 60, placeholder: "treatment plan?" })}
              </div>
              {input("hero_text", "Short text", { max: 400, textarea: true, rows: 3, placeholder: "Get a written review, video consultation..." })}
              <Field label="Check points" optional hint={`Small ticks under the text. Up to ${limits.max_hero_points}. Press Enter to add.`} error={listError(errors, "hero_points")}>
                <ChipList items={settings.hero_points} onChange={(v) => set("hero_points", v)} max={limits.max_hero_points} maxLength={60} placeholder="e.g. No obligation to travel" />
              </Field>
            </div>
            <div className="mca-why-images">{imageField("hero_image", "Background photo", "Without a photo, the website shows its own picture.", true)}</div>
          </div>
          <div className="bna-row">
            {input("hero_btn_label", "Button 1 text", { max: 30, placeholder: "Book Online Consultation", hint: "Green button. Empty = hidden." })}
            {linkInput("hero_btn_link", "Button 1 link", "/contact")}
          </div>
          <div className="bna-row">
            {input("hero_btn2_label", "Button 2 text", { max: 30, placeholder: "See How It Works", hint: "Outline button. Empty = hidden." })}
            {linkInput("hero_btn2_link", "Button 2 link", "#process")}
          </div>
          <div className="bna-row">
            {input("hero_card_title", "Floating card title", { max: 40, placeholder: "Video consultation", hint: "The small card on the photo. Empty = hidden." })}
            {input("hero_card_text", "Floating card text", { max: 60, placeholder: "With interpreter support" })}
          </div>
        </section>

        {/* ---------- PROCESS ---------- */}
        <section className="aba-group">
          <h4>"Process" part heading</h4>
          <p className="mca-group-hint">The steps themselves are in the "Process steps" card below.</p>
          <div className="bna-row">
            {input("process_label", "Small label", { max: 40, placeholder: "Process" })}
            {input("process_title", "Heading", { max: 120, placeholder: "How the second opinion process works" })}
          </div>
        </section>

        {/* ---------- NOTICE ---------- */}
        <section className="aba-group">
          <h4>Medical notice box</h4>
          <p className="mca-group-hint">The small notice points are in the "Notice points" card below. Leave everything empty to hide this box.</p>
          {input("notice_title", "Heading", { max: 80, placeholder: "Important medical notice" })}
          {input("notice_text", "Text", { max: 600, textarea: true, rows: 3, placeholder: "Our second opinion service is based on the medical records you provide..." })}
        </section>

        {/* ---------- CTA ---------- */}
        <section className="aba-group">
          <h4>Green box at the bottom of the page</h4>
          <p className="mca-group-hint">Leave the heading, text and both buttons empty to hide this box.</p>
          <div className="mca-why">
            <div className="mca-why-fields">
              <div className="bna-row">
                {input("cta_label", "Small label", { max: 40, placeholder: "Start remotely" })}
                {input("cta_title", "Heading", { max: 120, placeholder: "Get another expert view before your next medical decision" })}
              </div>
              {input("cta_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Choose a written review, video consultation..." })}
              {input("cta_note", "Small note under the buttons", { max: 100, placeholder: "Start remotely. No obligation to travel." })}
            </div>
            <div className="mca-why-images">{imageField("cta_image", "Photo", "Without a photo, the website shows its own picture.", true)}</div>
          </div>
          <div className="bna-row">
            {input("cta_btn_label", "Button 1 text", { max: 30, placeholder: "Book Online Consultation", hint: "White button. Empty = hidden." })}
            {linkInput("cta_btn_link", "Button 1 link", "/contact")}
          </div>
          <div className="bna-row">
            {input("cta_btn2_label", "Button 2 text", { max: 30, placeholder: "Talk to a Coordinator", hint: "Outline button. Empty = hidden." })}
            {linkInput("cta_btn2_link", "Button 2 link", "/contact")}
          </div>
          <div className="bna-row">
            {input("cta_card_title", "Floating card title", { max: 40, placeholder: "Live with specialist", hint: "The small card on the photo. Empty = hidden." })}
            {input("cta_card_text", "Floating card text", { max: 60, placeholder: "Interpreter included" })}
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

/* Ekta chobi: dekhay, bodlay, muche */
const ImageField = ({ label, emptyText, hint, wide, url, file, removed, error, onPick, onUndo, onRemove }) => {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const shown = preview || (removed ? "" : url);

  return (
    <div className={`bna-field aba-image ${wide ? "aba-image--wide" : "mca-image--small"} ${error ? "has-error" : ""}`}>
      <span className="bna-label">
        {label} <span className="bna-optional">(optional)</span>
      </span>
      <button type="button" className="aba-image-box" onClick={() => fileRef.current && fileRef.current.click()} aria-label={shown ? `Change ${label}` : `Add ${label}`}>
        {shown ? (
          <img src={shown} alt="" />
        ) : (
          <span className="aba-image-empty">
            <Icon name="image" size={wide ? 30 : 24} />
            <strong>Add a photo</strong>
            <small>{emptyText}</small>
          </span>
        )}
        <span className="aba-image-cam">
          <Icon name="upload" size={15} />
        </span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          const f = e.target.files && e.target.files[0];
          e.target.value = "";
          onPick(f);
        }}
      />
      <small className="bna-field-hint">{hint}</small>
      <div className="aba-image-actions">
        {file && (
          <button type="button" className="aba-link-btn" onClick={onUndo}>
            Undo new photo
          </button>
        )}
        {!file && url && !removed && (
          <button type="button" className="aba-link-btn" onClick={() => onRemove(true)}>
            <Icon name="trash" size={14} /> Remove photo
          </button>
        )}
        {removed && (
          <button type="button" className="aba-link-btn" onClick={() => onRemove(false)}>
            Keep the old photo
          </button>
        )}
      </div>
      {error && <em>{error}</em>}
    </div>
  );
};

/* Lekha er chip list (Enter chaple add hoy) */
const ChipList = ({ items, onChange, max, maxLength, placeholder, icon }) => {
  const [value, setValue] = useState("");

  const add = () => {
    const v = value.trim().replace(/\s+/g, " ");
    if (!v || items.length >= max) return;
    if (items.some((x) => x.toLowerCase() === v.toLowerCase())) {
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
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            onBlur={add}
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

/* Icon bachai */
const IconPicker = ({ icons, value, onChange, error }) => (
  <div className={`bna-field ${error ? "has-error" : ""}`}>
    <span className="bna-label">Icon</span>
    <div className="ofa-icons" role="radiogroup" aria-label="Icon">
      {icons.map((name) => (
        <button key={name} type="button" role="radio" aria-checked={value === name} className={value === name ? "is-active" : ""} onClick={() => onChange(name)} title={ICON_LABELS[name] || name}>
          <Icon name={name} size={20} />
          <small>{ICON_LABELS[name] || name}</small>
        </button>
      ))}
    </div>
    {error && <em>{error}</em>}
  </div>
);

/* =====================================================
   LIST CARD (highlight / step / notice) - on/off, order, edit, delete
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

/* ---------- Highlight form ---------- */
const HighlightForm = ({ item, api, onClose, onSaved, icons }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { icon: item.icon || "doctor", title: item.title, text: str(item.text), is_active: item.is_active } : { icon: "doctor", title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write a title, like "Top Chinese Doctors".';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("icon", v.icon);
      fd.append("title", v.title.trim());
      fd.append("text", v.text.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a highlight" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add highlight">
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={40} onChange={(e) => f.set("title", e.target.value)} placeholder="Top Chinese Doctors" autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={160} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder="Specialists are matched based on your condition." />
        <small className="bna-count">{f.form.text.length}/160</small>
      </Field>
      <IconPicker icons={icons} value={f.form.icon} onChange={(v) => f.set("icon", v)} error={f.errors.icon} />
    </FormShell>
  );
};

/* ---------- Process step form (chobi shoho) ---------- */
const StepForm = ({ item, api, onClose, onSaved, rule, maxKb }) => {
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [imgError, setImgError] = useState("");

  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { title: item.title, text: str(item.text), is_active: item.is_active } : { title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write a title, like "Submit Your Medical Records".';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("title", v.title.trim());
      fd.append("text", v.text.trim());
      if (file) fd.append("image", file);
      else if (removed) fd.append("remove_image", "1");
      return fd;
    },
  });

  const pick = async (picked) => {
    if (!picked) return;
    const problem = await checkImage(picked, { maxKb, minW: rule.min_width, minH: rule.min_height });
    setImgError(problem);
    if (!problem) {
      setFile(picked);
      setRemoved(false);
    }
  };

  return (
    <FormShell title={f.isNew ? "Add a step" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add step">
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={80} onChange={(e) => f.set("title", e.target.value)} placeholder="Submit Your Medical Records" autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={300} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder="Upload diagnosis reports, imaging, pathology, lab results..." />
        <small className="bna-count">{f.form.text.length}/300</small>
      </Field>
      <ImageField
        label="Photo"
        emptyText="Without a photo, the website shows its own picture."
        wide
        url={item ? str(item.image_url) : ""}
        file={file}
        removed={removed}
        error={imgError || f.errors.image}
        hint={`JPG, PNG or WEBP · at least ${rule.min_width} x ${rule.min_height} px · up to ${sizeText(maxKb)}`}
        onPick={pick}
        onUndo={() => setFile(null)}
        onRemove={(v) => setRemoved(v)}
      />
    </FormShell>
  );
};

/* ---------- Notice form ---------- */
const NoticeForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { title: item.title, text: str(item.text), is_active: item.is_active } : { title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write a title, like "Not Emergency Care".';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("title", v.title.trim());
      fd.append("text", v.text.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a notice point" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add notice">
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={60} onChange={(e) => f.set("title", e.target.value)} placeholder="Not Emergency Care" autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={200} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder="For urgent symptoms or emergencies, contact local emergency services immediately." />
        <small className="bna-count">{f.form.text.length}/200</small>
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


export default TeleConsultationAdmin;