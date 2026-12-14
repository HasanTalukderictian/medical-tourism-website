import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/AirAmbulanceAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   MEDICAL SERVICES > AIR AMBULANCE   (/admin/medical-services/air-ambulance)
   Rakhbe: tomar purono AdminAirAmbulance placeholder file er jaygay
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-", Consultation er "mca-" ar nijer "aaa-" class

   Laravel API (/api/admin/air-ambulance ...):
   GET    /                                       page er lekha + services + benefits + steps + notun request koyta + limits
   PUT    /settings                               page er lekha + hero chobi (multipart)
   GET    /requests?status=&urgency=&q=&page=     website er request
   GET    /requests/export?status=&urgency=&q=    Excel download er jonno shob request
   PUT/DELETE /requests/{id}
   POST/PUT/DELETE /services|benefits|steps       ... /{list}/reorder
   ===================================================== */

const BASE = "/admin/air-ambulance";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const airApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  services: listApi("services"),
  benefits: listApi("benefits"),
  steps: listApi("steps"),
  requests: {
    list: (params) => apiRequest(`${BASE}/requests?${params}`),
    exportAll: (params) => apiRequest(`${BASE}/requests/export?${params}`),
    update: (id, fd) => apiRequest(`${BASE}/requests/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/requests/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_services: 8,
  max_service_points: 5,
  max_benefits: 9,
  max_steps: 6,
  max_hero_points: 5,
  max_cities: 30,
  image_max_kb: 4096,
  images: {
    hero_image: { min_width: 800, min_height: 600 },
  },
};

const TEXT_KEYS = [
  "hotline",
  "hero_badge", "hero_title", "hero_highlight", "hero_text",
  "hero_btn_label", "hero_call_label", "hero_card_title", "hero_card_text",
  "alert_title", "alert_text",
  "services_label", "services_title", "services_text",
  "benefits_label", "benefits_title",
  "request_label", "request_title", "request_text", "form_title",
  "cta_title", "cta_text", "cta_call_label", "cta_btn2_label", "cta_btn2_link",
];

const LIST_KEYS = ["hero_points", "cities"];
const IMAGE_KEYS = ["hero_image"];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {
  hero_points: [],
  cities: [],
  hero_image_url: "",
});

/* Server er moto */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,24}$/;

const STATUSES = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const URGENCIES = [
  { key: "emergency", label: "Emergency" },
  { key: "48h", label: "Within 48 hours" },
  { key: "planned", label: "Planned" },
];

const ICON_LABELS = {
  plane: "Plane",
  pin: "Location",
  bed: "Stretcher",
  pulse: "Medical",
  clock: "Time",
  doc: "Papers",
  wallet: "Price",
  users: "Family",
  phone: "Phone",
  check: "Tick",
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
  /* website er icon (service + "why choose us") */
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  bed: <><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="1.8" /></>,
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1" fill="currentColor" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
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
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  note: <><path d="M5 3h10l4 4v14H5z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
  excel: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9.5 12.5l5 5M14.5 12.5l-5 5" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  route: <><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16" /></>,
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
  LIST_KEYS.forEach((k) => {
    out[k] = strList(src[k]);
  });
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

const labelOf = (listOfItems, key) => {
  const s = listOfItems.find((x) => x.key === key);
  return s ? s.label : key;
};
const statusLabel = (key) => labelOf(STATUSES, key);
const urgencyLabel = (key) => labelOf(URGENCIES, key);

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

const EXCEL_HEAD = ["#", "Ref", "Patient", "Phone", "From", "To", "Service", "Urgency", "Patient condition", "Status", "Note", "Last changed by", "Sent at"];

const buildCsv = (rows) => {
  const lines = [EXCEL_HEAD.map(csvCell).join(",")];
  rows.forEach((x, i) => {
    lines.push(
      [
        csvCell(i + 1),
        csvCell(x.ref_code),
        csvCell(x.name),
        csvPhone(x.phone),
        csvCell(x.from_location),
        csvCell(x.to_location),
        csvCell(x.service || "Not sure"),
        csvCell(urgencyLabel(x.urgency)),
        csvCell(x.notes),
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
const AirAmbulanceAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [services, setServices] = useState([]);
  const [benefits, setBenefits] = useState([]);
  const [steps, setSteps] = useState([]);
  const [icons, setIcons] = useState(DEFAULT_ICONS);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [newCount, setNewCount] = useState(0);
  const [showRequests, setShowRequests] = useState(false); // shuru te lukano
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
      const res = await airApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setServices(Array.isArray(data.services) ? data.services : []);
      setBenefits(Array.isArray(data.benefits) ? data.benefits : []);
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      setNewCount(Number(data.new_requests) || 0);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      const l = data.limits || {};
      setLimits({ ...DEFAULT_LIMITS, ...l, images: { ...DEFAULT_LIMITS.images, ...(l.images || {}) } });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Air Ambulance API is not ready on the server yet (/api/admin/air-ambulance)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Air Ambulance...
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
    <div className="bna ofa aba mca aaa">
      {!saved.hotline && (
        <div className="bna-banner bna-banner--error aaa-warn" role="alert">
          <Icon name="phone" />
          <span>Add the emergency phone number in "Page text & photo" below. Without it, the website hides the "Call Now" buttons.</span>
        </div>
      )}

      {showRequests ? (
        <RequestsCard newCount={newCount} setNewCount={setNewCount} notify={notify} onHide={() => setShowRequests(false)} />
      ) : (
        <section className="bna-card mca-req-closed">
          <header className="bna-card-head">
            <span className="bna-card-icon bna-card-icon--red">
              <Icon name="plane" size={22} />
            </span>
            <div className="bna-card-title">
              <h3>
                Air ambulance requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
              </h3>
              <p>Requests from the website are hidden. Click the button to see them or download them as Excel.</p>
            </div>
            <button type="button" className="bna-btn" onClick={() => setShowRequests(true)}>
              <Icon name="eye" size={16} /> Show requests
            </button>
          </header>
        </section>
      )}

      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} />

      <ListCard
        title="Services"
        subtitle={`${services.length} of ${limits.max_services} used · the cards under "${saved.services_title || "Choose the right way to travel"}". They also fill the "Service Type" list in the form.`}
        icon="plane"
        red
        addLabel="Add service"
        emptyTitle="Add the first service"
        emptyText='Like "International Transfer".'
        items={services}
        setItems={setServices}
        max={limits.max_services}
        api={airApi.services}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => (
          <div className="mca-item aaa-service">
            <span className="ofa-icon">
              <Icon name={x.icon || "plane"} size={18} />
            </span>
            <div>
              <strong>{x.title}</strong>
              {x.text && <p>{x.text}</p>}
              {Array.isArray(x.features) && x.features.length > 0 && (
                <ul className="aaa-points">
                  {x.features.map((f) => (
                    <li key={f}>
                      <Icon name="check" size={12} /> {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        renderForm={(props) => <ServiceForm {...props} icons={icons} maxPoints={limits.max_service_points} />}
      />

      <ListCard
        title="Why choose us"
        subtitle={`${benefits.length} of ${limits.max_benefits} used · the boxes under "${saved.benefits_title || "Care in the air, from start to finish"}". 3 or 6 look best.`}
        icon="star"
        addLabel="Add box"
        emptyTitle="Add the first box"
        emptyText='Like "Fast Response".'
        items={benefits}
        setItems={setBenefits}
        max={limits.max_benefits}
        api={airApi.benefits}
        nameOf={(x) => `"${x.title}"`}
        layout="cards"
        notify={notify}
        renderItem={(x) => (
          <div className="mca-item">
            <span className="ofa-icon">
              <Icon name={x.icon || "clock"} size={18} />
            </span>
            <div>
              <strong>{x.title}</strong>
              {x.text && <p>{x.text}</p>}
            </div>
          </div>
        )}
        renderForm={(props) => <BenefitForm {...props} icons={icons} />}
      />

      <ListCard
        title="Request steps"
        subtitle={`${steps.length} of ${limits.max_steps} used · the numbered steps next to the request form.`}
        icon="list"
        addLabel="Add step"
        emptyTitle="Add the first step"
        emptyText='Like "Contact Us".'
        items={steps}
        setItems={setSteps}
        max={limits.max_steps}
        api={airApi.steps}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => (
          <div className="mca-faq">
            <strong>{x.title}</strong>
            {x.text && <p>{x.text}</p>}
          </div>
        )}
        renderForm={(props) => <StepForm {...props} />}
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
   WEBSITE THEKE ASHA AIR AMBULANCE REQUEST
   ===================================================== */
const RequestsCard = ({ newCount, setNewCount, notify, onHide }) => {
  const [tab, setTab] = useState("all");
  const [urgency, setUrgency] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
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

  const filterParams = () => {
    const params = new URLSearchParams();
    if (tab !== "all") params.set("status", tab);
    if (urgency !== "all") params.set("urgency", urgency);
    if (query) params.set("q", query);
    return params;
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const params = filterParams();
    params.set("page", String(page));
    airApi.requests
      .list(params.toString())
      .then((res) => {
        if (!alive) return;
        const data = (res && res.data) || {};
        const rows = Array.isArray(data.items) ? data.items : [];
        const m = data.meta || {};
        // Shesh page er shob muche gele ager page e jai
        if (!rows.length && page > 1 && m.last_page && page > m.last_page) {
          setPage(m.last_page);
          return;
        }
        setItems(rows);
        setMeta({ current_page: 1, last_page: 1, total: 0, per_page: 10, ...m });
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
  }, [tab, urgency, query, page, reloadKey]);

  const changeTab = (key) => {
    setTab(key);
    setPage(1);
  };

  const changeUrgency = (key) => {
    setUrgency(key);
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
      const res = await airApi.requests.update(item.id, fd);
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
      const res = await airApi.requests.remove(item.id);
      applyCounts(res.counts);
      setItems((l) => l.filter((x) => x.id !== item.id));
      setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
      notify(`Request ${item.ref_code} deleted.`);
      if (items.length === 1) setReloadKey((k) => k + 1);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const countOf = (key) => (counts ? Number(counts[key]) || 0 : null);

  /* Ekhon je tab + urgency + search ache, oi request gula Excel e */
  const exportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await airApi.requests.exportAll(filterParams().toString());
      const data = (res && res.data) || {};
      const rows = Array.isArray(data.items) ? data.items : [];
      if (!rows.length) {
        notify("There is no request to download.", "error");
      } else {
        const d = new Date();
        const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const part = [tab, urgency === "all" ? "" : urgency].filter((x) => x).join("-");
        downloadFile(buildCsv(rows), `air-ambulance-requests-${part}-${day}.csv`);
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
  const filtered = !!query || tab !== "all" || urgency !== "all";

  return (
    <section className="bna-card mca-requests">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="plane" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>
            Air ambulance requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
          </h3>
          <p>Sent from the "Air ambulance request" form on the website. Call the family, make the plan, then change the status. "Download Excel" saves the open tab.</p>
        </div>
        <div className="mca-head-actions">
          <button type="button" className="bna-btn mca-excel-btn" onClick={exportExcel} disabled={exporting || (counts !== null && countOf(tab) === 0)} title="Download the requests in this tab (and filter) as an Excel file">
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
          <div className="aaa-filters">
            <select className="aaa-filter" value={urgency} onChange={(e) => changeUrgency(e.target.value)} aria-label="Filter by urgency">
              <option value="all">Any urgency</option>
              {URGENCIES.map((u) => (
                <option key={u.key} value={u.key}>
                  {u.label}
                </option>
              ))}
            </select>
            <div className="ofa-search">
              <Icon name="search" size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, ref, city" aria-label="Search requests" />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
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
              <Icon name="plane" size={26} />
            </span>
            <strong>{query ? "No request matches your search" : filtered ? "No request in this filter" : "No requests yet"}</strong>
            <small>{filtered ? "Try another word, tab or urgency." : "When someone sends the form on the website, it shows up here."}</small>
          </div>
        )}

        {items.length > 0 && (
          <div className={`mca-req-list ${loading ? "is-loading" : ""}`}>
            {items.map((x) => (
              <article key={x.id} className={`mca-req mca-req--${x.status}`}>
                <div className="mca-req-main">
                  <div className="mca-req-who">
                    <span className="aaa-ref">{x.ref_code}</span>
                    <strong>{x.name}</strong>
                    <a href={`tel:${str(x.phone).replace(/[\s-]/g, "")}`} className="mca-req-phone">
                      <Icon name="phone" size={14} /> {x.phone}
                    </a>
                  </div>
                  <div className="mca-req-facts">
                    <span className={`aaa-urgency aaa-urgency--${x.urgency}`}>
                      <Icon name="clock" size={14} /> {urgencyLabel(x.urgency)}
                    </span>
                    <span className="aaa-route">
                      <Icon name="route" size={14} /> {x.from_location} → {x.to_location}
                    </span>
                    <span>
                      <Icon name="plane" size={14} /> {x.service || "Not sure, advise me"}
                    </span>
                  </div>
                  {x.notes && <p className="aaa-notes">"{x.notes}"</p>}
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
                    aria-label={`Status of ${x.ref_code}`}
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
              The request <strong>{deleting.ref_code}</strong> for <strong>{deleting.name}</strong> ({deleting.phone}) will be deleted. This cannot be undone. To keep it, mark it as "Cancelled" instead.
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
    <Modal title={`${item.ref_code} · ${item.name}`} onClose={busy ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        <div className="mca-req-summary">
          <span>
            <Icon name="phone" size={14} /> {item.phone}
          </span>
          <span>
            <Icon name="clock" size={14} /> {urgencyLabel(item.urgency)}
          </span>
          <span>
            <Icon name="route" size={14} /> {item.from_location} → {item.to_location}
          </span>
          <span>
            <Icon name="plane" size={14} /> {item.service || "Not sure, advise me"}
          </span>
        </div>
        {item.notes && <p className="aaa-notes">"{item.notes}"</p>}
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note for your team" optional error={error} hint="Only admins see this. Like the flight plan, quote and time.">
          <textarea rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Quote sent. Flight on Friday morning, 1 companion." autoFocus />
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
   PAGE ER LEKHA (hotline, hero + chobi, emergency box, part er heading, form, CTA)
   ===================================================== */
const NO_FILES = { hero_image: null };
const NO_REMOVES = { hero_image: false };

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
    const phone = settings.hotline.trim();
    if (!phone) out.hotline = "Write the emergency phone number.";
    else if (!PHONE_RE.test(phone)) out.hotline = "Write a valid phone number, like +880 1XXX-XXXXXX.";
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    const label = settings.cta_btn2_label.trim();
    const link = settings.cta_btn2_link.trim();
    if (label && !link) out.cta_btn2_link = "Add a link for this button, like /contact.";
    else if (link && !LINK_RE.test(link)) out.cta_btn2_link = "Use a page link like /contact, or a full link starting with https://";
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
    LIST_KEYS.forEach((k) => fd.append(k, JSON.stringify(settings[k])));
    IMAGE_KEYS.forEach((k) => {
      if (files[k]) fd.append(k, files[k]);
      else if (removes[k]) fd.append(`remove_${k}`, "1");
    });
    try {
      const res = await airApi.saveSettings(fd);
      onSaved(res.data);
      setFiles(NO_FILES);
      setRemoves(NO_REMOVES);
      notify("Air Ambulance page saved.");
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

  const heroRule = limits.images.hero_image || DEFAULT_LIMITS.images.hero_image;

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text & photo</h3>
          <p>The emergency number, the top of the page, the headings, the request form and the box at the bottom.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {/* ---------- HOTLINE ---------- */}
        <section className="aba-group">
          <h4>Emergency phone number</h4>
          <p className="mca-group-hint">Every "Call Now" button and the red emergency box use this number.</p>
          <div className="bna-row">
            <Field label="Phone number" error={errors.hotline} hint="With country code, like +880 1XXX-XXXXXX.">
              <div className="bna-icon-input">
                <Icon name="phone" size={16} />
                <input value={settings.hotline} maxLength={30} onChange={(e) => set("hotline", e.target.value)} placeholder="+880 1XXX-XXXXXX" inputMode="tel" />
              </div>
            </Field>
            <div className="aaa-spacer" aria-hidden="true" />
          </div>
        </section>

        {/* ---------- HERO ---------- */}
        <section className="aba-group">
          <h4>Top of the page</h4>
          <div className="mca-why">
            <div className="mca-why-fields">
              {input("hero_badge", "Small label above the heading", { max: 40, placeholder: "Air Ambulance" })}
              <div className="bna-row">
                {input("hero_title", "Heading", { max: 100, placeholder: "Safe medical flights,", optional: false })}
                {input("hero_highlight", "Coloured words (after the heading)", { max: 80, placeholder: "when every minute counts" })}
              </div>
              {input("hero_text", "Short text", { max: 400, textarea: true, rows: 3, placeholder: "We arrange fast, fully equipped air transfers..." })}
              <Field label="Check points" optional hint={`Small ticks under the text. Up to ${limits.max_hero_points}. Press Enter to add.`} error={listError(errors, "hero_points")}>
                <ChipList items={settings.hero_points} onChange={(v) => set("hero_points", v)} max={limits.max_hero_points} maxLength={60} placeholder="e.g. Available 24 hours, 7 days a week" />
              </Field>
            </div>
            <div className="mca-why-images">
              <ImageField
                label="Photo"
                emptyText="Without a photo, the website shows its own picture."
                wide
                url={settings.hero_image_url}
                file={files.hero_image}
                removed={removes.hero_image}
                error={errors.hero_image}
                hint={`JPG, PNG or WEBP · at least ${heroRule.min_width} x ${heroRule.min_height} px · up to ${sizeText(limits.image_max_kb)}`}
                onPick={(f) => pickImage("hero_image", f)}
                onUndo={() => setFiles((f) => ({ ...f, hero_image: null }))}
                onRemove={(v) => setRemoves((r) => ({ ...r, hero_image: v }))}
              />
            </div>
          </div>
          <div className="bna-row">
            {input("hero_btn_label", "Green button text", { max: 30, placeholder: "Request Air Ambulance", hint: "Goes down to the request form. Empty = hidden." })}
            {input("hero_call_label", "Call button text", { max: 30, placeholder: "Call Now", hint: "Calls the emergency number. Empty = hidden." })}
          </div>
          <div className="bna-row">
            {input("hero_card_title", "Floating card title", { max: 40, placeholder: "24/7 Emergency", hint: "The small card on the photo. Empty = hidden." })}
            {input("hero_card_text", "Floating card text", { max: 60, placeholder: "Always ready to fly" })}
          </div>
        </section>

        {/* ---------- ALERT ---------- */}
        <section className="aba-group">
          <h4>Red emergency box</h4>
          <p className="mca-group-hint">The box under the top part, with the phone number on the right. Leave both empty to hide it.</p>
          <div className="bna-row">
            {input("alert_title", "Heading", { max: 80, placeholder: "In an emergency, call us first" })}
            {input("alert_text", "Text", { max: 200, placeholder: "Our team answers around the clock..." })}
          </div>
        </section>

        {/* ---------- HEADINGS ---------- */}
        <section className="aba-group">
          <h4>"Our Services" part heading</h4>
          <p className="mca-group-hint">The service cards themselves are in the "Services" card below.</p>
          <div className="bna-row">
            {input("services_label", "Small label", { max: 40, placeholder: "Our Services" })}
            {input("services_title", "Heading", { max: 120, placeholder: "Choose the right way to travel" })}
          </div>
          {input("services_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Tap an option to start your request..." })}
        </section>

        <section className="aba-group">
          <h4>"Why Choose Us" part heading</h4>
          <p className="mca-group-hint">The boxes themselves are in the "Why choose us" card below.</p>
          <div className="bna-row">
            {input("benefits_label", "Small label", { max: 40, placeholder: "Why Choose Us" })}
            {input("benefits_title", "Heading", { max: 120, placeholder: "Care in the air, from start to finish" })}
          </div>
        </section>

        {/* ---------- REQUEST FORM ---------- */}
        <section className="aba-group">
          <h4>Request form part</h4>
          <p className="mca-group-hint">The numbered steps are in the "Request steps" card below. The "Service Type" list comes from the "Services" card.</p>
          <div className="bna-row">
            {input("request_label", "Small label", { max: 40, placeholder: "Request a Flight" })}
            {input("request_title", "Heading", { max: 120, placeholder: "Tell us about the patient" })}
          </div>
          {input("request_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Share a few details and our medical team will call you..." })}
          {input("form_title", "Form title", { max: 80, placeholder: "Air ambulance request" })}
          <Field label="City suggestions" optional hint={`Shown while typing the pick-up city and destination. Up to ${limits.max_cities}. Press Enter to add.`} error={listError(errors, "cities")}>
            <ChipList items={settings.cities} onChange={(v) => set("cities", v)} max={limits.max_cities} maxLength={40} placeholder="e.g. Chennai" icon="pin" />
          </Field>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="aba-group">
          <h4>Green box at the bottom of the page</h4>
          <p className="mca-group-hint">Leave the heading, text and both buttons empty to hide this box.</p>
          <div className="bna-row">
            {input("cta_title", "Heading", { max: 120, placeholder: "Need a medical flight right now?" })}
            {input("cta_call_label", "Call button text", { max: 30, placeholder: "Call Now", hint: "Calls the emergency number. Empty = hidden." })}
          </div>
          {input("cta_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Call us any time..." })}
          <div className="bna-row">
            {input("cta_btn2_label", "Button 2 text", { max: 30, placeholder: "Contact Us", hint: "Outline button. Empty = hidden." })}
            <Field label="Button 2 link" optional error={errors.cta_btn2_link} hint="A page like /contact, a part like #aa-request, or https://...">
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={settings.cta_btn2_link} maxLength={255} onChange={(e) => set("cta_btn2_link", e.target.value)} placeholder="/contact" />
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
   LIST CARD (service / why choose us / step) - on/off, order, edit, delete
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

/* ---------- Service form (icon + choto point) ---------- */
const ServiceForm = ({ item, api, onClose, onSaved, icons, maxPoints }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item
      ? { icon: item.icon || "plane", title: item.title, text: str(item.text), features: strList(item.features), is_active: item.is_active }
      : { icon: "plane", title: "", text: "", features: [], is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write a title, like "International Transfer".';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("icon", v.icon);
      fd.append("title", v.title.trim());
      fd.append("text", v.text.trim());
      fd.append("features", JSON.stringify(v.features));
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a service" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add service">
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={50} onChange={(e) => f.set("title", e.target.value)} placeholder="International Transfer" autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={250} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder="A fully equipped aircraft takes you from your home country to the hospital abroad." />
        <small className="bna-count">{f.form.text.length}/250</small>
      </Field>
      <Field label="Points" optional hint={`Small ticks on the card. Up to ${maxPoints}. Press Enter to add.`} error={listError(f.errors, "features")}>
        <ChipList items={f.form.features} onChange={(v) => f.set("features", v)} max={maxPoints} maxLength={60} placeholder="e.g. ICU-level equipment" />
      </Field>
      <IconPicker icons={icons} value={f.form.icon} onChange={(v) => f.set("icon", v)} error={f.errors.icon} />
    </FormShell>
  );
};

/* ---------- "Why choose us" box form ---------- */
const BenefitForm = ({ item, api, onClose, onSaved, icons }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { icon: item.icon || "clock", title: item.title, text: str(item.text), is_active: item.is_active } : { icon: "clock", title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write a title, like "Fast Response".';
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
    <FormShell title={f.isNew ? "Add a box" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add box">
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={50} onChange={(e) => f.set("title", e.target.value)} placeholder="Fast Response" autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={200} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder="We start arranging your flight as soon as you contact us, day or night." />
        <small className="bna-count">{f.form.text.length}/200</small>
      </Field>
      <IconPicker icons={icons} value={f.form.icon} onChange={(v) => f.set("icon", v)} error={f.errors.icon} />
    </FormShell>
  );
};

/* ---------- Request step form ---------- */
const StepForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { title: item.title, text: str(item.text), is_active: item.is_active } : { title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write a title, like "Contact Us".';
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
    <FormShell title={f.isNew ? "Add a step" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add step">
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={60} onChange={(e) => f.set("title", e.target.value)} placeholder="Contact Us" autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={200} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} placeholder="Share the patient's condition, location, and destination hospital." />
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


export default AirAmbulanceAdmin;