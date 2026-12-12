import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > COMPANY > ABOUT US
   Rakhbe: src/assets/Backend/CompanyAbout.jsx (purono "Comming Soon" file er jaygay)
   Design: Banner er "bna-", Offer er "ofa-" ar nijer "aba-" class

   Laravel API (/api/admin/about ...):
   GET    /                        lekha + chobi + stats + points + reasons + limits
   PUT    /settings                lekha + hero/story chobi (POST + _method=PUT)
   POST/PUT/DELETE /stats ... ,    /stats/reorder
   POST/PUT/DELETE /points ... ,   /points/reorder
   POST/PUT/DELETE /reasons ... ,  /reasons/reorder
   ===================================================== */

const listApi = (name) => ({
  add: (fd) => apiRequest(`/admin/about/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`/admin/about/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`/admin/about/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`/admin/about/${name}/reorder`, { method: "POST", body: fd }),
});

const aboutApi = {
  get: () => apiRequest("/admin/about"),
  saveSettings: (fd) => apiRequest("/admin/about/settings", { method: "PUT", body: fd }),
  stats: listApi("stats"),
  points: listApi("points"),
  reasons: listApi("reasons"),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_stats: 6,
  max_points: 8,
  max_reasons: 8,
  max_stat_value: 99999999,
  max_image_kb: 3072,
  min_image_size: 400,
};

const SETTING_KEYS = [
  "hero_badge", "hero_title", "hero_highlight", "hero_title_end", "hero_text",
  "hero_btn1_label", "hero_btn1_link", "hero_btn2_label", "hero_btn2_link",
  "float_title", "float_text",
  "story_label", "story_title", "story_text",
  "why_label", "why_title", "why_text",
  "cta_title", "cta_text", "cta_btn1_label", "cta_btn1_link", "cta_btn2_label", "cta_btn2_link",
];

const EMPTY_SETTINGS = SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {});

/* Button er 4 jora: label + link */
const BUTTONS = ["hero_btn1", "hero_btn2", "cta_btn1", "cta_btn2"];

/* Server er moto: "/contact", "https://...", "mailto:...", "tel:..." */
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;

const IMAGE_KEYS = {
  hero: { field: "hero_image", remove: "remove_hero_image", url: "hero_image_url" },
  story: { field: "story_image", remove: "remove_story_image", url: "story_image_url" },
};

const NO_IMAGE_CHANGE = { file: null, remove: false };

const ICON_LABELS = {
  shield: "Shield",
  wallet: "Wallet",
  route: "Route",
  heart: "Heart",
  globe: "Globe",
  clock: "Clock",
  users: "People",
  star: "Star",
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
  /* website er About.jsx er icon (reason card) */
  shield: <><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1" fill="currentColor" /></>,
  route: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,

  /* kaj er icon */
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" /></>,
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
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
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

const normalizeSettings = (s) => {
  const src = s || {};
  return SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: src[k] === null || src[k] === undefined ? "" : String(src[k]) }), {});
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
  if (!/^image\/(jpe?g|pjpeg|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP photo.";
  if (file.size > limits.max_image_kb * 1024) return `The photo must be ${Math.round(limits.max_image_kb / 1024)} MB or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < limits.min_image_size || height < limits.min_image_size) {
    return `This photo is ${width} x ${height} px. Use at least ${limits.min_image_size} x ${limits.min_image_size} px.`;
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

/* "5000" -> "5,000" */
const formatNumber = (v) => {
  const n = Number(String(v).replace(/[,\s]/g, ""));
  return Number.isFinite(n) ? n.toLocaleString("en-US") : String(v);
};

/* Story lekha -> paragraph (faka line diye bhaga) */
const toParagraphs = (text) =>
  String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/* =====================================================
   PAGE
   ===================================================== */
const CompanyAbout = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [imageUrls, setImageUrls] = useState({ hero: "", story: "" });
  const [stats, setStats] = useState([]);
  const [points, setPoints] = useState([]);
  const [reasons, setReasons] = useState([]);
  const [icons, setIcons] = useState(Object.keys(ICON_LABELS));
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
    setImageUrls({ hero: (data && data.hero_image_url) || "", story: (data && data.story_image_url) || "" });
  };

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await aboutApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setStats(Array.isArray(data.stats) ? data.stats : []);
      setPoints(Array.isArray(data.points) ? data.points : []);
      setReasons(Array.isArray(data.reasons) ? data.reasons : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The About API is not ready on the server yet (/api/admin/about)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading About page...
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
    <div className="bna ofa aba">
      <SettingsCard
        settings={settings}
        setSettings={setSettings}
        saved={saved}
        imageUrls={imageUrls}
        onSaved={applySettings}
        limits={limits}
        notify={notify}
      />

      <ListCard
        title="Numbers"
        subtitle={`${stats.length} of ${limits.max_stats} used · the counting numbers under the top of the page.`}
        icon="chart"
        addLabel="Add number"
        emptyTitle="Add the first number"
        emptyText='Like "5000+ Patients Assisted". This part is hidden on the website until a number is shown.'
        items={stats}
        setItems={setStats}
        max={limits.max_stats}
        api={aboutApi.stats}
        nameOf={(x) => `"${x.label}"`}
        layout="stats"
        notify={notify}
        renderItem={(x) => (
          <div className="aba-stat">
            <strong>
              {formatNumber(x.value)}
              <span>{x.suffix}</span>
            </strong>
            <small>{x.label}</small>
          </div>
        )}
        renderForm={(props) => <StatForm {...props} limits={limits} />}
      />

      <ListCard
        title="Our Story points"
        subtitle={`${points.length} of ${limits.max_points} used · the lines with a tick under the story text.`}
        icon="list"
        red
        addLabel="Add point"
        emptyTitle="Add the first point"
        emptyText="The tick list is hidden on the website until a point is shown."
        items={points}
        setItems={setPoints}
        max={limits.max_points}
        api={aboutApi.points}
        nameOf={() => "This point"}
        layout="list"
        notify={notify}
        renderItem={(x) => (
          <div className="aba-point">
            <span className="aba-tick">
              <Icon name="check" size={12} />
            </span>
            <span>{x.text}</span>
          </div>
        )}
        renderForm={(props) => <PointForm {...props} />}
      />

      <ListCard
        title="Why Choose Us cards"
        subtitle={`${reasons.length} of ${limits.max_reasons} used · the cards with an icon in the "Why Choose Us" part.`}
        icon="heart"
        addLabel="Add card"
        emptyTitle="Add the first card"
        emptyText='This part is hidden on the website until a card is shown.'
        items={reasons}
        setItems={setReasons}
        max={limits.max_reasons}
        api={aboutApi.reasons}
        nameOf={(x) => `"${x.title}"`}
        layout="cards"
        notify={notify}
        renderItem={(x) => (
          <div className="aba-reason">
            <span className="aba-reason-icon">
              <Icon name={x.icon} size={22} />
            </span>
            <strong>{x.title}</strong>
            <p>{x.text}</p>
          </div>
        )}
        renderForm={(props) => <ReasonForm {...props} icons={icons} />}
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
   PAGE ER LEKHA + 2 TA CHOBI
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, imageUrls, onSaved, limits, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState({ hero: NO_IMAGE_CHANGE, story: NO_IMAGE_CHANGE });

  const textDirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(saved), [settings, saved]);
  const imageDirty = ["hero", "story"].some((k) => images[k].file || images[k].remove);
  const dirty = textDirty || imageDirty;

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

  const setImage = (key, value) => {
    setImages((m) => ({ ...m, [key]: value }));
    setErrors((er) => ({ ...er, [IMAGE_KEYS[key].field]: undefined }));
  };

  const discard = () => {
    setSettings(saved);
    setImages({ hero: NO_IMAGE_CHANGE, story: NO_IMAGE_CHANGE });
    setErrors({});
  };

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    BUTTONS.forEach((b) => {
      const label = settings[`${b}_label`].trim();
      const link = settings[`${b}_link`].trim();
      if (label && !link) out[`${b}_link`] = "Add a link for this button, like /contact.";
      else if (link && !LINK_RE.test(link)) out[`${b}_link`] = "Use a page link like /contact, or a full link starting with https://";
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
    SETTING_KEYS.forEach((k) => fd.append(k, settings[k].trim()));
    ["hero", "story"].forEach((k) => {
      if (images[k].file) fd.append(IMAGE_KEYS[k].field, images[k].file);
      else if (images[k].remove) fd.append(IMAGE_KEYS[k].remove, "1");
    });
    try {
      const res = await aboutApi.saveSettings(fd);
      onSaved(res.data);
      setImages({ hero: NO_IMAGE_CHANGE, story: NO_IMAGE_CHANGE });
      notify("About page saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(er.message, "error");
    }
    setSaving(false);
  };

  /* Choto input helper */
  const input = (key, label, opts) => {
    const o = opts || {};
    return (
      <Field label={label} optional={o.optional !== false} hint={o.hint} error={errors[key]}>
        {o.textarea ? (
          <textarea rows={o.rows || 3} value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
        ) : (
          <input value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
        )}
        {o.count && (
          <small className="aba-count">
            {settings[key].length} / {o.max}
          </small>
        )}
      </Field>
    );
  };

  /* Button er label + link ek line e */
  const button = (b, title, placeholders) => (
    <div className="aba-button-row">
      <span className="aba-button-title">{title}</span>
      {input(`${b}_label`, "Button text", { max: 30, placeholder: placeholders[0], hint: "Leave empty to hide this button." })}
      <Field label="Link" optional error={errors[`${b}_link`]} hint="A page like /contact, or https://...">
        <div className="bna-icon-input">
          <Icon name="link" size={16} />
          <input value={settings[`${b}_link`]} maxLength={255} onChange={(e) => set(`${b}_link`, e.target.value)} placeholder={placeholders[1]} />
        </div>
      </Field>
    </div>
  );

  const paragraphs = toParagraphs(settings.story_text);

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text and photos</h3>
          <p>Headings, text, buttons and the 2 big photos of the About Us page.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {/* ---------- Hero ---------- */}
        <section className="aba-group">
          <h4>Top of the page</h4>

          <div className="aba-hero-preview" aria-label="Top of page preview">
            <div>
              {settings.hero_badge.trim() && <span className="aba-chip">{settings.hero_badge}</span>}
              <strong>
                {settings.hero_title || "Heading"} {settings.hero_highlight.trim() && <em>{settings.hero_highlight}</em>} {settings.hero_title_end}
              </strong>
              <div className="aba-preview-btns">
                {settings.hero_btn1_label.trim() && <span className="is-main">{settings.hero_btn1_label}</span>}
                {settings.hero_btn2_label.trim() && <span>{settings.hero_btn2_label}</span>}
              </div>
            </div>
          </div>

          <div className="aba-media-row">
            <ImageField
              label="Photo on the right"
              hint="Wide photo works best"
              url={imageUrls.hero}
              value={images.hero}
              onChange={(v) => setImage("hero", v)}
              error={errors.hero_image}
              limits={limits}
              wide
            />
            <div className="aba-fields">
              {input("hero_badge", "Small label", { max: 40, placeholder: "About Us" })}
              {input("hero_title", "Heading", { max: 120, placeholder: "Your trusted partner in every step of the", optional: false })}
              <div className="bna-row">
                {input("hero_highlight", "Coloured words", { max: 60, placeholder: "medical journey" })}
                {input("hero_title_end", "Last words", { max: 60, placeholder: "" })}
              </div>
            </div>
          </div>

          {input("hero_text", "Short text", { max: 400, textarea: true, placeholder: "Akashbari Medical bridges the gap..." })}
          {button("hero_btn1", "Main button", ["Contact Us", "/contact"])}
          {button("hero_btn2", "Second button", ["Our Services", "/services"])}
          <div className="bna-row">
            {input("float_title", "Small card on the photo: title", { max: 40, placeholder: "Trusted Care", hint: "Leave both empty to hide the card." })}
            {input("float_text", "Small card: text", { max: 60, placeholder: "Guided at every step" })}
          </div>
        </section>

        {/* ---------- Story ---------- */}
        <section className="aba-group">
          <h4>Our Story</h4>
          <div className="aba-media-row">
            <ImageField
              label="Photo on the left"
              hint="Tall or square photo works best"
              url={imageUrls.story}
              value={images.story}
              onChange={(v) => setImage("story", v)}
              error={errors.story_image}
              limits={limits}
            />
            <div className="aba-fields">
              <div className="bna-row">
                {input("story_label", "Small label", { max: 40, placeholder: "Our Story" })}
                {input("story_title", "Heading", { max: 100, placeholder: "Care without borders, built on trust" })}
              </div>
              {input("story_text", "Story text", {
                max: 2000,
                textarea: true,
                rows: 8,
                count: true,
                placeholder: "We started with a simple belief...",
                hint: "Leave an empty line between paragraphs.",
              })}
              <small className="aba-para-count">
                {paragraphs.length} {paragraphs.length === 1 ? "paragraph" : "paragraphs"} on the website
              </small>
            </div>
          </div>
        </section>

        {/* ---------- Why us ---------- */}
        <section className="aba-group">
          <h4>Why Choose Us</h4>
          <div className="bna-row">
            {input("why_label", "Small label", { max: 40, placeholder: "Why Choose Us" })}
            {input("why_title", "Heading", { max: 100, placeholder: "What makes us different" })}
          </div>
          {input("why_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "We combine medical expertise with personal care..." })}
        </section>

        {/* ---------- CTA ---------- */}
        <section className="aba-group">
          <h4>Green box at the bottom</h4>
          {input("cta_title", "Heading", { max: 120, placeholder: "Ready to take the next step in your treatment?", hint: "Leave the heading and both buttons empty to hide the box." })}
          {input("cta_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Talk to our team today..." })}
          {button("cta_btn1", "White button", ["Book Appointment", "/services/doctor-appointment"])}
          {button("cta_btn2", "Outline button", ["Contact Us", "/contact"])}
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

/* Chobi upload: preview, bodlano, muche fela, undo */
const ImageField = ({ label, hint, url, value, onChange, error, limits, wide }) => {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!value.file) {
      setPreview("");
      return undefined;
    }
    const u = URL.createObjectURL(value.file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [value.file]);

  const pick = async (f) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!f) return;
    const p = await checkImage(f, limits);
    setProblem(p);
    if (!p) onChange({ file: f, remove: false });
  };

  const shown = value.file ? preview : value.remove ? "" : url;
  const msg = problem || error;

  return (
    <div className={`bna-field aba-image ${wide ? "aba-image--wide" : ""} ${msg ? "has-error" : ""}`}>
      <span className="bna-label">
        {label} <span className="bna-optional">(optional)</span>
      </span>
      <button
        type="button"
        className="aba-image-box"
        onClick={() => fileRef.current && fileRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files && e.dataTransfer.files[0]);
        }}
        aria-label={shown ? `Change ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
      >
        {shown ? (
          <img src={shown} alt="" />
        ) : (
          <span className="aba-image-empty">
            <Icon name="image" size={30} />
            <small>{value.remove ? "Will be removed. The website shows its own photo." : "No photo yet. The website shows its own photo."}</small>
          </span>
        )}
        <span className="aba-image-cam">
          <Icon name="upload" size={15} />
        </span>
      </button>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files && e.target.files[0])} />
      <small className="bna-field-hint">
        {hint} · JPG, PNG or WEBP · at least {limits.min_image_size} px · up to {Math.round(limits.max_image_kb / 1024)} MB
      </small>
      <div className="aba-image-actions">
        {value.file && (
          <button type="button" className="aba-link-btn" onClick={() => onChange(NO_IMAGE_CHANGE)}>
            Undo new photo
          </button>
        )}
        {!value.file && url && !value.remove && (
          <button type="button" className="aba-link-btn is-danger" onClick={() => onChange({ file: null, remove: true })}>
            <Icon name="trash" size={14} /> Remove photo
          </button>
        )}
        {value.remove && (
          <button type="button" className="aba-link-btn" onClick={() => onChange(NO_IMAGE_CHANGE)}>
            Undo remove
          </button>
        )}
      </div>
      {msg && <em>{msg}</em>}
    </div>
  );
};

/* =====================================================
   LIST CARD (numbers, story points, why-us cards eki rokom)
   on/off, order, edit, delete
   ===================================================== */
const ListCard = ({ title, subtitle, icon, red, addLabel, emptyTitle, emptyText, items, setItems, max, api, nameOf, layout, notify, renderItem, renderForm }) => {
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
      notify(err.message, "error");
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
      notify(err.message, "error");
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
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await api.remove(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify(`${nameOf(item)} deleted.`);
    } catch (err) {
      notify(err.message, "error");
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
          {items.map((x, i) => (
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
                  <button type="button" className="is-danger" onClick={() => setDeleting(x)} aria-label="Delete" title="Delete">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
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

/* Shob list form er common: save, error, modal */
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

/* ---------- Number form ---------- */
const StatForm = ({ item, api, onClose, onSaved, limits }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item
      ? { value: String(item.value), suffix: item.suffix || "", label: item.label, is_active: item.is_active }
      : { value: "", suffix: "+", label: "", is_active: true },
    check: (v) => {
      const out = {};
      const n = v.value.replace(/[,\s]/g, "");
      if (!n) out.value = "Write the number, like 5000.";
      else if (!/^\d+$/.test(n)) out.value = "Write a whole number only, like 5000.";
      else if (Number(n) > limits.max_stat_value) out.value = "The number is too big.";
      if (!v.label.trim()) out.label = 'Write what the number means, like "Patients Assisted".';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("value", v.value.replace(/[,\s]/g, ""));
      fd.append("suffix", v.suffix.trim());
      fd.append("label", v.label.trim());
      return fd;
    },
  });

  const n = f.form.value.replace(/[,\s]/g, "");

  return (
    <FormShell title={f.isNew ? "Add a number" : `Edit "${item.label}"`} f={f} onClose={onClose} submitLabel="Add number">
      <div className="aba-stat-preview" aria-label="Preview">
        <strong>
          {/^\d+$/.test(n) ? formatNumber(n) : "0"}
          <span>{f.form.suffix}</span>
        </strong>
        <small>{f.form.label || "Label"}</small>
      </div>
      <div className="aba-stat-fields">
        <Field label="Number" error={f.errors.value}>
          <input inputMode="numeric" value={f.form.value} maxLength={12} onChange={(e) => f.set("value", e.target.value)} placeholder="5000" autoFocus />
        </Field>
        <Field label="Sign after it" optional error={f.errors.suffix} hint="Like + or %">
          <input value={f.form.suffix} maxLength={5} onChange={(e) => f.set("suffix", e.target.value)} placeholder="+" />
        </Field>
      </div>
      <Field label="Label" error={f.errors.label}>
        <input value={f.form.label} maxLength={40} onChange={(e) => f.set("label", e.target.value)} placeholder="Patients Assisted" />
      </Field>
    </FormShell>
  );
};

/* ---------- Story point form ---------- */
const PointForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { text: item.text, is_active: item.is_active } : { text: "", is_active: true },
    check: (v) => (v.text.trim() ? {} : { text: 'Write the line, like "Transparent and affordable treatment plans".' }),
    toForm: (v) => {
      const fd = new FormData();
      fd.append("text", v.text.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a story point" : "Edit story point"} f={f} onClose={onClose} submitLabel="Add point">
      <Field label="Line" error={f.errors.text}>
        <input value={f.form.text} maxLength={120} onChange={(e) => f.set("text", e.target.value)} placeholder="Transparent and affordable treatment plans" autoFocus />
        <small className="aba-count">{f.form.text.length} / 120</small>
      </Field>
    </FormShell>
  );
};

/* ---------- Why-us card form ---------- */
const ReasonForm = ({ item, api, onClose, onSaved, icons }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { icon: item.icon, title: item.title, text: item.text, is_active: item.is_active } : { icon: "shield", title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write the title, like "Trusted Hospitals".';
      if (!v.text.trim()) out.text = "Write one or two short lines about it.";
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
    <FormShell title={f.isNew ? "Add a card" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add card">
      <div className={`bna-field ${f.errors.icon ? "has-error" : ""}`}>
        <span className="bna-label">Icon</span>
        <div className="ofa-icons" role="radiogroup" aria-label="Icon">
          {icons.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={f.form.icon === name}
              className={f.form.icon === name ? "is-active" : ""}
              onClick={() => f.set("icon", name)}
              title={ICON_LABELS[name] || name}
            >
              <Icon name={name} size={22} />
              <small>{ICON_LABELS[name] || name}</small>
            </button>
          ))}
        </div>
        {f.errors.icon && <em>{f.errors.icon}</em>}
      </div>
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={60} onChange={(e) => f.set("title", e.target.value)} placeholder="Trusted Hospitals" autoFocus />
      </Field>
      <Field label="Short text" error={f.errors.text}>
        <textarea rows={3} value={f.form.text} maxLength={220} onChange={(e) => f.set("text", e.target.value)} placeholder="We work with carefully selected hospitals..." />
        <small className="aba-count">{f.form.text.length} / 220</small>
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

export default CompanyAbout;
