import { useEffect, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/ContactMessageAdmin.css";
import "../Backend/Css/Adminappointments.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > APPOINTMENTS
   Rakhbe: src/assets/Backend/Adminappointments.jsx
   Design: Contact Messages er "cma-" class + nijer "apa-" class

   Website er Doctor Appointment page er form theke asha booking.
   Laravel API (age theke banano):
   GET    /api/admin/doctor-appointment/requests?status=&q=&page=
   GET    /api/admin/doctor-appointment/requests/export?status=&q=
   PUT    /api/admin/doctor-appointment/requests/{id}   status / admin_note
   DELETE /api/admin/doctor-appointment/requests/{id}
   ===================================================== */

const BASE = "/admin/doctor-appointment/requests";

const query = (params) => {
  const q = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== null && params[k] !== undefined)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join("&");
  return q ? `?${q}` : "";
};

const bookingApi = {
  list: (params) => apiRequest(`${BASE}${query(params)}`),
  exportAll: (params) => apiRequest(`${BASE}/export${query(params)}`),
  update: (id, fd) => apiRequest(`${BASE}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${id}`, { method: "DELETE" }),
};

/* Server status na pathale ei gula. Server er "counts" e je status ashe, sheta-i use hoy. */
const FALLBACK_STATUSES = ["new", "confirmed", "completed", "cancelled"];

const STATUS_LABELS = {
  new: "New",
  pending: "Pending",
  contacted: "Contacted",
  confirmed: "Confirmed",
  scheduled: "Scheduled",
  completed: "Completed",
  done: "Done",
  cancelled: "Cancelled",
  canceled: "Cancelled",
  rejected: "Rejected",
  no_show: "No show",
};

const statusLabel = (s) => {
  if (STATUS_LABELS[s]) return STATUS_LABELS[s];
  const t = String(s || "").replace(/[_-]+/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/* =====================================================
   FIELD: server er field er naam jai hok, eikhane dhora hoy.
   Je field ekhane nai, sheta modal er "More details" e dekhay.
   ===================================================== */
const FIELD_KEYS = {
  ref: ["ref_code", "ref", "reference", "code"],
  name: ["name", "full_name", "patient_name", "patient"],
  phone: ["phone", "mobile", "phone_number", "contact_number", "whatsapp"],
  email: ["email", "email_address"],
  doctor: ["doctor_name", "doctor", "doctor_title"],
  department: ["department", "specialty", "speciality", "department_name", "specialization"],
  hospital: ["hospital_name", "hospital"],
  country: ["country", "treatment_country", "destination"],
  date: ["preferred_date", "appointment_date", "date", "booking_date"],
  time: ["preferred_time", "appointment_time", "time", "time_slot", "slot"],
  mode: ["consultation_type", "mode", "type", "visit_type"],
  age: ["age", "patient_age"],
  gender: ["gender", "sex"],
  message: ["message", "problem", "notes", "note", "details", "description", "symptoms", "condition"],
};

/* Ei gula "More details" e dekhabo na */
const HIDDEN_KEYS = ["id", "status", "admin_note", "created_at", "updated_at", "deleted_at", "handled_by", "ip", "user_agent", "doctor_id", "hospital_id", "department_id"];

const FIELD_LABELS = {
  name: "Patient",
  phone: "Phone",
  email: "Email",
  doctor: "Doctor",
  department: "Department",
  hospital: "Hospital",
  country: "Country",
  date: "Preferred date",
  time: "Preferred time",
  mode: "Type",
  age: "Age",
  gender: "Gender",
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
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  doctor: <><path d="M6 3v5a4 4 0 0 0 8 0V3" /><path d="M10 12v3a5 5 0 0 0 10 0v-1" /><circle cx="20" cy="12" r="2" /></>,
  hospital: <><path d="M4 21V7l8-4 8 4v14" /><path d="M10 10h4M12 8v4M9 21v-5h6v5M2 21h20" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  chat: <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />,
  tag: <><path d="M3 12V4h8l10 10-8 8L3 12z" /><circle cx="8" cy="8" r="1.4" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const str = (v) => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if (v.name !== undefined) return String(v.name);
    if (v.title !== undefined) return String(v.title);
    return "";
  }
  return String(v);
};

const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      if (!out[k]) out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

const errorText = (err) => {
  const fe = flatErrors(err);
  const keys = Object.keys(fe);
  if (keys.length) return fe[keys[0]];
  if (err && err.status === 403) return "You do not have permission for Doctor Appointment (medical_services).";
  return (err && err.message) || "Something went wrong.";
};

/* API er list: { data: { items: [...] } }, { data: [...] } ba { data: { data: [...] } } shob chole */
const LIST_KEYS = ["items", "requests", "appointments", "data", "rows"];

const rowsOf = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  const d = res.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === "object") {
    const k = LIST_KEYS.find((key) => Array.isArray(d[key]));
    if (k) return d[k];
  }
  const top = LIST_KEYS.find((key) => key !== "data" && Array.isArray(res[key]));
  return top ? res[top] : [];
};

const metaOf = (res) => {
  const d = res && res.data && !Array.isArray(res.data) ? res.data : {};
  const pick = [res && res.meta, d.meta, d.pagination, res && res.pagination, d].find(
    (m) => m && typeof m === "object" && (m.last_page !== undefined || m.total !== undefined || m.current_page !== undefined)
  );
  const m = pick || {};
  return {
    current_page: Number(m.current_page) || 1,
    last_page: Number(m.last_page) || 1,
    total: Number(m.total) || 0,
  };
};

const countsOf = (res) => {
  if (!res) return null;
  if (res.counts && typeof res.counts === "object") return res.counts;
  if (res.data && !Array.isArray(res.data) && res.data.counts && typeof res.data.counts === "object") return res.data.counts;
  return null;
};

const itemOf = (res) => {
  const d = res && res.data;
  if (!d || Array.isArray(d) || typeof d !== "object") return null;
  if (d.id !== undefined) return d;
  const k = ["item", "request", "appointment"].find((key) => d[key] && typeof d[key] === "object");
  return k ? d[k] : null;
};

const firstOf = (x, keys) => {
  const k = keys.find((key) => str(x[key]).trim() !== "");
  return k ? { key: k, value: str(x[k]).trim() } : { key: "", value: "" };
};

/* Field er naam alada holeo dhore; baki field "extra" te jay */
const normalize = (raw) => {
  const x = raw || {};
  const out = { raw: x, id: x.id, status: str(x.status) || "new", admin_note: str(x.admin_note), created_at: str(x.created_at) };
  const used = {};
  Object.keys(FIELD_KEYS).forEach((f) => {
    const hit = firstOf(x, FIELD_KEYS[f]);
    out[f] = hit.value;
    if (hit.key) used[hit.key] = true;
  });
  if (!out.name) out.name = "No name";
  out.extra = Object.keys(x)
    .filter((k) => !used[k] && HIDDEN_KEYS.indexOf(k) === -1)
    .map((k) => ({ key: k, value: Array.isArray(x[k]) ? x[k].map(str).filter(Boolean).join(", ") : str(x[k]) }))
    .filter((e) => e.value.trim() !== "");
  return out;
};

const keyLabel = (k) => {
  const t = String(k).replace(/_id$/, "").replace(/[_-]+/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* "2026-12-20" -> "20 Dec 2026" (onno lekha hole jemon ache temon) */
const niceDate = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str(v));
  if (!m) return str(v);
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
};

/* "14:30" / "14:30:00" -> "2:30 PM" */
const niceTime = (v) => {
  const m = /^(\d{1,2}):(\d{2})(:\d{2})?$/.exec(str(v).trim());
  if (!m) return str(v);
  let h = Number(m[1]);
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m[2]} ${ap}`;
};

const niceDateTime = (iso) => {
  const t = Date.parse(iso);
  if (!t) return str(iso);
  const d = new Date(t);
  let h = d.getHours();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${h}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`;
};

const timeAgo = (iso) => {
  const t = Date.parse(iso);
  if (!t) return "";
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} day${d === 1 ? "" : "s"} ago`;
  return niceDateTime(iso).split(",")[0];
};

/* Appointment er din: aj / kal / pár hoye geche */
const dayTag = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str(v));
  if (!m) return null;
  const day = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((day - today) / 86400000);
  if (diff === 0) return { text: "Today", cls: "is-today" };
  if (diff === 1) return { text: "Tomorrow", cls: "is-soon" };
  if (diff < 0) return { text: "Date passed", cls: "is-past" };
  return null;
};

const whenText = (b) => {
  const parts = [];
  if (b.date) parts.push(niceDate(b.date));
  if (b.time) parts.push(niceTime(b.time));
  return parts.join(" · ");
};

const telHref = (phone) => `tel:${str(phone).replace(/[^\d+]/g, "")}`;
const waHref = (phone) => {
  let d = str(phone).replace(/[^\d]/g, "");
  if (d.indexOf("0") === 0 && d.length === 11) d = `88${d}`; // 01XXXXXXXXX -> 8801XXXXXXXXX
  return d ? `https://wa.me/${d}` : "";
};
const mailHref = (b) => {
  const subject = b.doctor ? `Your appointment with ${b.doctor}` : "Your doctor appointment";
  return `mailto:${b.email}?subject=${encodeURIComponent(subject)}`;
};

/* Excel e khola jay emon CSV (BOM shoho) */
const csvCell = (v) => {
  const s = str(v).replace(/\r?\n/g, " ");
  return /[",;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const downloadCsv = (rows) => {
  const head = ["Ref", "Booked on", "Patient", "Phone", "Email", "Doctor", "Department", "Hospital", "Country", "Preferred date", "Preferred time", "Type", "Age", "Gender", "Message", "Status", "Note"];
  const lines = [head.join(",")].concat(
    rows.map((b) =>
      [b.ref, niceDateTime(b.created_at), b.name, b.phone, b.email, b.doctor, b.department, b.hospital, b.country, b.date, niceTime(b.time), b.mode, b.age, b.gender, b.message, statusLabel(b.status), b.admin_note]
        .map(csvCell)
        .join(",")
    )
  );
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const d = new Date();
  a.href = url;
  a.download = `appointments-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* =====================================================
   PAGE
   ===================================================== */
const Adminappointments = () => {
  const [status, setStatus] = useState("new");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);
  const reqNo = useRef(0);

  const notify = (text, type = "success") => setToast({ text, type, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  /* Status list: server er counts theke; na thakle FALLBACK */
  const statuses = (() => {
    const fromCounts = counts ? Object.keys(counts).filter((k) => k !== "all" && k !== "total") : [];
    const list = fromCounts.length ? fromCounts : FALLBACK_STATUSES.slice();
    items.forEach((b) => {
      if (b.status && list.indexOf(b.status) === -1) list.push(b.status);
    });
    return list;
  })();
  const firstStatus = statuses[0] || "new";

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = async () => {
    reqNo.current += 1;
    const mine = reqNo.current;
    setLoading(true);
    setError("");
    try {
      const res = await bookingApi.list({ status: status === "all" ? "" : status, q, page });
      if (mine !== reqNo.current) return;
      setItems(rowsOf(res).map(normalize));
      setMeta(metaOf(res));
      const c = countsOf(res);
      if (c) setCounts(c);
    } catch (err) {
      if (mine !== reqNo.current) return;
      setError(
        err.status === 404
          ? "The Doctor Appointment API was not found. Check routes/api.php (admin > doctor-appointment > requests)."
          : errorText(err)
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q, page]);

  const pickTab = (key) => {
    setStatus(key);
    setPage(1);
  };

  const save = async (item, patch) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      Object.keys(patch).forEach((k) => fd.append(k, patch[k]));
      const res = await bookingApi.update(item.id, fd);
      const fresh = normalize(itemOf(res) || { ...item.raw, ...patch });
      const c = countsOf(res);
      if (c) setCounts(c);
      const stays = status === "all" || fresh.status === status;
      setItems((l) => (stays ? l.map((x) => (x.id === item.id ? fresh : x)) : l.filter((x) => x.id !== item.id)));
      setViewing((v) => (v && v.id === item.id ? fresh : v));
      if (!c) load();
      notify(patch.status ? `Marked as "${statusLabel(patch.status)}".` : "Note saved.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      const res = await bookingApi.remove(item.id);
      const c = countsOf(res);
      if (c) setCounts(c);
      else load();
      setItems((l) => l.filter((x) => x.id !== item.id));
      setViewing((v) => (v && v.id === item.id ? null : v));
      notify("Appointment deleted.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await bookingApi.exportAll({ status: status === "all" ? "" : status, q });
      const rows = rowsOf(res).map(normalize);
      if (!rows.length) notify("Nothing to download.", "error");
      else {
        downloadCsv(rows);
        notify(`Downloaded ${plural(rows.length, "appointment", "appointments")}.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const tabs = ["all"].concat(statuses);
  const countOf = (key) => {
    if (!counts) return null;
    if (key === "all") return counts.all !== undefined ? counts.all : counts.total;
    return counts[key] || 0;
  };
  const newCount = counts ? counts[firstStatus] || 0 : 0;

  return (
    <div className="bna ofa cma apa">
      <div className="cma-top">
        <div className="cma-title">
          <span className="cma-title-icon apa-title-icon">
            <Icon name="calendar" size={22} />
          </span>
          <div>
            <h2>Appointments</h2>
            <p>Bookings from the Doctor Appointment page on the website.</p>
          </div>
        </div>
        <div className="cma-actions">
          {counts && (
            <span className={`cma-stat ${newCount > 0 ? "is-red" : ""}`}>
              <Icon name="inbox" size={16} /> {plural(newCount, `${statusLabel(firstStatus).toLowerCase()} booking`, `${statusLabel(firstStatus).toLowerCase()} bookings`)}
            </span>
          )}
          <button type="button" className="bna-btn bna-btn--ghost" onClick={exportCsv} disabled={exporting}>
            {exporting ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="download" size={16} />} Download Excel
          </button>
          <button type="button" className="bna-btn bna-btn--ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={16} /> Refresh
          </button>
        </div>
      </div>

      <section className="bna-card">
        <div className="bna-card-body">
          <div className="cma-filters">
            <div className="cma-tabs" role="tablist" aria-label="Filter by status">
              {tabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={status === t}
                  className={`cma-tab cma-tab--${t} ${t === firstStatus ? "is-first" : ""} ${status === t ? "is-active" : ""}`}
                  onClick={() => pickTab(t)}
                >
                  {t === "all" ? "All" : statusLabel(t)}
                  {countOf(t) !== null && countOf(t) !== undefined && <b>{countOf(t)}</b>}
                </button>
              ))}
            </div>
            <label className="cma-search">
              <Icon name="search" size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, phone, doctor or ref" aria-label="Search appointments" />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                  <Icon name="close" size={14} />
                </button>
              )}
            </label>
          </div>

          {error && (
            <div className="bna-banner bna-banner--error" role="alert">
              <Icon name="alert" />
              <span>{error}</span>
              <button type="button" onClick={load}>
                Try again
              </button>
            </div>
          )}

          {!error && loading && items.length === 0 && (
            <div className="bna-loading">
              <span className="bna-spinner" aria-hidden="true" /> Loading appointments...
            </div>
          )}

          {!error && !loading && items.length === 0 && (
            <div className="cma-empty">
              <Icon name="calendar" size={30} />
              <strong>{q ? "Nothing matches your search" : status === firstStatus ? "No new appointments" : "No appointments here"}</strong>
              <small>{q ? "Try another name, phone, doctor or reference." : "New bookings from the website will show up here."}</small>
            </div>
          )}

          {items.length > 0 && (
            <div className={`cma-list ${loading ? "is-loading" : ""}`}>
              {items.map((b) => (
                <BookingRow
                  key={b.id}
                  item={b}
                  isNew={b.status === firstStatus}
                  statuses={statuses}
                  busy={busyId === b.id}
                  onOpen={() => setViewing(b)}
                  onStatus={(v) => save(b, { status: v })}
                  onDelete={() => setDeleting(b)}
                />
              ))}
            </div>
          )}

          {meta.last_page > 1 && (
            <div className="cma-pager">
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p - 1)} disabled={loading || meta.current_page <= 1}>
                <Icon name="left" size={16} /> Newer
              </button>
              <span>
                Page {meta.current_page} of {meta.last_page} · {plural(meta.total, "appointment", "appointments")}
              </span>
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p + 1)} disabled={loading || meta.current_page >= meta.last_page}>
                Older <Icon name="right" size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

      {viewing && (
        <BookingModal
          item={viewing}
          statuses={statuses}
          busy={busyId === viewing.id}
          onClose={() => setViewing(null)}
          onStatus={(v) => save(viewing, { status: v })}
          onNote={(text) => save(viewing, { admin_note: text })}
          onDelete={() => setDeleting(viewing)}
        />
      )}

      {deleting && (
        <Modal title="Delete this appointment?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The booking from <strong>{deleting.name}</strong>
              {deleting.ref ? ` (${deleting.ref})` : ""} will be removed. This cannot be undone. To keep it, mark it "Cancelled" instead.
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

      {toast && (
        <div key={toast.id} className={`bna-toast bna-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* ---------- Status dropdown ---------- */
const StatusSelect = ({ value, statuses, busy, onChange }) => (
  <label className="cma-status-pick">
    <span className="cma-sr">Status</span>
    <select className={`cma-status cma-status--${value} apa-status--${value}`} value={value} disabled={busy} onChange={(e) => onChange(e.target.value)}>
      {statuses.map((s) => (
        <option key={s} value={s}>
          {statusLabel(s)}
        </option>
      ))}
    </select>
  </label>
);

/* ---------- List er ekta booking ---------- */
const BookingRow = ({ item, isNew, statuses, busy, onOpen, onStatus, onDelete }) => {
  const when = whenText(item);
  const tag = dayTag(item.date);
  return (
    <article className={`cma-row apa-row--${item.status} ${isNew ? "is-new" : ""}`}>
      <button type="button" className="cma-row-main" onClick={onOpen} aria-label={`Open appointment of ${item.name}`}>
        <span className="apa-date" aria-hidden="true">
          {item.date && /^\d{4}-\d{2}-\d{2}/.test(item.date) ? (
            <>
              <b>{Number(item.date.slice(8, 10))}</b>
              <small>{MONTHS[Number(item.date.slice(5, 7)) - 1]}</small>
            </>
          ) : (
            <Icon name="calendar" size={20} />
          )}
        </span>
        <span className="cma-row-text">
          <span className="cma-row-head">
            <strong>{item.name}</strong>
            {isNew && <i className="cma-dot" aria-label="New" />}
            <small title={niceDateTime(item.created_at)}>Booked {timeAgo(item.created_at)}</small>
          </span>
          {(item.doctor || item.department || item.hospital) && (
            <span className="apa-doctor">
              <Icon name="doctor" size={14} />
              <span>{[item.doctor, item.department, item.hospital].filter(Boolean).join(" · ")}</span>
            </span>
          )}
          <span className="cma-row-meta">
            {when && (
              <span className="apa-when">
                <Icon name="clock" size={13} /> {when}
              </span>
            )}
            {tag && <span className={`apa-tag ${tag.cls}`}>{tag.text}</span>}
            {item.phone && (
              <span>
                <Icon name="phone" size={13} /> {item.phone}
              </span>
            )}
            {item.mode && (
              <span className="cma-pill">
                <Icon name="tag" size={12} /> {item.mode}
              </span>
            )}
          </span>
          {item.message && <span className="cma-row-msg">{item.message}</span>}
          {item.admin_note && (
            <span className="cma-row-note">
              <Icon name="note" size={13} /> {item.admin_note}
            </span>
          )}
        </span>
      </button>

      <div className="cma-row-tools">
        <StatusSelect value={item.status} statuses={statuses} busy={busy} onChange={onStatus} />
        <div className="bna-tools">
          <button type="button" onClick={onOpen} aria-label="View" title="View">
            <Icon name="eye" size={16} />
          </button>
          <button type="button" className="is-danger" onClick={onDelete} disabled={busy} aria-label="Delete" title="Delete">
            <Icon name="trash" size={16} />
          </button>
        </div>
        {busy && <span className="bna-spinner" aria-hidden="true" />}
      </div>
    </article>
  );
};

/* ---------- Puro booking + call + note ---------- */
const BookingModal = ({ item, statuses, busy, onClose, onStatus, onNote, onDelete }) => {
  const [note, setNote] = useState(item.admin_note);

  useEffect(() => {
    setNote(item.admin_note);
  }, [item.id, item.admin_note]);

  const wa = waHref(item.phone);
  const noteChanged = note.trim() !== item.admin_note.trim();
  const tag = dayTag(item.date);

  const info = ["name", "phone", "email", "age", "gender", "country"].filter((k) => item[k]);
  const visit = ["doctor", "department", "hospital", "mode"].filter((k) => item[k]);

  const valueOf = (k) => {
    if (k === "phone") return <a href={telHref(item.phone)}>{item.phone}</a>;
    if (k === "email") return <a href={`mailto:${item.email}`}>{item.email}</a>;
    return item[k];
  };

  return (
    <Modal title={`Appointment: ${item.name}`} onClose={onClose} wide>
      <div className="cma-view">
        <div className="cma-view-top">
          <div>
            {item.ref && <span className="cma-ref">{item.ref}</span>}
            <small>Booked on {niceDateTime(item.created_at)}</small>
          </div>
          <StatusSelect value={item.status} statuses={statuses} busy={busy} onChange={onStatus} />
        </div>

        {(item.date || item.time) && (
          <div className="apa-when-box">
            <Icon name="calendar" size={22} />
            <div>
              <span>Preferred appointment</span>
              <strong>{whenText(item)}</strong>
            </div>
            {tag && <em className={`apa-tag ${tag.cls}`}>{tag.text}</em>}
          </div>
        )}

        {visit.length > 0 && (
          <dl className="cma-info">
            {visit.map((k) => (
              <div key={k}>
                <dt>{FIELD_LABELS[k]}</dt>
                <dd>{item[k]}</dd>
              </div>
            ))}
          </dl>
        )}

        <dl className="cma-info">
          {info.map((k) => (
            <div key={k}>
              <dt>{FIELD_LABELS[k]}</dt>
              <dd>{valueOf(k)}</dd>
            </div>
          ))}
        </dl>

        {item.message && (
          <div className="cma-message">
            <span>Message / problem</span>
            <p>{item.message}</p>
          </div>
        )}

        {item.extra.length > 0 && (
          <details className="apa-more">
            <summary>More details ({item.extra.length})</summary>
            <dl className="cma-info">
              {item.extra.map((e) => (
                <div key={e.key}>
                  <dt>{keyLabel(e.key)}</dt>
                  <dd>{e.value}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}

        <div className="cma-reply">
          {item.phone && (
            <a className="bna-btn" href={telHref(item.phone)}>
              <Icon name="phone" size={16} /> Call
            </a>
          )}
          {wa && (
            <a className="bna-btn cma-btn-wa" href={wa} target="_blank" rel="noreferrer">
              <Icon name="chat" size={16} /> WhatsApp
            </a>
          )}
          {item.email && (
            <a className="bna-btn bna-btn--ghost" href={mailHref(item)}>
              <Icon name="mail" size={16} /> Email
            </a>
          )}
        </div>

        <form
          className="ofa-form cma-note"
          onSubmit={(e) => {
            e.preventDefault();
            if (noteChanged) onNote(note.trim());
          }}
        >
          <label className="bna-field">
            <span className="bna-label">
              Note for your team <span className="bna-optional">(optional)</span>
            </span>
            <textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Confirmed with doctor for Sunday 11 AM" />
            <small className="bna-field-hint">Only admins see this. {note.length}/1000</small>
          </label>
          <div className="bna-modal-foot">
            <button type="button" className="bna-btn bna-btn--ghost cma-delete" onClick={onDelete} disabled={busy}>
              <Icon name="trash" size={16} /> Delete
            </button>
            <button type="submit" className="bna-btn" disabled={busy || !noteChanged}>
              {busy ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
              Save note
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

/* ---------------------------- MODAL ---------------------------- */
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
      <div className={`bna-modal ${wide ? "ofa-modal cma-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default Adminappointments;