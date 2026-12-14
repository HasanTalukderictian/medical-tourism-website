import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/DoctorAppointmentAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   MEDICAL SERVICES > DOCTOR APPOINTMENT   (/admin/medical-services/doctor-appointment)
   Rakhbe: tomar purono AdminDoctorAppointment placeholder file er jaygay
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-", Consultation er "mca-" ar nijer "dpa-" class

   Laravel API (/api/admin/doctor-appointment ...):
   GET    /                                   page er lekha + notun booking koyta + limits
   PUT    /settings                           page er lekha
   GET    /requests?status=&type=&q=&page=    website er booking
   GET    /requests/export?status=&type=&q=   Excel download er jonno shob booking
   PUT/DELETE /requests/{id}
   ===================================================== */

const BASE = "/admin/doctor-appointment";

const daApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  requests: {
    list: (params) => apiRequest(`${BASE}/requests?${params}`),
    exportAll: (params) => apiRequest(`${BASE}/requests/export?${params}`),
    update: (id, fd) => apiRequest(`${BASE}/requests/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/requests/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_specialties: 30,
  max_countries: 20,
  max_how_steps: 6,
  max_bring_points: 10,
  min_booking_days: 3,
  max_booking_days: 60,
};

const TEXT_KEYS = [
  "hero_badge", "hero_title", "hero_highlight", "hero_text",
  "inperson_title", "inperson_text", "online_title", "online_text",
  "date_note",
  "help_title", "help_text", "help_btn_label", "help_btn_link",
  "how_label", "how_title",
  "bring_label", "bring_title", "bring_text",
];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {
  online_enabled: true,
  booking_days: 14,
  specialties: [],
  countries: [],
  how_steps: [],
  bring_points: [],
});

/* Server er moto: "/contact", "#...", "https://...", "mailto:...", "tel:..." */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;

const STATUSES = [
  { key: "new", label: "New" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const TYPES = [
  { key: "in-person", label: "In-person" },
  { key: "online", label: "Online" },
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
  doctor: <><circle cx="12" cy="7" r="3.5" /><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /><path d="M12 14.5v3M10.5 16h3" /></>,
  hospital: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M12 8v6M9 11h6M10 21v-4h4v4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  up: <path d="M6 15l6-6 6 6" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  note: <><path d="M5 3h10l4 4v14H5z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
  excel: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9.5 12.5l5 5M14.5 12.5l-5 5" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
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
  out.online_enabled = src.online_enabled !== false && src.online_enabled !== 0;
  out.booking_days = Number(src.booking_days) || 14;
  out.specialties = strList(src.specialties);
  out.countries = strList(src.countries);
  out.bring_points = strList(src.bring_points);
  out.how_steps = Array.isArray(src.how_steps) ? src.how_steps.map((x) => ({ title: str(x && x.title), text: str(x && x.text) })) : [];
  return out;
};

const moveItem = (list, from, to) => {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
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

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* "2026-12-18" -> "Fri, 18 Dec 2026" */
const niceDate = (ymd) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str(ymd));
  if (!m) return str(ymd);
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

/* Date ta ki aj er age? (lal kore dekhay) */
const isPast = (ymd) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str(ymd));
  if (!m) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) < today;
};

const statusLabel = (key) => {
  const s = STATUSES.find((x) => x.key === key);
  return s ? s.label : key;
};

const typeLabel = (key) => {
  const t = TYPES.find((x) => x.key === key);
  return t ? t.label : key;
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

const EXCEL_HEAD = ["#", "Ref", "Name", "Age", "Phone", "Email", "Type", "Specialty", "Country", "Preferred date", "Health concern", "Status", "Note", "Last changed by", "Sent at"];

const buildCsv = (rows) => {
  const lines = [EXCEL_HEAD.map(csvCell).join(",")];
  rows.forEach((x, i) => {
    lines.push(
      [
        csvCell(i + 1),
        csvCell(x.ref_code),
        csvCell(x.name),
        csvCell(x.age),
        csvPhone(x.phone),
        csvCell(x.email),
        csvCell(typeLabel(x.type)),
        csvCell(x.specialty),
        csvCell(x.country),
        csvCell(x.preferred_date),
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
const DoctorAppointmentAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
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
      const res = await daApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setNewCount(Number(data.new_requests) || 0);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Doctor Appointment API is not ready on the server yet (/api/admin/doctor-appointment)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Doctor Appointment...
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
    <div className="bna ofa aba mca dpa">
      {showRequests ? (
        <RequestsCard newCount={newCount} setNewCount={setNewCount} notify={notify} onHide={() => setShowRequests(false)} />
      ) : (
        <section className="bna-card mca-req-closed">
          <header className="bna-card-head">
            <span className="bna-card-icon bna-card-icon--red">
              <Icon name="calendar" size={22} />
            </span>
            <div className="bna-card-title">
              <h3>
                Appointment requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
              </h3>
              <p>Bookings from the website are hidden. Click the button to see them or download them as Excel.</p>
            </div>
            <button type="button" className="bna-btn" onClick={() => setShowRequests(true)}>
              <Icon name="eye" size={16} /> Show requests
            </button>
          </header>
        </section>
      )}

      <SettingsCard settings={settings} saved={saved} setSettings={setSettings} onSaved={applySettings} limits={limits} notify={notify} />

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
   WEBSITE THEKE ASHA APPOINTMENT REQUEST
   ===================================================== */
const RequestsCard = ({ newCount, setNewCount, notify, onHide }) => {
  const [tab, setTab] = useState("all");
  const [type, setType] = useState("all");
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
    if (type !== "all") params.set("type", type);
    if (query) params.set("q", query);
    return params;
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const params = filterParams();
    params.set("page", String(page));
    daApi.requests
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
  }, [tab, type, query, page, reloadKey]);

  const changeTab = (key) => {
    setTab(key);
    setPage(1);
  };

  const changeType = (key) => {
    setType(key);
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
      const res = await daApi.requests.update(item.id, fd);
      applyCounts(res.counts);
      const next = res.data;
      // Onno status er tab e thakle list theke shoray
      if (tab !== "all" && next.status !== tab) setItems((l) => l.filter((x) => x.id !== item.id));
      else setItems((l) => l.map((x) => (x.id === item.id ? next : x)));
      notify(message || "Appointment updated.");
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
      const res = await daApi.requests.remove(item.id);
      applyCounts(res.counts);
      setItems((l) => l.filter((x) => x.id !== item.id));
      setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
      notify(`Appointment ${item.ref_code} deleted.`);
      if (items.length === 1) setReloadKey((k) => k + 1);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const countOf = (key) => (counts ? Number(counts[key]) || 0 : null);

  /* Ekhon je tab + type + search ache, oi appointment gula Excel e */
  const exportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await daApi.requests.exportAll(filterParams().toString());
      const data = (res && res.data) || {};
      const rows = Array.isArray(data.items) ? data.items : [];
      if (!rows.length) {
        notify("There is no appointment to download.", "error");
      } else {
        const d = new Date();
        const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const part = [tab, type === "all" ? "" : type].filter((x) => x).join("-");
        downloadFile(buildCsv(rows), `doctor-appointments-${part}-${day}.csv`);
        const total = Number(data.total) || rows.length;
        notify(total > rows.length ? `Downloaded the newest ${rows.length} of ${total} appointments.` : `Downloaded ${plural(rows.length, "appointment", "appointments")}.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const from = meta.total ? (meta.current_page - 1) * meta.per_page + 1 : 0;
  const to = Math.min(meta.total, from + items.length - 1);
  const filtered = !!query || tab !== "all" || type !== "all";

  return (
    <section className="bna-card mca-requests">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="calendar" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>
            Appointment requests {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
          </h3>
          <p>Sent from the "Book your appointment" form on the website. Call the patient, fix the doctor and time, then change the status. "Download Excel" saves the open tab.</p>
        </div>
        <div className="mca-head-actions">
          <button type="button" className="bna-btn mca-excel-btn" onClick={exportExcel} disabled={exporting || (counts !== null && countOf(tab) === 0)} title="Download the appointments in this tab (and filter) as an Excel file">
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
          <div className="dpa-filters">
            <select className="dpa-type-filter" value={type} onChange={(e) => changeType(e.target.value)} aria-label="Filter by appointment type">
              <option value="all">All types</option>
              {TYPES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
            <div className="ofa-search">
              <Icon name="search" size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, ref, specialty" aria-label="Search appointments" />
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
            <span className="bna-spinner" aria-hidden="true" /> Loading appointments...
          </div>
        )}

        {!error && !loading && items.length === 0 && (
          <div className="mca-req-empty">
            <span>
              <Icon name="calendar" size={26} />
            </span>
            <strong>{query ? "No appointment matches your search" : filtered ? "No appointment in this filter" : "No appointments yet"}</strong>
            <small>{filtered ? "Try another word, tab or type." : "When someone books on the website, it shows up here."}</small>
          </div>
        )}

        {items.length > 0 && (
          <div className={`mca-req-list ${loading ? "is-loading" : ""}`}>
            {items.map((x) => (
              <article key={x.id} className={`mca-req mca-req--${x.status}`}>
                <div className="mca-req-main">
                  <div className="mca-req-who">
                    <span className="dpa-ref">{x.ref_code}</span>
                    <strong>
                      {x.name}
                      {x.age !== null && x.age !== undefined && <small className="dpa-age"> · {x.age} yrs</small>}
                    </strong>
                    <a href={`tel:${str(x.phone).replace(/[\s-]/g, "")}`} className="mca-req-phone">
                      <Icon name="phone" size={14} /> {x.phone}
                    </a>
                    {x.email && (
                      <a href={`mailto:${x.email}`} className="mca-req-phone dpa-mail">
                        <Icon name="mail" size={14} /> {x.email}
                      </a>
                    )}
                  </div>
                  <div className="mca-req-facts">
                    <span className={`dpa-type dpa-type--${x.type}`}>
                      <Icon name={x.type === "online" ? "video" : "hospital"} size={14} /> {typeLabel(x.type)}
                    </span>
                    <span>
                      <Icon name="doctor" size={14} /> {x.specialty}
                    </span>
                    {x.country && (
                      <span>
                        <Icon name="pin" size={14} /> {x.country}
                      </span>
                    )}
                    <span className={isPast(x.preferred_date) ? "dpa-date is-past" : "dpa-date"}>
                      <Icon name="calendar" size={14} /> {niceDate(x.preferred_date)}
                    </span>
                  </div>
                  {x.notes && <p className="dpa-notes">"{x.notes}"</p>}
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
        <Modal title="Delete this appointment?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The appointment <strong>{deleting.ref_code}</strong> from <strong>{deleting.name}</strong> ({deleting.phone}) will be deleted. This cannot be undone. To keep it, mark it as "Cancelled" instead.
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

/* ---------- Appointment er status + note ---------- */
const RequestNoteForm = ({ item, onClose, onSave, busy }) => {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(str(item.admin_note));
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    const ok = await onSave(item, { status, admin_note: note.trim() }, "Appointment saved.");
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
            <Icon name={item.type === "online" ? "video" : "hospital"} size={14} /> {typeLabel(item.type)}
          </span>
          <span>
            <Icon name="doctor" size={14} /> {item.specialty}
          </span>
          {item.country && (
            <span>
              <Icon name="pin" size={14} /> {item.country}
            </span>
          )}
          <span>
            <Icon name="calendar" size={14} /> {niceDate(item.preferred_date)}
          </span>
        </div>
        {item.notes && <p className="dpa-notes">"{item.notes}"</p>}
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note for your team" optional error={error} hint="Only admins see this. Like the doctor name and the time you fixed.">
          <textarea rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Dr. Rahman, 18 Dec at 11 AM. Patient will bring old reports." autoFocus />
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
   PAGE ER LEKHA (hero, appointment type, list, din, help box, steps, "what to bring")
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

  const discard = () => {
    setSettings(saved);
    setErrors({});
  };

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    if (!settings.inperson_title.trim()) out.inperson_title = "Write a name for the in-person visit.";
    if (settings.online_enabled && !settings.online_title.trim()) out.online_title = "Write a name for the online call, or turn the online call off.";
    if (!settings.specialties.length) out.specialties = "Add at least one specialty.";
    if (!settings.countries.length) out.countries = "Add at least one country.";
    const days = Number(settings.booking_days);
    if (!Number.isInteger(days) || days < limits.min_booking_days || days > limits.max_booking_days) {
      out.booking_days = `Write a number from ${limits.min_booking_days} to ${limits.max_booking_days}.`;
    }
    const label = settings.help_btn_label.trim();
    const link = settings.help_btn_link.trim();
    if (label && !link) out.help_btn_link = "Add a link for this button, like /contact.";
    else if (link && !LINK_RE.test(link)) out.help_btn_link = "Use a page link like /contact, or a full link starting with https://";
    settings.how_steps.forEach((s, i) => {
      if (!s.title.trim() && s.text.trim()) out[`how_steps.${i}.title`] = "Every step needs a title.";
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
    fd.append("online_enabled", settings.online_enabled ? "1" : "0");
    fd.append("booking_days", String(Number(settings.booking_days)));
    // List gula JSON lekha hishebe jay
    ["specialties", "countries", "bring_points"].forEach((k) => fd.append(k, JSON.stringify(settings[k])));
    fd.append("how_steps", JSON.stringify(settings.how_steps.filter((s) => s.title.trim() || s.text.trim()).map((s) => ({ title: s.title.trim(), text: s.text.trim() }))));
    try {
      const res = await daApi.saveSettings(fd);
      onSaved(res.data);
      notify("Doctor Appointment page saved.");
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

  const steps = settings.how_steps;
  const setStep = (i, key, value) => set("how_steps", steps.map((s, j) => (j === i ? { ...s, [key]: value } : s)));

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text & booking form</h3>
          <p>The top of the page, the choices in the booking form, the help box, "How it works" and "What to bring".</p>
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
          {input("hero_badge", "Small label", { max: 40, placeholder: "Doctor Appointment" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 100, placeholder: "Book your appointment", optional: false })}
            {input("hero_highlight", "Coloured words (after the heading)", { max: 60, placeholder: "in 3 easy steps" })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, rows: 3, placeholder: "Choose a specialty, pick a date that suits you..." })}
        </section>

        {/* ---------- TYPES ---------- */}
        <section className="aba-group">
          <h4>Step 1: kind of appointment</h4>
          <div className="dpa-types">
            <div className="dpa-type-box">
              <span className="dpa-type-head">
                <Icon name="hospital" size={18} /> In-person visit <small>always on</small>
              </span>
              {input("inperson_title", "Name", { max: 40, placeholder: "In-person Visit", optional: false })}
              {input("inperson_text", "Small text", { max: 80, placeholder: "Meet the doctor at a partner hospital" })}
            </div>
            <div className={`dpa-type-box ${settings.online_enabled ? "" : "is-off"}`}>
              <span className="dpa-type-head">
                <Icon name="video" size={18} /> Online video call
                <label className="dpa-switch">
                  <input type="checkbox" checked={settings.online_enabled} onChange={(e) => set("online_enabled", e.target.checked)} />
                  <span aria-hidden="true" />
                  {settings.online_enabled ? "On" : "Off"}
                </label>
              </span>
              {settings.online_enabled ? (
                <>
                  {input("online_title", "Name", { max: 40, placeholder: "Online Video Call", optional: false })}
                  {input("online_text", "Small text", { max: 80, placeholder: "Consult from home, no travel needed" })}
                </>
              ) : (
                <p className="dpa-off-text">Turned off. The website shows only the in-person visit.</p>
              )}
            </div>
          </div>
          <Field label="Specialty list" hint={`The buttons under "Select a specialty". Up to ${limits.max_specialties}. Keep "Not sure" at the end.`} error={listError(errors, "specialties")}>
            <ChipList items={settings.specialties} onChange={(v) => set("specialties", v)} max={limits.max_specialties} maxLength={60} placeholder="e.g. Cardiology" icon="doctor" />
          </Field>
          <Field label="Country list" hint={`The choices in "Preferred country" (only for in-person). Up to ${limits.max_countries}.`} error={listError(errors, "countries")}>
            <ChipList items={settings.countries} onChange={(v) => set("countries", v)} max={limits.max_countries} maxLength={60} placeholder="e.g. India" icon="pin" />
          </Field>
        </section>

        {/* ---------- DATES ---------- */}
        <section className="aba-group">
          <h4>Step 2: date</h4>
          <div className="bna-row">
            <Field label="How many days to show" hint={`Starts from tomorrow. ${limits.min_booking_days} to ${limits.max_booking_days} days.`} error={errors.booking_days}>
              <input type="number" min={limits.min_booking_days} max={limits.max_booking_days} value={settings.booking_days} onChange={(e) => set("booking_days", e.target.value)} />
            </Field>
            {input("date_note", "Note under the dates", { max: 200, placeholder: "Our team will call you to confirm the exact time..." })}
          </div>
        </section>

        {/* ---------- HELP ---------- */}
        <section className="aba-group">
          <h4>Green help box (next to the form)</h4>
          <p className="mca-group-hint">Leave everything empty to hide this box.</p>
          <div className="bna-row">
            {input("help_title", "Heading", { max: 60, placeholder: "Need help booking?" })}
            {input("help_text", "Short text", { max: 160, placeholder: "Our team is happy to book it for you over the phone." })}
          </div>
          <div className="bna-row">
            {input("help_btn_label", "Button text", { max: 30, placeholder: "Contact Us", hint: "Empty = hidden." })}
            <Field label="Button link" optional error={errors.help_btn_link} hint="A page like /contact, tel:+880..., or https://...">
              <div className="bna-icon-input">
                <Icon name="link" size={16} />
                <input value={settings.help_btn_link} maxLength={255} onChange={(e) => set("help_btn_link", e.target.value)} placeholder="/contact" />
              </div>
            </Field>
          </div>
        </section>

        {/* ---------- HOW IT WORKS ---------- */}
        <section className="aba-group">
          <h4>"How it works" part</h4>
          <p className="mca-group-hint">Remove all steps to hide this part.</p>
          <div className="bna-row">
            {input("how_label", "Small label", { max: 40, placeholder: "How It Works" })}
            {input("how_title", "Heading", { max: 120, placeholder: "From booking to your visit" })}
          </div>

          <div className={`bna-field ${listError(errors, "how_steps") ? "has-error" : ""}`}>
            <span className="bna-label">
              Steps <span className="bna-optional">(optional)</span>
            </span>
            <div className="bna-rows">
              {steps.map((s, i) => (
                <div key={i} className="bna-line mca-step-line">
                  <span className="mca-step-no">{i + 1}</span>
                  <Field label="Title" error={errors[`how_steps.${i}.title`]}>
                    <input value={s.title} maxLength={50} onChange={(e) => setStep(i, "title", e.target.value)} placeholder="Fill the booking form" />
                  </Field>
                  <Field label="Text" error={errors[`how_steps.${i}.text`]}>
                    <input value={s.text} maxLength={160} onChange={(e) => setStep(i, "text", e.target.value)} placeholder="Choose your specialty, preferred date..." />
                  </Field>
                  <div className="mca-step-tools">
                    <button type="button" className="bna-remove" onClick={() => set("how_steps", moveItem(steps, i, i - 1))} disabled={i === 0} aria-label={`Move step ${i + 1} up`}>
                      <Icon name="up" size={16} />
                    </button>
                    <button type="button" className="bna-remove" onClick={() => set("how_steps", steps.filter((_, j) => j !== i))} aria-label={`Remove step ${i + 1}`}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="bna-add-row">
              <button type="button" className="bna-add" onClick={() => set("how_steps", steps.concat({ title: "", text: "" }))} disabled={steps.length >= limits.max_how_steps}>
                <Icon name="plus" size={16} /> Add step
              </button>
              <small className="bna-count">
                {steps.length}/{limits.max_how_steps}
                {steps.length >= limits.max_how_steps && " · limit reached"}
              </small>
            </div>
            {listError(errors, "how_steps") && !Object.keys(errors).some((k) => /^how_steps\.\d+\.(title|text)$/.test(k) && errors[k]) && <em>{listError(errors, "how_steps")}</em>}
          </div>
        </section>

        {/* ---------- BRING ---------- */}
        <section className="aba-group">
          <h4>"What to bring" part</h4>
          <p className="mca-group-hint">Leave the heading, text and points empty to hide this part.</p>
          <div className="bna-row">
            {input("bring_label", "Small label", { max: 40, placeholder: "Be Prepared" })}
            {input("bring_title", "Heading", { max: 120, placeholder: "What to bring to your appointment" })}
          </div>
          {input("bring_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Having your records ready helps the doctor..." })}
          <Field label="Points" optional hint={`Up to ${limits.max_bring_points}. Press Enter to add.`} error={listError(errors, "bring_points")}>
            <ChipList items={settings.bring_points} onChange={(v) => set("bring_points", v)} max={limits.max_bring_points} maxLength={100} placeholder="e.g. Previous medical reports" />
          </Field>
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

export default DoctorAppointmentAdmin;