import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/MedicineAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   MEDICAL SERVICES > MEDICINE (Overseas Pharmacy)   (/admin/medical-services/medicine)
   Rakhbe: tomar purono MedicineAdmin placeholder file er jaygay
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-", Consultation er "mca-" ar nijer "mda-" class

   Laravel API (/api/admin/medicine ...):
   GET    /                                        page er lekha + pillars + steps + categories + notun request koyta + limits
   PUT    /settings                                page er lekha
   GET    /requests?status=&urgency=&q=&page=      website er request
   GET    /requests/export?status=&urgency=&q=     Excel download er jonno shob request
   GET    /requests/{id}/files/{index}/link        prescription dekhar 5 minute er link
   PUT/DELETE /requests/{id}
   POST/PUT/DELETE /pillars|steps|categories       ... /{list}/reorder
   ===================================================== */

const BASE = "/admin/medicine";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const medApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  pillars: listApi("pillars"),
  steps: listApi("steps"),
  categories: listApi("categories"),
  requests: {
    list: (params) => apiRequest(`${BASE}/requests?${params}`),
    exportAll: (params) => apiRequest(`${BASE}/requests/export?${params}`),
    fileLink: (id, index) => apiRequest(`${BASE}/requests/${id}/files/${index}/link`),
    update: (id, fd) => apiRequest(`${BASE}/requests/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/requests/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  lists: {
    hero_points: { max: 6, length: 40 },
    track_steps: { max: 6, length: 50 },
    request_points: { max: 5, length: 50 },
    notice_points: { max: 6, length: 200 },
  },
  pillars: { max: 6, title: 80, text: 250 },
  steps: { max: 6, title: 50, text: 200 },
  categories: { max: 12, title: 50, text: 120 },
};

const TEXT_KEYS = [
  "hotline", "whatsapp",
  "hero_badge", "hero_title", "hero_highlight", "hero_text", "hero_btn_label", "hero_wa_label",
  "track_code", "track_temp", "track_from", "track_from_text", "track_to", "track_to_text",
  "pillars_label", "pillars_title", "pillars_text",
  "steps_label", "steps_title", "steps_text",
  "cats_label", "cats_title", "cats_text", "cats_note",
  "request_label", "request_title", "request_text", "call_label", "form_note",
  "notice_title",
];

const LIST_KEYS = ["hero_points", "track_steps", "request_points", "notice_points"];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {
  hero_points: [],
  track_steps: [],
  request_points: [],
  notice_points: [],
  track_show: true,
  track_done: 0,
});

/* Server er moto */
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,24}$/;

const STATUSES = [
  { key: "new", label: "New" },
  { key: "quoted", label: "Quote sent" },
  { key: "ordered", label: "Ordered" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

const URGENCIES = [
  { key: "regular", label: "Regular" },
  { key: "urgent", label: "Urgent" },
];

const ICON_LABELS = {
  shield: "Shield",
  rx: "Prescription",
  snow: "Cold",
  stamp: "Customs",
  upload: "Upload",
  store: "Pharmacy",
  home: "Home",
  ribbon: "Cancer",
  kidney: "Kidney",
  syringe: "Injection",
  dna: "DNA",
  heart: "Heart",
  brain: "Brain",
  baby: "Baby",
  liver: "Liver",
  pill: "Pill",
  plane: "Plane",
  thermo: "Temperature",
  clock: "Time",
  file: "Paper",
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
  /* website er icon */
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  rx: <path d="M6 4h5a3 3 0 0 1 0 6H6V4zM6 10v10M10 10l8 10M18 13l-6 7" />,
  snow: <><path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11" /><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" /></>,
  stamp: <><path d="M9 3h6l-1 7h4a2 2 0 0 1 2 2v2H4v-2a2 2 0 0 1 2-2h4z" /><path d="M5 18h14M7 21h10" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  store: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11z" /><path d="M5 13v8h14v-8M10 21v-5h4v5" /></>,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
  ribbon: <><path d="M12 3a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4z" /><path d="M10 13l-4 8 3-1 1.5 2.5L13 15M14 13l4 8-3-1-1.5 2.5L11 15" /></>,
  kidney: <><path d="M9 4C5.5 4 4 7 4 11s1.5 8 5 8c2 0 3-1.5 3-3.5 0-1.5-1-2.5-1-4.5s1-3 1-4.5C12 5 11 4 9 4z" /><path d="M15 4c3.5 0 5 3 5 7s-1.5 8-5 8" /></>,
  syringe: <path d="M18 2l4 4M20 4l-9.5 9.5M14 4l6 6M8.5 11.5l4 4M11 9l-7 7v4h4l7-7" />,
  dna: <><path d="M7 3c0 6 10 6 10 12s-10 3-10 6M17 3c0 6-10 6-10 12" /><path d="M8 7h8M8 17h8" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  brain: <><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z" /></>,
  baby: <><circle cx="12" cy="8" r="4" /><path d="M6 21c0-3.3 2.7-6 6-6s6 2.7 6 6" /></>,
  liver: <path d="M3 9c0-3 3-5 8-5s10 1 10 5c0 5-6 11-10 11-2 0-2-3-4-4S3 13 3 9z" />,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  thermo: <><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z" /><path d="M12 9v7" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  /* admin er icon */
  wa: <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  doctor: <><circle cx="12" cy="7" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7M12 14v4M10 16h4" /></>,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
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
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  note: <><path d="M5 3h10l4 4v14H5z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
  excel: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9.5 12.5l5 5M14.5 12.5l-5 5" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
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

/* "notice_points.1" er moto error -> list er error */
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
  out.track_show = src.track_show === undefined ? true : !!src.track_show;
  out.track_done = Number(src.track_done) || 0;
  return out;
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

/* 2048 -> "2 KB" */
const fileSize = (bytes) => {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
};

const labelOf = (listOfItems, key) => {
  const s = listOfItems.find((x) => x.key === key);
  return s ? s.label : key;
};
const statusLabel = (key) => labelOf(STATUSES, key);
const urgencyLabel = (key) => labelOf(URGENCIES, key);

/* [{name, qty}] -> "Drug 150 mg x 30; Other x 10" */
const medicineText = (list) =>
  (Array.isArray(list) ? list : [])
    .map((m) => (m.qty ? `${m.name} x ${m.qty}` : m.name))
    .join("; ");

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

const EXCEL_HEAD = ["#", "Ref", "Patient", "Phone", "Email", "District", "Medicines", "Prescription files", "Doctor / hospital", "Urgency", "Patient notes", "Status", "Note", "Last changed by", "Sent at"];

const buildCsv = (rows) => {
  const lines = [EXCEL_HEAD.map(csvCell).join(",")];
  rows.forEach((x, i) => {
    lines.push(
      [
        csvCell(i + 1),
        csvCell(x.ref_code),
        csvCell(x.name),
        csvPhone(x.phone),
        csvCell(x.email),
        csvCell(x.district),
        csvCell(medicineText(x.medicines)),
        csvCell(Array.isArray(x.files) ? x.files.length : 0),
        csvCell(x.doctor),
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
const MedicineAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [pillars, setPillars] = useState([]);
  const [steps, setSteps] = useState([]);
  const [categories, setCategories] = useState([]);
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
      const res = await medApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setPillars(Array.isArray(data.pillars) ? data.pillars : []);
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setNewCount(Number(data.new_requests) || 0);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      const l = data.limits || {};
      setLimits({
        lists: { ...DEFAULT_LIMITS.lists, ...(l.lists || {}) },
        pillars: { ...DEFAULT_LIMITS.pillars, ...(l.pillars || {}) },
        steps: { ...DEFAULT_LIMITS.steps, ...(l.steps || {}) },
        categories: { ...DEFAULT_LIMITS.categories, ...(l.categories || {}) },
      });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Medicine API is not ready on the server yet (/api/admin/medicine)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Medicine...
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

  const itemView = (x, fallbackIcon) => (
    <div className="mca-item">
      <span className="ofa-icon">
        <Icon name={x.icon || fallbackIcon} size={18} />
      </span>
      <div>
        <strong>{x.title}</strong>
        {x.text && <p>{x.text}</p>}
      </div>
    </div>
  );

  return (
    <div className="bna ofa aba mca mda">
      {(!saved.hotline || !saved.whatsapp) && (
        <div className="bna-banner bna-banner--error mda-warn" role="alert">
          <Icon name="phone" />
          <span>
            Add the {!saved.hotline && !saved.whatsapp ? "phone and WhatsApp numbers" : !saved.hotline ? "phone number" : "WhatsApp number"} in "Page text" below. Until then, the website hides those buttons.
          </span>
        </div>
      )}

      {showRequests ? (
        <RequestsCard newCount={newCount} setNewCount={setNewCount} notify={notify} onHide={() => setShowRequests(false)} />
      ) : (
        <section className="bna-card mca-req-closed">
          <header className="bna-card-head">
            <span className="bna-card-icon bna-card-icon--red">
              <Icon name="pill" size={22} />
            </span>
            <div className="bna-card-title">
              <h3>
                Medicine requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
              </h3>
              <p>Requests and prescriptions from the website are hidden. Click the button to see them or download them as Excel.</p>
            </div>
            <button type="button" className="bna-btn" onClick={() => setShowRequests(true)}>
              <Icon name="eye" size={16} /> Show requests
            </button>
          </header>
        </section>
      )}

      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} />

      <ListCard
        title="Why trust us"
        subtitle={`${pillars.length} of ${limits.pillars.max} used · the numbered cards under "${saved.pillars_title || "Safe, genuine and fully cleared"}". 4 look best.`}
        icon="shield"
        red
        addLabel="Add card"
        emptyTitle="Add the first card"
        emptyText='Like "100% Authentic & Verified Sourcing".'
        items={pillars}
        setItems={setPillars}
        max={limits.pillars.max}
        api={medApi.pillars}
        nameOf={(x) => `"${x.title}"`}
        layout="cards"
        notify={notify}
        renderItem={(x) => itemView(x, "shield")}
        renderForm={(props) => <ItemForm {...props} icons={icons} limit={limits.pillars} kind="card" example="100% Authentic & Verified Sourcing" defaultIcon="shield" />}
      />

      <ListCard
        title="How it works"
        subtitle={`${steps.length} of ${limits.steps.max} used · the numbered steps under "${saved.steps_title || "From prescription to your doorstep"}".`}
        icon="list"
        addLabel="Add step"
        emptyTitle="Add the first step"
        emptyText='Like "Upload prescription".'
        items={steps}
        setItems={setSteps}
        max={limits.steps.max}
        api={medApi.steps}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => itemView(x, "upload")}
        renderForm={(props) => <ItemForm {...props} icons={icons} limit={limits.steps} kind="step" example="Upload prescription" defaultIcon="upload" />}
      />

      <ListCard
        title="What we can source"
        subtitle={`${categories.length} of ${limits.categories.max} used · the medicine groups under "${saved.cats_title || "Specialised medicines, on valid prescription"}". 4 or 8 look best.`}
        icon="pill"
        addLabel="Add category"
        emptyTitle="Add the first category"
        emptyText='Like "Cancer medicines".'
        items={categories}
        setItems={setCategories}
        max={limits.categories.max}
        api={medApi.categories}
        nameOf={(x) => `"${x.title}"`}
        layout="cards"
        notify={notify}
        renderItem={(x) => itemView(x, "pill")}
        renderForm={(props) => <ItemForm {...props} icons={icons} limit={limits.categories} kind="category" example="Cancer medicines" defaultIcon="pill" />}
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
   WEBSITE THEKE ASHA MEDICINE REQUEST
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
    medApi.requests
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
      const res = await medApi.requests.update(item.id, fd);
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
      const res = await medApi.requests.remove(item.id);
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
      const res = await medApi.requests.exportAll(filterParams().toString());
      const data = (res && res.data) || {};
      const rows = Array.isArray(data.items) ? data.items : [];
      if (!rows.length) {
        notify("There is no request to download.", "error");
      } else {
        const d = new Date();
        const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const part = [tab, urgency === "all" ? "" : urgency].filter((x) => x).join("-");
        downloadFile(buildCsv(rows), `medicine-requests-${part}-${day}.csv`);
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
          <Icon name="pill" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>
            Medicine requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
          </h3>
          <p>Sent from the "Request a medicine" form on the website. Open the prescription, send the quote, then change the status. "Download Excel" saves the open tab.</p>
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
          <div className="mda-filters">
            <select className="mda-filter" value={urgency} onChange={(e) => changeUrgency(e.target.value)} aria-label="Filter by urgency">
              <option value="all">Any urgency</option>
              {URGENCIES.map((u) => (
                <option key={u.key} value={u.key}>
                  {u.label}
                </option>
              ))}
            </select>
            <div className="ofa-search">
              <Icon name="search" size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, ref, medicine" aria-label="Search requests" />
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
              <Icon name="pill" size={26} />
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
                    <span className="mda-ref">{x.ref_code}</span>
                    <strong>{x.name}</strong>
                    <a href={`tel:${str(x.phone).replace(/[\s-]/g, "")}`} className="mca-req-phone">
                      <Icon name="phone" size={14} /> {x.phone}
                    </a>
                  </div>
                  <div className="mca-req-facts">
                    <span className={`mda-urgency mda-urgency--${x.urgency}`}>
                      <Icon name="clock" size={14} /> {urgencyLabel(x.urgency)}
                    </span>
                    <span>
                      <Icon name="pin" size={14} /> {x.district}
                    </span>
                    {x.email && (
                      <a href={`mailto:${x.email}`}>
                        <Icon name="mail" size={14} /> {x.email}
                      </a>
                    )}
                    {x.doctor && (
                      <span>
                        <Icon name="doctor" size={14} /> {x.doctor}
                      </span>
                    )}
                  </div>
                  <MedicineList list={x.medicines} />
                  <FileList item={x} notify={notify} />
                  {x.notes && <p className="mda-notes">"{x.notes}"</p>}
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
              The request <strong>{deleting.ref_code}</strong> for <strong>{deleting.name}</strong> ({deleting.phone}) will be deleted. The prescription files are deleted too. This cannot be undone. To keep it, mark it as "Cancelled" instead.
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
            <Icon name="pin" size={14} /> {item.district}
          </span>
        </div>
        <MedicineList list={item.medicines} />
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note for your team" optional error={error} hint="Only admins see this. Like the quote, price and delivery date.">
          <textarea rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Quote sent on WhatsApp. Waiting for payment." autoFocus />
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


/* ---------- Request er medicine list ---------- */
const MedicineList = ({ list }) => {
  const rows = Array.isArray(list) ? list : [];
  if (!rows.length) return null;
  return (
    <ol className="mda-meds">
      {rows.map((m, i) => (
        <li key={`${m.name}-${i}`}>
          <Icon name="pill" size={13} />
          <span>{m.name}</span>
          {m.qty && <b>x {m.qty}</b>}
        </li>
      ))}
    </ol>
  );
};

/* ---------- Prescription file (click korle notun tab e khule) ---------- */
const FileList = ({ item, notify }) => {
  const [busy, setBusy] = useState(null);
  const files = Array.isArray(item.files) ? item.files : [];
  if (!files.length) return null;

  const open = async (f) => {
    if (busy !== null) return;
    // Age tab khuli (popup blocker jeno atkay na), link ashle oi tab e file dekhai
    const tab = window.open("", "_blank");
    setBusy(f.index);
    try {
      const res = await medApi.requests.fileLink(item.id, f.index);
      const url = res && res.data ? res.data.url : "";
      if (!url) throw new Error("Could not open the file.");
      if (tab) tab.location.href = url;
      else window.location.href = url;
    } catch (err) {
      if (tab) tab.close();
      notify(errorText(err), "error");
    }
    setBusy(null);
  };

  return (
    <div className="mda-files">
      {files.map((f) => (
        <button key={f.index} type="button" className="mda-file" onClick={() => open(f)} disabled={busy !== null} title="Open the prescription in a new tab">
          {busy === f.index ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name={f.type === "pdf" ? "file" : "image"} size={15} />}
          <span>{f.name}</span>
          <small>{fileSize(f.size)}</small>
        </button>
      ))}
    </div>
  );
};

/* =====================================================
   PAGE ER LEKHA (phone, hero, order card, heading, form, notice)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, onSaved, limits, notify }) => {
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

  // Step muchle "koyta shesh" o thik kori
  const setTrackSteps = (list) => {
    setSettings((s) => ({ ...s, track_steps: list, track_done: Math.min(s.track_done, list.length) }));
    clearError("track_steps");
  };

  const discard = () => {
    setSettings(saved);
    setErrors({});
  };

  const validate = () => {
    const out = {};
    const phone = settings.hotline.trim();
    if (!phone) out.hotline = "Write the pharmacist phone number.";
    else if (!PHONE_RE.test(phone)) out.hotline = "Write a valid phone number, like +880 1XXX-XXXXXX.";
    const wa = settings.whatsapp.trim();
    if (!wa) out.whatsapp = "Write the WhatsApp number.";
    else if (!PHONE_RE.test(wa)) out.whatsapp = "Write a valid WhatsApp number, like +880 1XXX-XXXXXX.";
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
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
    fd.append("track_show", settings.track_show ? "1" : "0");
    fd.append("track_done", String(settings.track_done));
    try {
      const res = await medApi.saveSettings(fd);
      onSaved(res.data);
      notify("Medicine page saved.");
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

  const chips = (key, label, hint, placeholder, onChange) => {
    const l = limits.lists[key] || DEFAULT_LIMITS.lists[key];
    return (
      <Field label={label} optional hint={`${hint} Up to ${l.max}. Press Enter to add.`} error={listError(errors, key)}>
        <ChipList items={settings[key]} onChange={onChange || ((v) => set(key, v))} max={l.max} maxLength={l.length} placeholder={placeholder} />
      </Field>
    );
  };

  const phoneInput = (key, label, icon, hint) => (
    <Field label={label} error={errors[key]} hint={hint}>
      <div className="bna-icon-input">
        <Icon name={icon} size={16} />
        <input value={settings[key]} maxLength={30} onChange={(e) => set(key, e.target.value)} placeholder="+880 1XXX-XXXXXX" inputMode="tel" />
      </div>
    </Field>
  );

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>The phone numbers, the top of the page, the order card, the headings, the request form and the notice at the bottom.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {/* ---------- CONTACT ---------- */}
        <section className="aba-group">
          <h4>Pharmacist contact</h4>
          <p className="mca-group-hint">The "Ask a Pharmacist" button opens WhatsApp. The phone number shows next to the request form.</p>
          <div className="bna-row">
            {phoneInput("hotline", "Phone number", "phone", "With country code, like +880 1XXX-XXXXXX.")}
            {phoneInput("whatsapp", "WhatsApp number", "wa", "The number that has WhatsApp. It can be the same.")}
          </div>
        </section>

        {/* ---------- HERO ---------- */}
        <section className="aba-group">
          <h4>Top of the page</h4>
          {input("hero_badge", "Small label above the heading", { max: 40, placeholder: "Overseas Pharmacy Support" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 100, placeholder: "Authentic prescribed medicines,", optional: false })}
            {input("hero_highlight", "Coloured words (after the heading)", { max: 80, placeholder: "delivered to Bangladesh" })}
          </div>
          {input("hero_text", "Short text", { max: 500, textarea: true, rows: 3, placeholder: "Access life-saving, specialised and international prescription medicines..." })}
          {chips("hero_points", "Small points", "The small lines with icons under the text.", "e.g. Prescription verified")}
          <div className="bna-row">
            {input("hero_btn_label", "Green button text", { max: 30, placeholder: "Upload Prescription", hint: "Goes down to the request form. Empty = hidden." })}
            {input("hero_wa_label", "WhatsApp button text", { max: 30, placeholder: "Ask a Pharmacist", hint: "Opens WhatsApp. Empty = hidden." })}
          </div>
        </section>

        {/* ---------- ORDER CARD ---------- */}
        <section className="aba-group">
          <h4>Order card next to the heading</h4>
          <label className="ofa-active">
            <span className="bna-switch">
              <input type="checkbox" checked={settings.track_show} onChange={(e) => set("track_show", e.target.checked)} />
              <span aria-hidden="true" />
            </span>
            Show the example order card on the website
          </label>
          {settings.track_show && (
            <>
              <div className="bna-row">
                {input("track_code", "Order number", { max: 20, placeholder: "MED-204518" })}
                {input("track_temp", "Temperature", { max: 12, placeholder: "4.2°C", hint: "Empty = hidden." })}
              </div>
              <div className="bna-row">
                {input("track_from", "From (city)", { max: 40, placeholder: "Bangkok" })}
                {input("track_from_text", "From (small text)", { max: 40, placeholder: "Licensed pharmacy" })}
              </div>
              <div className="bna-row">
                {input("track_to", "To (city)", { max: 40, placeholder: "Dhaka" })}
                {input("track_to_text", "To (small text)", { max: 40, placeholder: "Your doorstep" })}
              </div>
              {chips("track_steps", "Order steps", "In order, first to last.", "e.g. Customs clearance", setTrackSteps)}
              <Field label="Steps already done" optional error={errors.track_done} hint='The next step shows "In progress".'>
                <select value={settings.track_done} onChange={(e) => set("track_done", Number(e.target.value))}>
                  {Array.from({ length: settings.track_steps.length + 1 }, (_, i) => (
                    <option key={i} value={i}>
                      {i === 0 ? "None" : `${i} — up to "${settings.track_steps[i - 1]}"`}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
        </section>

        {/* ---------- HEADINGS ---------- */}
        <section className="aba-group">
          <h4>"Why trust us" part heading</h4>
          <p className="mca-group-hint">The cards themselves are in the "Why trust us" card below.</p>
          <div className="bna-row">
            {input("pillars_label", "Small label", { max: 40, placeholder: "Why trust us" })}
            {input("pillars_title", "Heading", { max: 120, placeholder: "Safe, genuine and fully cleared" })}
          </div>
          {input("pillars_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Four promises behind every medicine we deliver..." })}
        </section>

        <section className="aba-group">
          <h4>"How it works" part heading</h4>
          <p className="mca-group-hint">The steps themselves are in the "How it works" card below.</p>
          <div className="bna-row">
            {input("steps_label", "Small label", { max: 40, placeholder: "How it works" })}
            {input("steps_title", "Heading", { max: 120, placeholder: "From prescription to your doorstep" })}
          </div>
          {input("steps_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "A simple, transparent process..." })}
        </section>

        <section className="aba-group">
          <h4>"What we can source" part heading</h4>
          <p className="mca-group-hint">The medicine groups themselves are in the "What we can source" card below.</p>
          <div className="bna-row">
            {input("cats_label", "Small label", { max: 40, placeholder: "What we can source" })}
            {input("cats_title", "Heading", { max: 120, placeholder: "Specialised medicines, on valid prescription" })}
          </div>
          {input("cats_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "We focus on medicines that are hard to find..." })}
          {input("cats_note", "Note under the groups", { max: 250, textarea: true, rows: 2, placeholder: "Can't find your medicine here? Upload your prescription..." })}
        </section>

        {/* ---------- REQUEST FORM ---------- */}
        <section className="aba-group">
          <h4>Request form part</h4>
          <div className="bna-row">
            {input("request_label", "Small label", { max: 40, placeholder: "Request a medicine" })}
            {input("request_title", "Heading", { max: 120, placeholder: "Upload your prescription, get a quote" })}
          </div>
          {input("request_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Our pharmacist will verify your prescription..." })}
          {chips("request_points", "Small points", "The lines with icons under the text.", "e.g. Quote within 24 hours")}
          <div className="bna-row">
            {input("call_label", "Phone box label", { max: 40, placeholder: "Talk to a pharmacist", hint: "Shown above the phone number." })}
            {input("form_note", "Note under the button", { max: 150, placeholder: "No payment now. We confirm price and delivery time first." })}
          </div>
        </section>

        {/* ---------- NOTICE ---------- */}
        <section className="aba-group">
          <h4>"Important to know" box</h4>
          <p className="mca-group-hint">The box at the bottom of the page. Leave the heading and lines empty to hide it.</p>
          {input("notice_title", "Heading", { max: 80, placeholder: "Important to know" })}
          {chips("notice_points", "Lines", "One rule per line.", "e.g. We do not give medical advice.")}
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
   LIST CARD (why trust us / how it works / categories) - on/off, order, edit, delete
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

/* ---------- Card / step / category form (icon + title + text) ---------- */
const ItemForm = ({ item, api, onClose, onSaved, icons, limit, kind, example, defaultIcon }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item
      ? { icon: item.icon || defaultIcon, title: item.title, text: str(item.text), is_active: item.is_active }
      : { icon: defaultIcon, title: "", text: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = `Write a title, like "${example}".`;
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
    <FormShell title={f.isNew ? `Add a ${kind}` : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel={`Add ${kind}`}>
      <Field label="Title" error={f.errors.title}>
        <input value={f.form.title} maxLength={limit.title} onChange={(e) => f.set("title", e.target.value)} placeholder={example} autoFocus />
      </Field>
      <Field label="Short text" optional error={f.errors.text}>
        <textarea rows={3} maxLength={limit.text} value={f.form.text} onChange={(e) => f.set("text", e.target.value)} />
        <small className="bna-count">
          {f.form.text.length}/{limit.text}
        </small>
      </Field>
      <IconPicker icons={icons} value={f.form.icon} onChange={(v) => f.set("icon", v)} error={f.errors.icon} />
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

export default MedicineAdmin;