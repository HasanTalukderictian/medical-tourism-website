import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   MEDICAL SERVICES > MEDICAL CONSULTATION   (/admin/medical-services/medical-consultation)
   Rakhbe: src/assets/Backend/MedicalServices/MedicalConsultation.jsx (purono placeholder er jaygay)
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-" ar nijer "mca-" class

   Laravel API (/api/admin/medical-consultation ...):
   GET    /                                  page er lekha + highlights + offers + faqs + limits
   PUT    /settings                          page er lekha + 2 ta chobi (multipart)
   POST/PUT/DELETE /highlights|offers|faqs   ... /{list}/reorder
   GET    /requests?status=&q=&page=         website er "Request Call Back" form
   GET    /requests/export?status=&q=        Excel download er jonno shob request
   PUT/DELETE /requests/{id}
   ===================================================== */

const BASE = "/admin/medical-consultation";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const mcApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  highlights: listApi("highlights"),
  offers: listApi("offers"),
  faqs: listApi("faqs"),
  requests: {
    list: (params) => apiRequest(`${BASE}/requests?${params}`),
    exportAll: (params) => apiRequest(`${BASE}/requests/export?${params}`),
    update: (id, fd) => apiRequest(`${BASE}/requests/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/requests/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_highlights: 8,
  max_offers: 12,
  max_faqs: 20,
  max_trust_points: 5,
  max_specialties: 30,
  max_steps: 8,
  max_why_points: 8,
  image_max_kb: 4096,
  images: {
    why_image: { min_width: 800, min_height: 600 },
    why_inset_image: { min_width: 300, min_height: 300 },
  },
};

const TEXT_KEYS = [
  "hero_badge", "hero_title", "hero_highlight", "hero_text",
  "hero_btn_label", "hero_btn_link", "hero_btn2_label", "hero_btn2_link",
  "form_title", "form_text",
  "offers_label", "offers_title", "offers_text",
  "steps_label", "steps_title",
  "why_label", "why_title", "why_text", "why_card_title", "why_card_text",
  "faq_label", "faq_title",
  "cta_title", "cta_text", "cta_btn_label", "cta_btn_link", "cta_btn2_label", "cta_btn2_link",
];

const LIST_KEYS = ["trust_points", "specialties", "why_points"];

/* Chobi: boro chobi ar choto (inset) chobi */
const IMAGE_KEYS = ["why_image", "why_inset_image"];

/* Button text thakle link lagbe: [lekha, link, udahoron] */
const LINK_PAIRS = [
  ["hero_btn_label", "hero_btn_link", "/services/doctor-appointment"],
  ["hero_btn2_label", "hero_btn2_link", "/services/tele-consultation"],
  ["cta_btn_label", "cta_btn_link", "/services/doctor-appointment"],
  ["cta_btn2_label", "cta_btn2_link", "/contact"],
];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {
  trust_points: [],
  specialties: [],
  why_points: [],
  steps: [],
  why_image_url: "",
  why_inset_image_url: "",
});

/* Server er moto: "/contact", "#...", "https://...", "mailto:...", "tel:..." */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;

const ICON_LABELS = {
  doctor: "Doctor",
  hospital: "Hospital",
  wallet: "Cost",
  support: "Support",
  file: "Reports",
  calendar: "Booking",
  language: "Language",
  heart: "Care",
};
const DEFAULT_ICONS = Object.keys(ICON_LABELS);

const STATUSES = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "booked", label: "Booked" },
  { key: "closed", label: "Closed" },
];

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
  /* website er icon (highlight / offer card) */
  doctor: <><circle cx="12" cy="7" r="3.5" /><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /><path d="M12 14.5v3M10.5 16h3" /></>,
  hospital: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M12 8v6M9 11h6M10 21v-4h4v4" /></>,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1" fill="currentColor" /></>,
  support: <><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19c0 1.5-2 2-5 2" /></>,
  file: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  language: <><path d="M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.5 3-3 6-6.5 8" /><path d="M13 21l4-10 4 10M14.5 18h5" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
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
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.01" /></>,
  inbox: <><path d="M3 13l3-8h12l3 8v6H3z" /><path d="M3 13h5l1 3h6l1-3h5" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  note: <><path d="M5 3h10l4 4v14H5z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  excel: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9.5 12.5l5 5M14.5 12.5l-5 5" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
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
  out.trust_points = strList(src.trust_points);
  out.specialties = strList(src.specialties);
  out.why_points = strList(src.why_points);
  out.steps = Array.isArray(src.steps) ? src.steps.map((x) => ({ title: str(x && x.title), text: str(x && x.text) })) : [];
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

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ISO time -> "13 Dec, 2:15 PM" */
const niceTime = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  let h = d.getHours();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${h}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`;
};

/* ---------- Excel (CSV) download ---------- */
const pad2 = (n) => String(n).padStart(2, "0");

/* ISO time -> "2026-12-13 14:05" (Excel e sort kora jay) */
const excelTime = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

/* Ekta ghor: " thakle "" kore, = + - @ diye shuru hole ' bosay (Excel formula hoye na jay) */
const csvCell = (v) => {
  let t = str(v).replace(/\r?\n/g, " ");
  if (/^[=+\-@]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
};

/* Phone: Excel jeno number bananor shomoy + ba shurur 0 muche na fele */
const csvPhone = (v) => `"=""${str(v).replace(/"/g, "")}"""`;

const EXCEL_HEAD = ["#", "Name", "Phone", "Specialty", "Status", "Note", "Last changed by", "Sent at"];

const buildCsv = (rows, statusLabel) => {
  const lines = [EXCEL_HEAD.map(csvCell).join(",")];
  rows.forEach((x, i) => {
    lines.push(
      [
        csvCell(i + 1),
        csvCell(x.name),
        csvPhone(x.phone),
        csvCell(x.specialty),
        csvCell(statusLabel(x.status)),
        csvCell(x.admin_note),
        csvCell(x.handled_by),
        csvCell(excelTime(x.created_at)),
      ].join(",")
    );
  });
  // \uFEFF: Excel jeno Bangla / onno bhashar naam thik dekhay
  return `\uFEFF${lines.join("\r\n")}`;
};

const downloadFile = (text, fileName) => {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* =====================================================
   PAGE
   ===================================================== */
const MedicalConsultationAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [highlights, setHighlights] = useState([]);
  const [offers, setOffers] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [icons, setIcons] = useState(DEFAULT_ICONS);
  const [newCount, setNewCount] = useState(0);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [toast, setToast] = useState(null);
  const [showRequests, setShowRequests] = useState(false); // shuru te lukano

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
      const res = await mcApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setHighlights(Array.isArray(data.highlights) ? data.highlights : []);
      setOffers(Array.isArray(data.offers) ? data.offers : []);
      setFaqs(Array.isArray(data.faqs) ? data.faqs : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setNewCount(Number(data.new_requests) || 0);
      const l = data.limits || {};
      setLimits({ ...DEFAULT_LIMITS, ...l, images: { ...DEFAULT_LIMITS.images, ...(l.images || {}) } });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Medical Consultation API is not ready on the server yet (/api/admin/medical-consultation)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Medical Consultation...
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
    <div className="bna ofa aba mca">
      {showRequests ? (
        <RequestsCard newCount={newCount} setNewCount={setNewCount} notify={notify} onHide={() => setShowRequests(false)} />
      ) : (
        <section className="bna-card mca-req-closed">
          <header className="bna-card-head">
            <span className="bna-card-icon bna-card-icon--red">
              <Icon name="inbox" size={22} />
            </span>
            <div className="bna-card-title">
              <h3>
                Call-back requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
              </h3>
              <p>Requests from the website form are hidden. Click the button to see them or download them as Excel.</p>
            </div>
            <button type="button" className="bna-btn" onClick={() => setShowRequests(true)}>
              <Icon name="eye" size={16} /> Show requests
            </button>
          </header>
        </section>
      )}

      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} />

      <ListCard
        title="Highlights"
        subtitle={`${highlights.length} of ${limits.max_highlights} used · the small boxes just under the top of the page. 4 look best.`}
        icon="star"
        red
        addLabel="Add highlight"
        emptyTitle="Add the first highlight"
        emptyText='Like "Right Specialist" or "Clear Cost".'
        items={highlights}
        setItems={setHighlights}
        max={limits.max_highlights}
        api={mcApi.highlights}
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
        renderForm={(props) => <ItemForm {...props} icons={icons} kind="highlight" />}
      />

      <ListCard
        title="What we offer"
        subtitle={`${offers.length} of ${limits.max_offers} used · the service cards under "${saved.offers_label || "What We Offer"}". 3 or 6 look best.`}
        icon="file"
        addLabel="Add service"
        emptyTitle="Add the first service"
        emptyText='Like "Case Review" or "Follow-up Care".'
        items={offers}
        setItems={setOffers}
        max={limits.max_offers}
        api={mcApi.offers}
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
        renderForm={(props) => <ItemForm {...props} icons={icons} kind="offer" />}
      />

      <ListCard
        title="Questions & answers (FAQ)"
        subtitle={`${faqs.length} of ${limits.max_faqs} used · the first one is open when the page loads.`}
        icon="help"
        addLabel="Add question"
        emptyTitle="Add the first question"
        emptyText='Like "Do I need to travel for a consultation?"'
        items={faqs}
        setItems={setFaqs}
        max={limits.max_faqs}
        api={mcApi.faqs}
        nameOf={(x) => `"${x.question}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => (
          <div className="mca-faq">
            <strong>{x.question}</strong>
            <p>{x.answer}</p>
          </div>
        )}
        renderForm={(props) => <FaqForm {...props} />}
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
   WEBSITE THEKE ASHA CALL-BACK REQUEST
   ===================================================== */
const RequestsCard = ({ newCount, setNewCount, notify, onHide }) => {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 20 });
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [exporting, setExporting] = useState(false);

  // Lekha thamle 350ms pore khoje
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (tab !== "all") params.set("status", tab);
    if (query) params.set("q", query);
    params.set("page", String(page));
    mcApi.requests
      .list(params.toString())
      .then((res) => {
        if (!alive) return;
        const data = (res && res.data) || {};
        const list = Array.isArray(data.items) ? data.items : [];
        const m = data.meta || {};
        // Shesh page er shob muche gele ager page e jai
        if (!list.length && page > 1 && m.last_page && page > m.last_page) {
          setPage(m.last_page);
          return;
        }
        setItems(list);
        setMeta({ current_page: 1, last_page: 1, total: 0, per_page: 20, ...m });
        if (data.counts) {
          setCounts(data.counts);
          setNewCount(Number(data.counts.new) || 0);
        }
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .then(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [tab, query, page, reloadKey]);

  const changeTab = (key) => {
    setTab(key);
    setPage(1);
  };

  const applyCounts = (c) => {
    if (!c) return;
    setCounts(c);
    setNewCount(Number(c.new) || 0);
  };

  const update = async (item, values, message) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      Object.keys(values).forEach((k) => fd.append(k, values[k]));
      const res = await mcApi.requests.update(item.id, fd);
      applyCounts(res.counts);
      const next = res.data;
      // Onno status er tab e thakle list theke shoray
      if (tab !== "all" && next.status !== tab) setItems((l) => l.filter((x) => x.id !== item.id));
      else setItems((l) => l.map((x) => (x.id === item.id ? next : x)));
      notify(message || "Request updated.");
      setBusyId(null);
      return true;
    } catch (err) {
      notify(errorText(err), "error");
      setBusyId(null);
      return err;
    }
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      const res = await mcApi.requests.remove(item.id);
      applyCounts(res.counts);
      setItems((l) => l.filter((x) => x.id !== item.id));
      setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
      notify(`Request from ${item.name} deleted.`);
      if (items.length === 1) setReloadKey((k) => k + 1);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const countOf = (key) => (counts ? Number(counts[key]) || 0 : null);
  const statusLabel = (key) => {
    const s = STATUSES.find((x) => x.key === key);
    return s ? s.label : key;
  };

  /* Ekhon je tab + search ache, oi request gula Excel e */
  const exportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (tab !== "all") params.set("status", tab);
      if (query) params.set("q", query);
      const res = await mcApi.requests.exportAll(params.toString());
      const data = (res && res.data) || {};
      const rows = Array.isArray(data.items) ? data.items : [];
      if (!rows.length) {
        notify("There is no request to download.", "error");
      } else {
        const d = new Date();
        const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const part = tab === "all" ? "all" : tab;
        downloadFile(buildCsv(rows, statusLabel), `consultation-requests-${part}-${day}.csv`);
        const total = Number(data.total) || rows.length;
        notify(total > rows.length ? `Downloaded the newest ${rows.length} of ${total} requests.` : `Downloaded ${plural(rows.length, "request", "requests")}.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const from = meta.total ? (meta.current_page - 1) * meta.per_page + 1 : 0;
  const to = Math.min(meta.total, from + items.length - 1);

  return (
    <section className="bna-card mca-requests">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="inbox" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>
            Call-back requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
          </h3>
          <p>Sent from the "Request a free consultation" form on the website. Call the patient, then change the status. "Download Excel" saves the requests of the open tab.</p>
        </div>
        <div className="mca-head-actions">
          <button type="button" className="bna-btn mca-excel-btn" onClick={exportExcel} disabled={exporting || (counts !== null && countOf(tab) === 0)} title="Download the requests in this tab (and search) as an Excel file">
            {exporting ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="excel" size={16} />}
            Download Excel
          </button>
          <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setReloadKey((k) => k + 1)} disabled={loading}>
            <Icon name="refresh" size={16} /> Refresh
          </button>
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onHide}>
            <Icon name="eyeOff" size={16} /> Hide
          </button>
        </div>
      </header>

      <div className="bna-card-body">
        <div className="mca-toolbar">
          <div className="mca-tabs" role="tablist" aria-label="Filter by status">
            {[{ key: "all", label: "All" }].concat(STATUSES).map((s) => (
              <button key={s.key} type="button" role="tab" aria-selected={tab === s.key} className={`mca-tab mca-tab--${s.key} ${tab === s.key ? "is-active" : ""}`} onClick={() => changeTab(s.key)}>
                {s.label}
                {countOf(s.key) !== null && <span>{countOf(s.key)}</span>}
              </button>
            ))}
          </div>
          <div className="ofa-search">
            <Icon name="search" size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, specialty" aria-label="Search requests" />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" />
            <span>{error}</span>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </button>
          </div>
        )}

        {!error && loading && items.length === 0 && (
          <div className="bna-loading mca-req-loading">
            <span className="bna-spinner" aria-hidden="true" /> Loading requests...
          </div>
        )}

        {!error && !loading && items.length === 0 && (
          <div className="mca-req-empty">
            <span>
              <Icon name="inbox" size={26} />
            </span>
            <strong>{query ? "No request matches your search" : tab === "all" ? "No requests yet" : `No "${statusLabel(tab)}" requests`}</strong>
            <small>{query || tab !== "all" ? "Try another word or tab." : "When someone fills the call-back form on the website, it shows up here."}</small>
          </div>
        )}

        {items.length > 0 && (
          <div className={`mca-req-list ${loading ? "is-loading" : ""}`}>
            {items.map((x) => (
              <article key={x.id} className={`mca-req mca-req--${x.status}`}>
                <div className="mca-req-main">
                  <div className="mca-req-who">
                    <strong>{x.name}</strong>
                    <a href={`tel:${x.phone.replace(/[\s-]/g, "")}`} className="mca-req-phone">
                      <Icon name="phone" size={14} /> {x.phone}
                    </a>
                  </div>
                  <div className="mca-req-facts">
                    <span>
                      <Icon name="doctor" size={14} /> {x.specialty}
                    </span>
                  </div>
                  {x.admin_note && (
                    <p className="mca-req-admin">
                      <Icon name="note" size={14} /> {x.admin_note}
                    </p>
                  )}
                  <small className="mca-req-time">
                    Sent {niceTime(x.created_at)}
                    {x.handled_by && ` · last changed by ${x.handled_by}`}
                  </small>
                </div>
                <div className="mca-req-side">
                  <select
                    className={`mca-status mca-status--${x.status}`}
                    value={x.status}
                    disabled={busyId === x.id}
                    onChange={(e) => update(x, { status: e.target.value }, `Marked as "${statusLabel(e.target.value)}".`)}
                    aria-label={`Status of the request from ${x.name}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <div className="bna-tools">
                    <button type="button" onClick={() => setEditing(x)} aria-label="Add a note" title="Add a note">
                      <Icon name="note" size={16} />
                    </button>
                    <button type="button" className="is-danger" onClick={() => setDeleting(x)} aria-label="Delete" title="Delete">
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                  {busyId === x.id && <span className="bna-spinner" aria-hidden="true" />}
                </div>
              </article>
            ))}
          </div>
        )}

        {meta.last_page > 1 && (
          <div className="mca-pager">
            <small>
              {from}-{to} of {meta.total}
            </small>
            <div>
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p - 1)} disabled={loading || meta.current_page <= 1}>
                <Icon name="left" size={16} /> Newer
              </button>
              <span>
                Page {meta.current_page} of {meta.last_page}
              </span>
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p + 1)} disabled={loading || meta.current_page >= meta.last_page}>
                Older <Icon name="right" size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {editing && <RequestNoteForm item={editing} onClose={() => setEditing(null)} onSave={update} busy={busyId === editing.id} />}

      {deleting && (
        <Modal title="Delete this request?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The request from <strong>{deleting.name}</strong> ({deleting.phone}) will be deleted. This cannot be undone. To keep it, mark it as "Closed" instead.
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

/* ---------- Request er status + note ---------- */
const RequestNoteForm = ({ item, onClose, onSave, busy }) => {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(str(item.admin_note));
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    const ok = await onSave(item, { status, admin_note: note.trim() }, "Request saved.");
    if (ok === true) onClose();
    else setError(errorText(ok));
  };

  return (
    <Modal title={`Request from ${item.name}`} onClose={busy ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        <div className="mca-req-summary">
          <span>
            <Icon name="phone" size={14} /> {item.phone}
          </span>
          <span>
            <Icon name="doctor" size={14} /> {item.specialty}
          </span>
        </div>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note for your team" optional error={error} hint="Only admins see this. Like the doctor suggested or when to call back.">
          <textarea rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Called on 14 Dec. Sent reports to the cardiologist." autoFocus />
          <small className="bna-count">{note.length}/1000</small>
        </Field>
        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={busy}>
            {busy ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* =====================================================
   PAGE ER LEKHA (hero, form, section er heading, steps, "Why choose us", CTA box)
   ===================================================== */
const NO_FILES = { why_image: null, why_inset_image: null };
const NO_REMOVES = { why_image: false, why_inset_image: false };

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
    if (!settings.specialties.length) out.specialties = "Add at least one specialty for the form.";
    LINK_PAIRS.forEach(([labelKey, linkKey, example]) => {
      const label = settings[labelKey].trim();
      const link = settings[linkKey].trim();
      if (label && !link) out[linkKey] = `Add a link for this button, like ${example}.`;
      else if (link && !LINK_RE.test(link)) out[linkKey] = "Use a page link like /contact, or a full link starting with https://";
    });
    settings.steps.forEach((s, i) => {
      if (!s.title.trim() && s.text.trim()) out[`steps.${i}.title`] = "Every step needs a title.";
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
    // List gula JSON lekha hishebe jay (khali list o jay)
    LIST_KEYS.forEach((k) => fd.append(k, JSON.stringify(settings[k])));
    fd.append("steps", JSON.stringify(settings.steps.filter((s) => s.title.trim() || s.text.trim()).map((s) => ({ title: s.title.trim(), text: s.text.trim() }))));
    IMAGE_KEYS.forEach((k) => {
      if (files[k]) fd.append(k, files[k]);
      else if (removes[k]) fd.append(`remove_${k}`, "1");
    });
    try {
      const res = await mcApi.saveSettings(fd);
      onSaved(res.data);
      setFiles(NO_FILES);
      setRemoves(NO_REMOVES);
      notify("Medical Consultation page saved.");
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
    <Field label={label} optional error={errors[key]} hint="A page like /contact, or https://...">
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

  const steps = settings.steps;
  const setStep = (i, key, value) => set("steps", steps.map((s, j) => (j === i ? { ...s, [key]: value } : s)));

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>The top of the page, the call-back form, the heading of each part, the steps, "Why choose us" and the bottom box.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {/* ---------- HERO ---------- */}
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
          {input("hero_badge", "Small label", { max: 40, placeholder: "Medical Consultation" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 100, placeholder: "Consult the right specialist,", optional: false })}
            {input("hero_highlight", "Coloured words (after the heading)", { max: 60, placeholder: "with expert guidance" })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, rows: 3, placeholder: "We help you understand your condition, choose the best doctor and hospital..." })}
          <Field label="Check points" optional hint={`Small ticks under the text. Up to ${limits.max_trust_points}. Press Enter to add.`} error={listError(errors, "trust_points")}>
            <ChipList items={settings.trust_points} onChange={(v) => set("trust_points", v)} max={limits.max_trust_points} maxLength={60} placeholder="e.g. Experienced specialists" />
          </Field>
          <div className="bna-row">
            {input("hero_btn_label", "Button 1 text", { max: 30, placeholder: "Book Appointment", hint: "Green button. Empty = hidden." })}
            {linkInput("hero_btn_link", "Button 1 link", "/services/doctor-appointment")}
          </div>
          <div className="bna-row">
            {input("hero_btn2_label", "Button 2 text", { max: 30, placeholder: "Try Online Consultation", hint: "Outline button. Empty = hidden." })}
            {linkInput("hero_btn2_link", "Button 2 link", "/services/tele-consultation")}
          </div>
        </section>

        {/* ---------- FORM ---------- */}
        <section className="aba-group">
          <h4>Call-back form (next to the top text)</h4>
          <div className="bna-row">
            {input("form_title", "Form heading", { max: 80, placeholder: "Request a free consultation" })}
            {input("form_text", "Form text", { max: 200, placeholder: "Share a few details and we will call you back." })}
          </div>
          <Field label="Specialty list" hint={`The choices in "Specialty Needed". Up to ${limits.max_specialties}. Keep "Other / Not sure" at the end.`} error={listError(errors, "specialties")}>
            <ChipList items={settings.specialties} onChange={(v) => set("specialties", v)} max={limits.max_specialties} maxLength={60} placeholder="e.g. Cardiology" icon="doctor" />
          </Field>
        </section>

        {/* ---------- OFFERS + STEPS HEADINGS ---------- */}
        <section className="aba-group">
          <h4>"What we offer" part</h4>
          <div className="bna-row">
            {input("offers_label", "Small label", { max: 40, placeholder: "What We Offer" })}
            {input("offers_title", "Heading", { max: 120, placeholder: "Everything you need before and after your consultation" })}
          </div>
          {input("offers_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "From understanding your reports to follow-up care..." })}
        </section>

        <section className="aba-group">
          <h4>"How it works" part</h4>
          <div className="bna-row">
            {input("steps_label", "Small label", { max: 40, placeholder: "How It Works" })}
            {input("steps_title", "Heading", { max: 120, placeholder: "Your consultation in 5 simple steps" })}
          </div>

          <div className={`bna-field ${listError(errors, "steps") ? "has-error" : ""}`}>
            <span className="bna-label">
              Steps <span className="bna-optional">(optional)</span>
            </span>
            <div className="bna-rows">
              {steps.map((s, i) => (
                <div key={i} className="bna-line mca-step-line">
                  <span className="mca-step-no">{i + 1}</span>
                  <Field label="Title" error={errors[`steps.${i}.title`]}>
                    <input value={s.title} maxLength={50} onChange={(e) => setStep(i, "title", e.target.value)} placeholder="Share Your Case" />
                  </Field>
                  <Field label="Text" error={errors[`steps.${i}.text`]}>
                    <input value={s.text} maxLength={160} onChange={(e) => setStep(i, "text", e.target.value)} placeholder="Tell us about your condition and send your medical reports." />
                  </Field>
                  <div className="mca-step-tools">
                    <button type="button" className="bna-remove" onClick={() => set("steps", moveItem(steps, i, i - 1))} disabled={i === 0} aria-label={`Move step ${i + 1} up`}>
                      <Icon name="up" size={16} />
                    </button>
                    <button type="button" className="bna-remove" onClick={() => set("steps", steps.filter((_, j) => j !== i))} aria-label={`Remove step ${i + 1}`}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="bna-add-row">
              <button type="button" className="bna-add" onClick={() => set("steps", steps.concat({ title: "", text: "" }))} disabled={steps.length >= limits.max_steps}>
                <Icon name="plus" size={16} /> Add step
              </button>
              <small className="bna-count">
                {steps.length}/{limits.max_steps}
                {steps.length >= limits.max_steps && " · limit reached"}
              </small>
            </div>
            {listError(errors, "steps") && !Object.keys(errors).some((k) => /^steps\.\d+\.(title|text)$/.test(k) && errors[k]) && <em>{listError(errors, "steps")}</em>}
          </div>
        </section>

        {/* ---------- WHY US ---------- */}
        <section className="aba-group">
          <h4>"Why choose us" part</h4>
          <div className="mca-why">
            <div className="mca-why-fields">
              <div className="bna-row">
                {input("why_label", "Small label", { max: 40, placeholder: "Why Choose Us" })}
                {input("why_title", "Heading", { max: 120, placeholder: "A simple, caring path to the right treatment" })}
              </div>
              {input("why_text", "Short text", { max: 500, textarea: true, rows: 3, placeholder: "Finding the right doctor can feel confusing and stressful..." })}
              <Field label="Check points" optional hint={`Up to ${limits.max_why_points}. Press Enter to add.`} error={listError(errors, "why_points")}>
                <ChipList items={settings.why_points} onChange={(v) => set("why_points", v)} max={limits.max_why_points} maxLength={80} placeholder="e.g. Guidance in your own language" />
              </Field>
              <div className="bna-row">
                {input("why_card_title", "Small box on the photo", { max: 40, placeholder: "One team", hint: "Empty = hidden." })}
                {input("why_card_text", "Box text", { max: 60, placeholder: "from first call to follow-up" })}
              </div>
            </div>
            <div className="mca-why-images">
              {imageField("why_image", "Big photo", "Without a photo, the website shows its own picture.", true)}
              {imageField("why_inset_image", "Small photo (on the corner)", "Optional small photo.", false)}
            </div>
          </div>
        </section>

        <section className="aba-group">
          <h4>FAQ part</h4>
          <div className="bna-row">
            {input("faq_label", "Small label", { max: 40, placeholder: "FAQ" })}
            {input("faq_title", "Heading", { max: 100, placeholder: "Common questions" })}
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="aba-group">
          <h4>Box at the bottom of the page</h4>
          <p className="mca-group-hint">Leave the heading, text and both buttons empty to hide this box.</p>
          {input("cta_title", "Heading", { max: 100, placeholder: "Ready to talk to a specialist?" })}
          {input("cta_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Book your consultation today and take the first step..." })}
          <div className="bna-row">
            {input("cta_btn_label", "Button 1 text", { max: 30, placeholder: "Book Appointment", hint: "White button. Empty = hidden." })}
            {linkInput("cta_btn_link", "Button 1 link", "/services/doctor-appointment")}
          </div>
          <div className="bna-row">
            {input("cta_btn2_label", "Button 2 text", { max: 30, placeholder: "Contact Us", hint: "Outline button. Empty = hidden." })}
            {linkInput("cta_btn2_link", "Button 2 link", "/contact")}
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
   LIST CARD (highlight / service / FAQ) - on/off, order, edit, delete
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

/* ---------- Highlight / "What we offer" form ---------- */
const ITEM_KINDS = {
  highlight: { titleMax: 40, textMax: 160, one: "highlight", icon: "doctor", title: "Right Specialist", text: "We match your condition with doctors who have the right experience." },
  offer: { titleMax: 60, textMax: 250, one: "service", icon: "file", title: "Case Review", text: "Our team studies your reports and history..." },
};

const ItemForm = ({ item, api, onClose, onSaved, icons, kind }) => {
  const k = ITEM_KINDS[kind];
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { icon: item.icon || k.icon, title: item.title, text: str(item.text), is_active: item.is_active } : { icon: k.icon, title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = `Write a title, like "${k.title}".`;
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
    <FormShell title={f.isNew ? `Add a ${k.one}` : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel={`Add ${k.one}`}>
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={k.titleMax} onChange={(e) => f.set("title", e.target.value)} placeholder={k.title} autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={k.textMax} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder={k.text} />
        <small className="bna-count">
          {f.form.text.length}/{k.textMax}
        </small>
      </Field>
      <IconPicker icons={icons} value={f.form.icon} onChange={(v) => f.set("icon", v)} error={f.errors.icon} />
    </FormShell>
  );
};

/* ---------- FAQ form ---------- */
const FaqForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { question: item.question, answer: str(item.answer), is_active: item.is_active } : { question: "", answer: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.question.trim()) out.question = "Write the question.";
      if (!v.answer.trim()) out.answer = "Write the answer.";
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("question", v.question.trim());
      fd.append("answer", v.answer.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a question" : "Edit question"} f={f} onClose={onClose} submitLabel="Add question">
      <Field label="Question" error={f.errors.question}>
        <input value={f.form.question} maxLength={200} onChange={(e) => f.set("question", e.target.value)} placeholder="Do I need to travel for a consultation?" autoFocus />
      </Field>
      <Field label="Answer" error={f.errors.answer}>
        <textarea rows={5} maxLength={1000} value={f.form.answer} onChange={(e) => f.set("answer", e.target.value)} placeholder="Not always. You can start with an online review..." />
        <small className="bna-count">{f.form.answer.length}/1000</small>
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


export default MedicalConsultationAdmin;