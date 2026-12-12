import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/SisterAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > COMPANY > SISTER CONCERNS
   Rakhbe: src/assets/Backend/AdminSister.jsx (purono "Admin Sister" file er jaygay)
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-" ar nijer "asc-" class

   Laravel API (/api/admin/sister-concerns ...):
   GET    /                               lekha + company + number + journey + value + icons + limits
   PUT    /settings                       page er lekha
   POST/PUT/DELETE /companies ...         (logo, image: multipart), /companies/reorder
   POST/PUT/DELETE /stats ...             /stats/reorder
   POST/PUT/DELETE /journey ...           /journey/reorder
   POST/PUT/DELETE /values ...            /values/reorder
   ===================================================== */

const BASE = "/admin/sister-concerns";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const sisterApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  companies: listApi("companies"),
  stats: listApi("stats"),
  journey: listApi("journey"),
  values: listApi("values"),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_concerns: 20,
  max_services: 6,
  max_stats: 6,
  max_journey: 6,
  max_values: 8,
  max_stat_value: 99999999,
  logo_max_kb: 1024,
  logo_min_size: 64,
  image_max_kb: 3072,
  image_min_width: 600,
  image_min_height: 350,
};

const SETTING_KEYS = [
  "hero_badge", "hero_title", "hero_highlight", "hero_title_end", "hero_text",
  "hero_btn1_label", "hero_btn1_link", "hero_btn2_label", "hero_btn2_link",
  "companies_label", "companies_title", "companies_text",
  "journey_label", "journey_title", "journey_text",
  "values_label", "values_title", "values_text",
];

const EMPTY_SETTINGS = SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {});

const BUTTONS = ["hero_btn1", "hero_btn2"];

/* Server er moto: "/contact", "#sc-companies", "https://...", "mailto:...", "tel:..." */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;
const EXTERNAL_RE = /^https?:\/\/[^\s/$.?#]\S*$/i;
const INTERNAL_RE = /^\/(?!\/)\S*$/;
const DOMAIN_RE = /^[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i;
const COLOR_RE = /^#[0-9a-f]{6}$/i;

const NO_IMAGE_CHANGE = { file: null, remove: false };

const ROLE_SUGGESTIONS = ["Group Head", "Independent Company", "Sister Concern"];

const ICON_LABELS = {
  heart: "Heart",
  doc: "Document",
  plane: "Plane",
  leaf: "Leaf",
  shield: "Shield",
  users: "People",
  award: "Award",
  link: "Link",
  phone: "Phone",
  clock: "Clock",
  globe: "Globe",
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
  /* website er SisterConcern.jsx er icon */
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  leaf: <><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" /><path d="M5 19l7-7" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  award: <><circle cx="12" cy="9" r="5.5" /><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,

  /* kaj er icon */
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
  building: <><path d="M4 21V5l8-2v18M12 7l8 2v12M2 21h20" /><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2" /></>,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  route: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5" /></>,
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
  crown: <path d="M4 18h16M5 18L3.5 8l5 4L12 6l3.5 6 5-4L19 18" />,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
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
      const key = k.indexOf("services.") === 0 ? "services" : k;
      if (!out[key]) out[key] = err.data.errors[k][0];
    });
  }
  return out;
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
  if (!/^image\/(jpe?g|pjpeg|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP image.";
  if (file.size > rules.maxKb * 1024) {
    return rules.maxKb >= 1024 ? `The image must be ${Math.round(rules.maxKb / 1024)} MB or smaller.` : `The image must be ${rules.maxKb} KB or smaller.`;
  }
  const { width, height } = await readImageSize(file);
  if (width < rules.minW || height < rules.minH) {
    return `This image is ${width} x ${height} px. Use at least ${rules.minW} x ${rules.minH} px.`;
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

/* "5000" -> "5,000" */
const formatNumber = (v) => {
  const n = Number(String(v).replace(/[,\s]/g, ""));
  return Number.isFinite(n) ? n.toLocaleString("en-US") : String(v);
};

/* "Akashbari Holidays" -> "AH" */
const initials = (name) => {
  const words = String(name || "").trim().split(/[\s\-&]+/).filter(Boolean);
  const out = words.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
  return out || "CO";
};

/* "https://www.example.com/abc" -> "example.com" */
const domainFrom = (url) => {
  const m = /^https?:\/\/([^/?#\s]+)/i.exec(String(url || "").trim());
  return m ? m[1].toLowerCase().replace(/^www\./, "") : "";
};

/* Service lekha -> list (faka/duplicate bad) */
const toServices = (text) => {
  const seen = {};
  const out = [];
  String(text || "")
    .split(/\r?\n/)
    .forEach((s) => {
      const v = s.trim();
      const k = v.toLowerCase();
      if (v && !seen[k]) {
        seen[k] = true;
        out.push(v);
      }
    });
  return out;
};

/* Logo thakle chobi, na thakle initials (website er moto) */
const CompanyLogo = ({ name, short, color, src, size = "md" }) => (
  <span className={`asc-logo asc-logo--${size}`} style={{ "--c": color || "#00924c" }}>
    {src ? <img src={src} alt="" /> : short || initials(name)}
  </span>
);

/* =====================================================
   PAGE
   ===================================================== */
const AdminSister = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [companies, setCompanies] = useState([]);
  const [stats, setStats] = useState([]);
  const [journey, setJourney] = useState([]);
  const [values, setValues] = useState([]);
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
  };

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await sisterApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setCompanies(Array.isArray(data.concerns) ? data.concerns : []);
      setStats(Array.isArray(data.stats) ? data.stats : []);
      setJourney(Array.isArray(data.journey) ? data.journey : []);
      setValues(Array.isArray(data.values) ? data.values : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Sister Concern API is not ready on the server yet (/api/admin/sister-concerns)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  /* Company bodlale "auto" number abar server theke ane (company er shonkha bodlay) */
  const refreshStats = async () => {
    if (!stats.some((s) => s.auto_count)) return;
    try {
      const res = await sisterApi.get();
      if (res && res.data && Array.isArray(res.data.stats)) setStats(res.data.stats);
    } catch (err) {
      /* chup thaki: pore reload korle thik hobe */
    }
  };

  /* Ekjon Group Head hole bakider list e o bad dite hobe */
  const setCompaniesSynced = (updater) => {
    setCompanies((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      const before = prev.find((c) => c.is_group_head);
      const heads = next.filter((c) => c.is_group_head);
      if (heads.length > 1) {
        const keep = heads.find((c) => !before || c.id !== before.id) || heads[0];
        return next.map((c) => (c.is_group_head && c.id !== keep.id ? { ...c, is_group_head: false } : c));
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Sister Concerns...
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

  const shownCompanies = companies.filter((c) => c.is_active).length;

  return (
    <div className="bna ofa aba asc">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} notify={notify} />

      <ListCard
        title="Companies"
        subtitle={`${companies.length} of ${limits.max_concerns} used · ${shownCompanies} shown on the website. The Group Head sits in the middle of the circle.`}
        icon="building"
        red
        addLabel="Add company"
        emptyTitle="Add the first company"
        emptyText="The circle, logo strip and company list are hidden on the website until a company is shown."
        items={companies}
        setItems={setCompaniesSynced}
        max={limits.max_concerns}
        api={sisterApi.companies}
        nameOf={(x) => `"${x.name}"`}
        layout="companies"
        notify={notify}
        onChanged={refreshStats}
        renderItem={(x) => (
          <div className="asc-company">
            <CompanyLogo name={x.name} short={x.short} color={x.color} src={x.logo_url} />
            <div className="asc-company-text">
              <strong>{x.name}</strong>
              <small>
                {x.category}
                {x.subtitle ? ` · ${x.subtitle}` : ""}
              </small>
              <span className={`asc-site ${x.url ? "" : "is-none"}`}>
                <Icon name={x.url ? (x.is_internal ? "link" : "external") : "clock"} size={13} />
                {x.url ? (x.is_internal ? `This website: ${x.url}` : x.domain || x.url) : "No website yet"}
              </span>
              {x.is_group_head && (
                <span className="asc-head">
                  <Icon name="crown" size={13} /> Group Head (middle of the circle)
                </span>
              )}
            </div>
          </div>
        )}
        renderForm={(props) => <CompanyForm {...props} limits={limits} />}
      />

      <ListCard
        title="Numbers"
        subtitle={`${stats.length} of ${limits.max_stats} used · the counting numbers under the top of the page.`}
        icon="chart"
        addLabel="Add number"
        emptyTitle="Add the first number"
        emptyText='Like "50K+ Happy customers". This part is hidden on the website until a number is shown.'
        items={stats}
        setItems={setStats}
        max={limits.max_stats}
        api={sisterApi.stats}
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
            {x.auto_count && <em className="asc-auto">Counts companies by itself</em>}
          </div>
        )}
        renderForm={(props) => <StatForm {...props} limits={limits} companyCount={shownCompanies} />}
      />

      <ListCard
        title="How we work together"
        subtitle={`${journey.length} of ${limits.max_journey} used · the steps in the dark green part.`}
        icon="route"
        red
        addLabel="Add step"
        emptyTitle="Add the first step"
        emptyText="This part is hidden on the website until a step is shown."
        items={journey}
        setItems={setJourney}
        max={limits.max_journey}
        api={sisterApi.journey}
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
            {x.by_text && <small className="asc-by">{x.by_text}</small>}
          </div>
        )}
        renderForm={(props) => <JourneyForm {...props} icons={icons} />}
      />

      <ListCard
        title="Our Values"
        subtitle={`${values.length} of ${limits.max_values} used · the small cards at the bottom of the page.`}
        icon="heart"
        addLabel="Add value"
        emptyTitle="Add the first value"
        emptyText="This part is hidden on the website until a value is shown."
        items={values}
        setItems={setValues}
        max={limits.max_values}
        api={sisterApi.values}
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
        renderForm={(props) => <ValueForm {...props} icons={icons} />}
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
   PAGE ER LEKHA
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
    BUTTONS.forEach((b) => {
      const label = settings[`${b}_label`].trim();
      const link = settings[`${b}_link`].trim();
      if (label && !link) out[`${b}_link`] = "Add a link for this button, like /contact.";
      else if (link && !LINK_RE.test(link)) out[`${b}_link`] = "Use a page link like /contact, a part of this page like #sc-companies, or a full link starting with https://";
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
    try {
      const res = await sisterApi.saveSettings(fd);
      onSaved(res.data);
      notify("Sister Concern page saved.");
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

  const button = (b, title, placeholders) => (
    <div className="aba-button-row">
      <span className="aba-button-title">{title}</span>
      {input(`${b}_label`, "Button text", { max: 30, placeholder: placeholders[0], hint: "Leave empty to hide this button." })}
      <Field label="Link" optional error={errors[`${b}_link`]} hint="A page like /contact, #sc-companies, or https://...">
        <div className="bna-icon-input">
          <Icon name="link" size={16} />
          <input value={settings[`${b}_link`]} maxLength={255} onChange={(e) => set(`${b}_link`, e.target.value)} placeholder={placeholders[1]} />
        </div>
      </Field>
    </div>
  );

  const heading = (prefix, title, hint, placeholders) => (
    <section className="aba-group">
      <h4>{title}</h4>
      {hint && <p className="asc-group-hint">{hint}</p>}
      <div className="bna-row">
        {input(`${prefix}_label`, "Small label", { max: 40, placeholder: placeholders[0] })}
        {input(`${prefix}_title`, "Heading", { max: 100, placeholder: placeholders[1] })}
      </div>
      {input(`${prefix}_text`, "Short text", { max: prefix === "values" ? 400 : 300, textarea: true, rows: 2, placeholder: placeholders[2] })}
    </section>
  );

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>The heading, buttons and the titles of each part of the Sister Concern page.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        <section className="aba-group">
          <h4>Top of the page</h4>

          <div className="aba-hero-preview" aria-label="Top of page preview">
            <div>
              {settings.hero_badge.trim() && <span className="aba-chip">{settings.hero_badge}</span>}
              <strong>
                {settings.hero_title || "Heading"}
                {settings.hero_highlight.trim() && (
                  <>
                    <br />
                    <em>{settings.hero_highlight}</em>
                  </>
                )}{" "}
                {settings.hero_title_end}
              </strong>
              <div className="aba-preview-btns">
                {settings.hero_btn1_label.trim() && <span className="is-main">{settings.hero_btn1_label}</span>}
                {settings.hero_btn2_label.trim() && <span>{settings.hero_btn2_label}</span>}
              </div>
            </div>
          </div>

          {input("hero_badge", "Small label", { max: 40, placeholder: "Our Sister Concerns" })}
          <div className="asc-three">
            {input("hero_title", "Heading (first line)", { max: 80, placeholder: "One family,", optional: false })}
            {input("hero_highlight", "Coloured words (new line)", { max: 60, placeholder: "many ways" })}
            {input("hero_title_end", "Last words", { max: 80, placeholder: "to serve you." })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, placeholder: "Akashbari Medical is part of a growing family..." })}
          {button("hero_btn1", "Main button", ["Meet Our Companies", "#sc-companies"])}
          {button("hero_btn2", "Second button", ["Contact Us", "/contact"])}
        </section>

        {heading("companies", "Our Companies (title above the company list)", "", ["Our Companies", "Meet the Akashbari family", "Each company is an expert in its own field..."])}
        {heading("journey", "How we work together (dark green part)", "", ["Better Together", "How our companies work together for you", "One call to us, and the whole family..."])}
        {heading("values", "Our Values", "", ["Our Values", "Different services, the same heart", "Whether you are a patient, a traveller..."])}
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

/* Chobi upload: preview, bodlano, muche fela, undo. rules: { maxKb, minW, minH } */
const ImageField = ({ label, hint, url, value, onChange, error, rules, shape }) => {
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
    const p = await checkImage(f, rules);
    setProblem(p);
    if (!p) onChange({ file: f, remove: false });
  };

  const shown = value.file ? preview : value.remove ? "" : url;
  const msg = problem || error;

  return (
    <div className={`bna-field aba-image asc-image asc-image--${shape} ${msg ? "has-error" : ""}`}>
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
            <Icon name="image" size={26} />
            <small>{value.remove ? "Will be removed." : "Click or drop an image"}</small>
          </span>
        )}
        <span className="aba-image-cam">
          <Icon name="upload" size={15} />
        </span>
      </button>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files && e.target.files[0])} />
      <small className="bna-field-hint">
        {hint} · JPG, PNG or WEBP · at least {rules.minW} x {rules.minH} px · up to {sizeText(rules.maxKb)}
      </small>
      <div className="aba-image-actions">
        {value.file && (
          <button type="button" className="aba-link-btn" onClick={() => onChange(NO_IMAGE_CHANGE)}>
            Undo new image
          </button>
        )}
        {!value.file && url && !value.remove && (
          <button type="button" className="aba-link-btn is-danger" onClick={() => onChange({ file: null, remove: true })}>
            <Icon name="trash" size={14} /> Remove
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
   LIST CARD (company, number, step, value eki rokom)
   on/off, order, edit, delete
   ===================================================== */
const ListCard = ({ title, subtitle, icon, red, addLabel, emptyTitle, emptyText, items, setItems, max, api, nameOf, layout, notify, onChanged, renderItem, renderForm }) => {
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);
  const full = items.length >= max;
  const vertical = layout === "list";

  const changed = () => {
    if (onChanged) onChanged();
  };

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await api.update(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `${nameOf(item)} is now shown.` : `${nameOf(item)} is now hidden.`);
      changed();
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
      changed();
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
    changed();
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
  };

  return { isNew, form, set, errors, saving, submit };
};

const FormShell = ({ title, f, onClose, submitLabel, size, children }) => (
  <Modal title={title} onClose={f.saving ? () => {} : onClose} wide size={size}>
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

/* ---------- Company form ---------- */
const siteModeOf = (item) => {
  if (!item || !item.url) return item ? "none" : "external";
  return item.is_internal ? "internal" : "external";
};

const CompanyForm = ({ item, api, onClose, onSaved, limits }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: {
      name: item ? str(item.name) : "",
      short: item ? str(item.short) : "",
      category: item ? str(item.category) : "",
      subtitle: item ? str(item.subtitle) : "Sister Concern",
      color: item ? str(item.color) || "#00924c" : "#00924c",
      site: siteModeOf(item),
      url: item ? str(item.url) : "",
      domain: item ? str(item.domain_input) : "",
      tagline: item ? str(item.tagline) : "",
      text: item ? str(item.text) : "",
      services: item && Array.isArray(item.services) ? item.services.join("\n") : "",
      is_group_head: item ? !!item.is_group_head : false,
      is_active: item ? !!item.is_active : true,
      logo: NO_IMAGE_CHANGE,
      image: NO_IMAGE_CHANGE,
    },
    check: (v) => {
      const out = {};
      if (!v.name.trim()) out.name = "Write the company name.";
      if (!v.category.trim()) out.category = 'Write what the company does, like "Travel & Holidays".';
      if (!v.text.trim()) out.text = "Write a few lines about the company.";
      if (v.short.trim() && !/^[A-Za-z0-9]{1,4}$/.test(v.short.trim())) out.short = "Use up to 4 letters or numbers, like AH.";
      if (!COLOR_RE.test(v.color.trim())) out.color = "Choose a colour like #00924c.";
      const url = v.url.trim();
      if (v.site === "external" && !EXTERNAL_RE.test(url)) out.url = "Write the full website link, starting with https://";
      if (v.site === "internal" && !INTERNAL_RE.test(url)) out.url = "A page on this website starts with /, like / or /services.";
      if (v.domain.trim() && !DOMAIN_RE.test(v.domain.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, ""))) {
        out.domain = "Write the website name only, like example.com.";
      }
      const services = toServices(v.services);
      if (services.length > limits.max_services) out.services = `You can add up to ${limits.max_services} services.`;
      else if (services.some((s) => s.length > 60)) out.services = "Each service can be up to 60 characters.";
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      fd.append("short", v.short.trim().toUpperCase());
      fd.append("category", v.category.trim());
      fd.append("subtitle", v.subtitle.trim());
      fd.append("color", v.color.trim().toLowerCase());
      fd.append("is_internal", v.site === "internal" ? "1" : "0");
      fd.append("url", v.site === "none" ? "" : v.url.trim());
      fd.append("domain", v.site === "none" ? "" : v.domain.trim());
      fd.append("tagline", v.tagline.trim());
      fd.append("text", v.text.trim());
      fd.append("services", toServices(v.services).join("\n"));
      fd.append("is_group_head", v.is_group_head ? "1" : "0");
      if (v.logo.file) fd.append("logo", v.logo.file);
      else if (v.logo.remove) fd.append("remove_logo", "1");
      if (v.image.file) fd.append("image", v.image.file);
      else if (v.image.remove) fd.append("remove_image", "1");
      return fd;
    },
  });

  const v = f.form;
  const services = toServices(v.services);
  const autoDomain = v.site === "external" ? domainFrom(v.url) : "";

  // Logo preview (notun file hole oita)
  const [logoPreview, setLogoPreview] = useState("");
  useEffect(() => {
    if (!v.logo.file) {
      setLogoPreview("");
      return undefined;
    }
    const u = URL.createObjectURL(v.logo.file);
    setLogoPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [v.logo.file]);
  const logoShown = v.logo.file ? logoPreview : v.logo.remove ? "" : item ? item.logo_url : "";

  const setSite = (mode) => {
    f.set("site", mode);
    if (mode === "internal" && !INTERNAL_RE.test(v.url.trim())) f.set("url", "/");
    if (mode === "external" && INTERNAL_RE.test(v.url.trim())) f.set("url", "");
  };

  return (
    <FormShell title={f.isNew ? "Add a company" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add company" size="lg">
      {/* Preview: website er logo strip er moto */}
      <div className="asc-preview" style={{ "--c": v.color }}>
        <CompanyLogo name={v.name} short={v.short.trim().toUpperCase()} color={COLOR_RE.test(v.color) ? v.color : "#00924c"} src={logoShown} size="lg" />
        <div>
          <strong>{v.name || "Company name"}</strong>
          <small>{v.category || "Category"}</small>
          {v.subtitle.trim() && <span className="asc-role">{v.subtitle}</span>}
        </div>
      </div>

      <div className="asc-form-grid">
        <div className="asc-form-media">
          <ImageField
            label="Logo"
            hint="Square logo works best. Without a logo, the letters show"
            url={item ? item.logo_url : ""}
            value={v.logo}
            onChange={(x) => f.set("logo", x)}
            error={f.errors.logo}
            rules={{ maxKb: limits.logo_max_kb, minW: limits.logo_min_size, minH: limits.logo_min_size }}
            shape="square"
          />
          <ImageField
            label="Website picture"
            hint="Shown inside the browser window. Wide picture works best"
            url={item ? item.image_url : ""}
            value={v.image}
            onChange={(x) => f.set("image", x)}
            error={f.errors.image}
            rules={{ maxKb: limits.image_max_kb, minW: limits.image_min_width, minH: limits.image_min_height }}
            shape="wide"
          />
        </div>

        <div className="asc-form-fields">
          <Field label="Company name" error={f.errors.name}>
            <input value={v.name} maxLength={80} onChange={(e) => f.set("name", e.target.value)} placeholder="Akashbari Holidays" autoFocus />
          </Field>

          <div className="asc-two">
            <Field label="What it does" error={f.errors.category}>
              <input value={v.category} maxLength={60} onChange={(e) => f.set("category", e.target.value)} placeholder="Travel & Holidays" />
            </Field>
            <Field label="Role" optional error={f.errors.subtitle} hint="Pick one or write your own">
              <input value={v.subtitle} maxLength={40} list="asc-roles" onChange={(e) => f.set("subtitle", e.target.value)} placeholder="Sister Concern" />
              <datalist id="asc-roles">
                {ROLE_SUGGESTIONS.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </Field>
          </div>

          <div className="asc-two">
            <Field label="Colour" error={f.errors.color} hint="Used for the logo letters and lines">
              <div className="asc-color">
                <input type="color" value={COLOR_RE.test(v.color) ? v.color : "#00924c"} onChange={(e) => f.set("color", e.target.value)} aria-label="Pick a colour" />
                <input value={v.color} maxLength={7} onChange={(e) => f.set("color", e.target.value)} placeholder="#00924c" />
              </div>
            </Field>
            <Field label="Short letters" optional error={f.errors.short} hint={`Shown when there is no logo. Empty = ${initials(v.name)}`}>
              <input value={v.short} maxLength={4} onChange={(e) => f.set("short", e.target.value.toUpperCase())} placeholder={initials(v.name)} />
            </Field>
          </div>

          <div className="bna-field">
            <span className="bna-label">Website</span>
            <div className="asc-site-modes" role="radiogroup" aria-label="Website">
              {[
                ["external", "Its own website"],
                ["internal", "A page on this website"],
                ["none", "No website yet"],
              ].map(([mode, label]) => (
                <button key={mode} type="button" role="radio" aria-checked={v.site === mode} className={v.site === mode ? "is-active" : ""} onClick={() => setSite(mode)}>
                  {label}
                </button>
              ))}
            </div>
            {v.site === "none" && <small className="bna-field-hint">The website shows "Contact us for details" instead of a visit button.</small>}
          </div>

          {v.site !== "none" && (
            <div className="asc-two">
              <Field label={v.site === "internal" ? "Page link" : "Website link"} error={f.errors.url} hint={v.site === "internal" ? "Like / for the home page" : "Opens in a new tab"}>
                <div className="bna-icon-input">
                  <Icon name="link" size={16} />
                  <input value={v.url} maxLength={255} onChange={(e) => f.set("url", e.target.value)} placeholder={v.site === "internal" ? "/" : "https://www.example.com/"} />
                </div>
              </Field>
              <Field label="Name shown on the button" optional error={f.errors.domain} hint={autoDomain ? `Empty = ${autoDomain}` : "Like example.com"}>
                <input value={v.domain} maxLength={80} onChange={(e) => f.set("domain", e.target.value)} placeholder={autoDomain || "example.com"} />
              </Field>
            </div>
          )}

          <Field label="Tagline" optional error={f.errors.tagline}>
            <input value={v.tagline} maxLength={120} onChange={(e) => f.set("tagline", e.target.value)} placeholder="Holiday packages, made simple" />
          </Field>

          <Field label="About the company" error={f.errors.text}>
            <textarea rows={3} value={v.text} maxLength={400} onChange={(e) => f.set("text", e.target.value)} placeholder="Complete holiday solutions for families, couples and groups..." />
            <small className="aba-count">{v.text.length} / 400</small>
          </Field>

          <Field label="Services" optional error={f.errors.services} hint={`One service on each line. Up to ${limits.max_services}.`}>
            <textarea rows={4} value={v.services} onChange={(e) => f.set("services", e.target.value)} placeholder={"Tour packages\nHotel booking\nAir tickets"} />
            <small className={`aba-count ${services.length > limits.max_services ? "is-over" : ""}`}>
              {services.length} / {limits.max_services}
            </small>
          </Field>
          {services.length > 0 && (
            <ul className="asc-services" aria-label="Services preview">
              {services.map((s) => (
                <li key={s}>
                  <Icon name="check" size={12} /> {s}
                </li>
              ))}
            </ul>
          )}

          <label className="asc-check">
            <input type="checkbox" checked={v.is_group_head} onChange={(e) => f.set("is_group_head", e.target.checked)} />
            <span>
              <strong>
                <Icon name="crown" size={14} /> Group Head
              </strong>
              <small>Puts this company in the middle of the circle at the top of the page. Only one company can be the Group Head.</small>
            </span>
          </label>
        </div>
      </div>
    </FormShell>
  );
};

/* ---------- Number form ---------- */
const StatForm = ({ item, api, onClose, onSaved, limits, companyCount }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item
      ? { value: item.auto_count ? "" : String(item.value), suffix: item.suffix || "", label: item.label, auto_count: !!item.auto_count, is_active: item.is_active }
      : { value: "", suffix: "+", label: "", auto_count: false, is_active: true },
    check: (v) => {
      const out = {};
      if (!v.auto_count) {
        const n = v.value.replace(/[,\s]/g, "");
        if (!n) out.value = "Write the number, like 5000.";
        else if (!/^\d+$/.test(n)) out.value = "Write a whole number only, like 5000.";
        else if (Number(n) > limits.max_stat_value) out.value = "The number is too big.";
      }
      if (!v.label.trim()) out.label = 'Write what the number means, like "Happy customers".';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("auto_count", v.auto_count ? "1" : "0");
      if (!v.auto_count) fd.append("value", v.value.replace(/[,\s]/g, ""));
      fd.append("suffix", v.suffix.trim());
      fd.append("label", v.label.trim());
      return fd;
    },
  });

  const n = f.form.value.replace(/[,\s]/g, "");
  const shown = f.form.auto_count ? companyCount : /^\d+$/.test(n) ? n : "0";

  return (
    <FormShell title={f.isNew ? "Add a number" : `Edit "${item.label}"`} f={f} onClose={onClose} submitLabel="Add number">
      <div className="aba-stat-preview" aria-label="Preview">
        <strong>
          {formatNumber(shown)}
          <span>{f.form.suffix}</span>
        </strong>
        <small>{f.form.label || "Label"}</small>
      </div>
      <label className="asc-check">
        <input type="checkbox" checked={f.form.auto_count} onChange={(e) => f.set("auto_count", e.target.checked)} />
        <span>
          <strong>Count the companies by itself</strong>
          <small>The number is the companies shown on the website (now {companyCount}). It changes by itself when you add or hide a company.</small>
        </span>
      </label>
      <div className="aba-stat-fields">
        {!f.form.auto_count && (
          <Field label="Number" error={f.errors.value}>
            <input inputMode="numeric" value={f.form.value} maxLength={12} onChange={(e) => f.set("value", e.target.value)} placeholder="50" />
          </Field>
        )}
        <Field label="Sign after it" optional error={f.errors.suffix} hint="Like +, K+ or %">
          <input value={f.form.suffix} maxLength={5} onChange={(e) => f.set("suffix", e.target.value)} placeholder="+" />
        </Field>
      </div>
      <Field label="Label" error={f.errors.label}>
        <input value={f.form.label} maxLength={40} onChange={(e) => f.set("label", e.target.value)} placeholder="Happy customers" />
      </Field>
    </FormShell>
  );
};

/* ---------- Icon picker (step ar value e) ---------- */
const IconPicker = ({ icons, value, onChange, error }) => (
  <div className={`bna-field ${error ? "has-error" : ""}`}>
    <span className="bna-label">Icon</span>
    <div className="ofa-icons" role="radiogroup" aria-label="Icon">
      {icons.map((name) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={value === name}
          className={value === name ? "is-active" : ""}
          onClick={() => onChange(name)}
          title={ICON_LABELS[name] || name}
        >
          <Icon name={name} size={22} />
          <small>{ICON_LABELS[name] || name}</small>
        </button>
      ))}
    </div>
    {error && <em>{error}</em>}
  </div>
);

/* ---------- Journey step form ---------- */
const JourneyForm = ({ item, api, onClose, onSaved, icons }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item
      ? { icon: item.icon, title: item.title, by_text: str(item.by_text), text: item.text, is_active: item.is_active }
      : { icon: "heart", title: "", by_text: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write the step name, like "Treatment plan".';
      if (!v.text.trim()) out.text = "Write one short line about this step.";
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("icon", v.icon);
      fd.append("title", v.title.trim());
      fd.append("by_text", v.by_text.trim());
      fd.append("text", v.text.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a step" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add step">
      <IconPicker icons={icons} value={f.form.icon} onChange={(x) => f.set("icon", x)} error={f.errors.icon} />
      <Field label="Step name" error={f.errors.title}>
        <input value={f.form.title} maxLength={60} onChange={(e) => f.set("title", e.target.value)} placeholder="Treatment plan" autoFocus />
      </Field>
      <Field label="Short text" error={f.errors.text}>
        <input value={f.form.text} maxLength={160} onChange={(e) => f.set("text", e.target.value)} placeholder="We find the right hospital and doctor." />
      </Field>
      <Field label="Which company does it" optional error={f.errors.by_text} hint='Like "Akashbari Holidays · Cholojai"'>
        <input value={f.form.by_text} maxLength={80} onChange={(e) => f.set("by_text", e.target.value)} placeholder="Akashbari Medical" />
      </Field>
    </FormShell>
  );
};

/* ---------- Value card form ---------- */
const ValueForm = ({ item, api, onClose, onSaved, icons }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { icon: item.icon, title: item.title, text: item.text, is_active: item.is_active } : { icon: "shield", title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write the value, like "Trust".';
      if (!v.text.trim()) out.text = "Write one short line about it.";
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
    <FormShell title={f.isNew ? "Add a value" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add value">
      <IconPicker icons={icons} value={f.form.icon} onChange={(x) => f.set("icon", x)} error={f.errors.icon} />
      <Field label="Value" error={f.errors.title}>
        <input value={f.form.title} maxLength={40} onChange={(e) => f.set("title", e.target.value)} placeholder="Trust" autoFocus />
      </Field>
      <Field label="Short text" error={f.errors.text}>
        <textarea rows={2} value={f.form.text} maxLength={160} onChange={(e) => f.set("text", e.target.value)} placeholder="One family name, one promise of honest service." />
        <small className="aba-count">{f.form.text.length} / 160</small>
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

const Modal = ({ title, onClose, children, wide, size }) => {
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
      <div className={`bna-modal ${wide ? "ofa-modal aba-modal" : ""} ${size === "lg" ? "asc-modal--lg" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default AdminSister;