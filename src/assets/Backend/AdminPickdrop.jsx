import { useCallback, useEffect, useRef, useState } from "react";
import "../Backend/Css/AdminPickdrop.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > NON MEDICAL > PICK & DROP ("apd-" class)
   Rakhbe: src/assets/Backend/AdminPickdrop.jsx
   CSS:    src/assets/Backend/Css/AdminPickdrop.css

   Laravel API:
   GET    /api/admin/pick-drop/bookings?status=&trip=&when=&q=&page=
   GET    /api/admin/pick-drop/bookings/export?status=&trip=&when=&q=
   PUT    /api/admin/pick-drop/bookings/{id}   status / driver_name / driver_phone / fare / admin_note
   DELETE /api/admin/pick-drop/bookings/{id}
   ===================================================== */

const BASE = "/admin/pick-drop/bookings";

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

/* Menu badge + header notification update */
const refreshBadges = () => {
  try {
    window.dispatchEvent(new Event("admin:badges"));
  } catch {
    /* purono browser */
  }
};

const STATUSES = [
  { key: "new", label: "New", hint: "Not checked yet" },
  { key: "confirmed", label: "Confirmed", hint: "Talked to the patient" },
  { key: "assigned", label: "Driver assigned", hint: "Car and driver ready" },
  { key: "completed", label: "Completed", hint: "Ride is done" },
  { key: "cancelled", label: "Cancelled", hint: "Not going ahead" },
];
const statusLabel = (s) => {
  const f = STATUSES.find((x) => x.key === s);
  return f ? f.label : String(s || "-");
};

const TRIPS = [
  { key: "pickup", label: "Airport Pickup", icon: "landing" },
  { key: "drop", label: "Airport Drop", icon: "takeoff" },
  { key: "round", label: "Round Trip", icon: "swap" },
];
const tripOf = (t) => TRIPS.find((x) => x.key === t) || { key: t, label: String(t || "-"), icon: "car" };

const WHEN = [
  { key: "", label: "Any date" },
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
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
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  landing: <><path d="M3 20h18" /><path d="M4.5 9.5l1.8-.6 2.6 2.4 3.8-1.2-3.3-5.8 2.1-.7 6 5 3.1-1a1.6 1.6 0 0 1 1 3L6.6 15.3 3 11z" /></>,
  takeoff: <><path d="M3 20h18" /><path d="M3.5 13.5l1.7-.8 2.5 1.4 3.6-1.8-4-4.8 2-.9 6.2 3.6 3-1.4a1.6 1.6 0 0 1 1.4 2.9L7 17.4z" /></>,
  swap: <><path d="M7 4L3 8l4 4" /><path d="M3 8h14" /><path d="M17 20l4-4-4-4" /><path d="M21 16H7" /></>,
  plane: <><path d="M21 4L3 11l7 2.5L12.5 21 21 4z" /><path d="M10 13.5L21 4" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  wheelchair: <><circle cx="10" cy="4.5" r="1.8" /><path d="M10 7v6h6l2 5" /><path d="M10 10h5" /><path d="M7 11.5a5 5 0 1 0 7.5 5.5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  whatsapp: <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3zm4.2 12.4c-.2.5-1 1-1.5 1-.4.1-.9.1-2.9-.7-2.4-1-4-3.5-4.1-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.6-.3h.5c.2 0 .4 0 .6.4l.8 1.8c.1.1.1.3 0 .4l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.3.3.1.4.1.6-.1l.7-.9c.2-.2.3-.2.6-.1l1.7.8c.2.1.4.2.4.3.1.2.1.6-.1 1z" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.car}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const errorText = (err) => {
  if (err && err.status === 403) return "You do not have permission for Non Medical Services.";
  if (err && err.status === 404) return "Not found. The booking may be deleted, or this API route does not exist yet.";
  if (err && err.status === 405) return "This API route does not exist yet on the backend (405).";
  return (err && err.message) || "Something went wrong.";
};

/* Laravel 422: { errors: { fare: ["..."] } } -> { fare: "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      if (!out[k]) out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

const pad = (n) => String(n).padStart(2, "0");
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/* "2026-12-21" -> Date (local) */
const parseDay = (ymd) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ""));
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

const fmtDay = (ymd) => {
  const d = parseDay(ymd);
  if (!d) return "-";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

/* "14:30" -> "2:30 PM" */
const fmtTime = (hm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || ""));
  if (!m) return "";
  const h = Number(m[1]);
  return `${h % 12 === 0 ? 12 : h % 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
};

const fmtDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
};

const timeAgo = (iso) => {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  const s = Math.max(0, Math.round((Date.now() - d.getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const fmtFare = (v) => {
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  return Number.isFinite(n) ? `$${n % 1 === 0 ? n : n.toFixed(2)}` : "";
};

/* "Mon, 21 Dec 2026" + time thakle ", 2:30 PM" */
const fmtWhen = (b) => {
  const t = fmtTime(b.travel_time);
  return t ? `${fmtDay(b.travel_date)}, ${t}` : fmtDay(b.travel_date);
};

/* WhatsApp link: +880..., 880..., 017... shob chole */
const waLink = (phone, text) => {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("0")) d = `88${d}`;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

/* Patient ke pathanor message (driver thakle driver er tottho shoho) */
const patientMessage = (b) => {
  const trip = tripOf(b.trip).label.toLowerCase();
  const lines = [
    `Dear ${b.name || "Sir/Madam"},`,
    "",
    `Your ${trip} (${b.ref_code}) is confirmed.`,
    `Date: ${fmtWhen(b)}`,
    `City: ${b.city}${b.flight ? `, Flight ${b.flight}` : ""}`,
  ];
  if (b.place) lines.push(`${b.trip === "drop" ? "Pickup from" : "Drop at"}: ${b.place}`);
  lines.push(`Vehicle: ${b.vehicle}`);
  if (b.driver_name) lines.push(`Driver: ${b.driver_name}${b.driver_phone ? ` (${b.driver_phone})` : ""}`);
  if (b.fare !== null && b.fare !== undefined) lines.push(`Fare: ${fmtFare(b.fare)}`);
  lines.push("", "Thank you.");
  return lines.join("\n");
};

/* Driver ke pathanor message */
const driverMessage = (b) =>
  [
    `New ride ${b.ref_code}: ${tripOf(b.trip).label}`,
    `Date: ${fmtWhen(b)}`,
    `City / Airport: ${b.city}${b.flight ? `, Flight ${b.flight}` : ""}`,
    b.place ? `${b.trip === "drop" ? "Pickup from" : "Drop at"}: ${b.place}` : "",
    `Patient: ${b.name}, ${b.phone}`,
    `Passengers: ${b.passengers}${b.wheelchair ? " (wheelchair needed)" : ""}`,
    `Vehicle: ${b.vehicle}`,
  ]
    .filter(Boolean)
    .join("\n");

/* CSV: Excel e formula hoye na jay ("=", "+" diye shuru hole ' age) */
const csvCell = (v) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

const downloadCsv = (items) => {
  const head = ["Ref", "Booked on", "Status", "Trip", "Date", "Time", "City", "Flight", "Hospital / hotel", "Passengers", "Vehicle", "Wheelchair", "Patient", "Phone", "Driver", "Driver phone", "Fare (USD)", "Admin note", "Handled by"];
  const rows = items.map((b) => [
    b.ref_code,
    fmtDate(b.created_at),
    statusLabel(b.status),
    tripOf(b.trip).label,
    b.travel_date,
    b.travel_time,
    b.city,
    b.flight,
    b.place,
    b.passengers,
    b.vehicle,
    b.wheelchair ? "Yes" : "No",
    b.name,
    b.phone,
    b.driver_name,
    b.driver_phone,
    b.fare,
    b.admin_note,
    b.handled_by,
  ]);
  const csv = [head].concat(rows).map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pick-drop-bookings-${todayStr()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* =====================================================
   PAGE
   ===================================================== */
const AdminPickdrop = () => {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [status, setStatus] = useState("");
  const [trip, setTrip] = useState("");
  const [when, setWhen] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const [openId, setOpenId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);
  const reqId = useRef(0);

  const notify = (text, type = "success") => setToast({ text, type, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Search: type kora thamle 400ms por khoje
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    const my = ++reqId.current;
    setLoading(true);
    setLoadError("");
    try {
      const res = await bookingApi.list({ status, trip, when, q, page });
      if (my !== reqId.current) return; // purono request er uttor bad
      const data = (res && res.data) || {};
      const list = Array.isArray(data.items) ? data.items : [];
      const m = data.meta || { current_page: 1, last_page: 1, total: list.length };
      // Shesh page er shob muche gele ager page e
      if (!list.length && m.current_page > 1 && m.current_page > m.last_page) {
        setPage(m.last_page);
        return;
      }
      setItems(list);
      setMeta(m);
      setCounts(data.counts || {});
      setLoading(false);
    } catch (err) {
      if (my !== reqId.current) return;
      setLoadError(errorText(err));
      setLoading(false);
    }
  }, [status, trip, when, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const pickStatus = (s) => {
    setStatus(s);
    setPage(1);
  };

  const pickToday = () => {
    setStatus("");
    setWhen("today");
    setPage(1);
  };

  const current = items.find((x) => x.id === openId) || null;

  const onUpdated = (item, newCounts) => {
    setItems((l) => l.map((x) => (x.id === item.id ? item : x)));
    if (newCounts) setCounts(newCounts);
    refreshBadges();
  };

  const onDeleted = (id, newCounts) => {
    setOpenId(null);
    setItems((l) => l.filter((x) => x.id !== id));
    if (newCounts) setCounts(newCounts);
    notify("Booking deleted.");
    refreshBadges();
    load();
  };

  /* List theke shorasori delete (confirm kore) */
  const [deletingId, setDeletingId] = useState(null);
  const deleteRow = async (b) => {
    if (deletingId) return;
    if (!window.confirm(`Delete booking ${b.ref_code} (${b.name})? This cannot be undone.`)) return;
    setDeletingId(b.id);
    try {
      const res = await bookingApi.remove(b.id);
      const data = (res && res.data) || {};
      onDeleted(b.id, data.counts);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeletingId(null);
  };

  /* Export route thakle oita, na thakle list er shob page (max 100) ghure */
  const collectAll = async () => {
    const filters = { status, trip, when, q };
    try {
      const res = await bookingApi.exportAll(filters);
      const data = (res && res.data) || {};
      if (Array.isArray(data.items)) return { list: data.items, limited: Boolean(data.limited) };
    } catch (err) {
      if (!err || (err.status !== 404 && err.status !== 405)) throw err;
    }
    let all = [];
    let p = 1;
    let last = 1;
    do {
      const res = await bookingApi.list({ ...filters, page: p });
      const data = (res && res.data) || {};
      all = all.concat(Array.isArray(data.items) ? data.items : []);
      last = (data.meta && data.meta.last_page) || 1;
      p += 1;
    } while (p <= last && p <= 100);
    return { list: all, limited: last > 100 };
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const { list, limited } = await collectAll();
      if (!list.length) {
        notify("No bookings to export.", "error");
      } else {
        downloadCsv(list);
        notify(limited ? `Exported the latest ${list.length} bookings.` : `Exported ${list.length} bookings.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const filtersOn = Boolean(status || trip || when || q);
  const clearFilters = () => {
    setStatus("");
    setTrip("");
    setWhen("");
    setSearch("");
    setQ("");
    setPage(1);
  };

  const tabs = [{ key: "", label: "All", count: counts.all }].concat(
    STATUSES.map((s) => ({ key: s.key, label: s.label, count: counts[s.key] }))
  );

  const cards = [
    { key: "new", label: "New bookings", icon: "inbox", count: counts.new, onClick: () => pickStatus("new"), on: status === "new" },
    { key: "today", label: "Rides today", icon: "calendar", count: counts.today, onClick: pickToday, on: when === "today" && !status },
    { key: "assigned", label: "Driver assigned", icon: "car", count: counts.assigned, onClick: () => pickStatus("assigned"), on: status === "assigned" },
    { key: "completed", label: "Completed", icon: "check", count: counts.completed, onClick: () => pickStatus("completed"), on: status === "completed" },
  ];

  const today = todayStr();

  return (
    <div className="apd">
      {/* ---------- Header ---------- */}
      <section className="apd-head">
        <div>
          <span className="apd-kicker">
            <Icon name="car" size={15} /> Pick &amp; Drop
          </span>
          <h2>Airport Transfer Bookings</h2>
          <p>Ride requests from the website Pick &amp; Drop page. Confirm with the patient, assign a driver and track each ride.</p>
        </div>
        <div className="apd-head-actions">
          <button type="button" className="apd-btn apd-btn--ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={17} /> Refresh
          </button>
          <button type="button" className="apd-btn" onClick={exportCsv} disabled={exporting}>
            {exporting ? <span className="apd-spinner" aria-hidden="true" /> : <Icon name="download" size={17} />}
            Export CSV
          </button>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="apd-stats">
        {cards.map((c) => (
          <button key={c.key} type="button" className={`apd-stat apd-stat--${c.key} ${c.on ? "is-on" : ""}`} onClick={c.onClick}>
            <span><Icon name={c.icon} size={20} /></span>
            <div>
              <strong>{c.count || 0}</strong>
              <small>{c.label}</small>
            </div>
          </button>
        ))}
      </section>

      {/* ---------- Tabs ---------- */}
      <div className="apd-tabs" role="tablist" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t.key || "all"} type="button" role="tab" aria-selected={status === t.key} className={status === t.key ? "is-on" : ""} onClick={() => pickStatus(t.key)}>
            {t.label}
            <b>{t.count || 0}</b>
          </button>
        ))}
      </div>

      {/* ---------- Toolbar ---------- */}
      <div className="apd-toolbar">
        <label className="apd-search">
          <Icon name="search" />
          <input type="search" placeholder="Search name, phone, ref, flight, city or driver" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search bookings" />
        </label>
        <select value={trip} onChange={(e) => { setTrip(e.target.value); setPage(1); }} aria-label="Trip type">
          <option value="">All trips</option>
          {TRIPS.map((t) => (
            <option key={t.key} value={t.key}>{t.label}</option>
          ))}
        </select>
        <select value={when} onChange={(e) => { setWhen(e.target.value); setPage(1); }} aria-label="Travel date">
          {WHEN.map((w) => (
            <option key={w.key || "any"} value={w.key}>{w.label}</option>
          ))}
        </select>
        {filtersOn && (
          <button type="button" className="apd-clear" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {loadError && (
        <div className="apd-banner apd-banner--error" role="alert">
          <Icon name="alert" />
          <span>{loadError}</span>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      {/* ---------- List ---------- */}
      <section className="apd-list" aria-busy={loading}>
        {loading && !items.length ? (
          [0, 1, 2, 3].map((i) => <div key={i} className="apd-row apd-row--skel" aria-hidden="true" />)
        ) : !items.length ? (
          <div className="apd-empty">
            <Icon name="car" size={34} />
            <strong>{filtersOn ? "No booking matches your filter" : "No bookings yet"}</strong>
            <p>{filtersOn ? "Try another search or clear the filters." : "Bookings from the website Pick & Drop form will appear here."}</p>
            {filtersOn && (
              <button type="button" className="apd-btn apd-btn--ghost" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        ) : (
          items.map((b) => {
            const d = parseDay(b.travel_date);
            const t = tripOf(b.trip);
            return (
              <div
                key={b.id}
                role="button"
                tabIndex={0}
                className={`apd-row ${b.status === "new" ? "is-new" : ""}`}
                onClick={() => setOpenId(b.id)}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    setOpenId(b.id);
                  }
                }}
                aria-label={`Open booking ${b.ref_code} for ${b.name}`}
              >
                <span className={`apd-when ${b.travel_date === today ? "is-today" : ""}`} title={fmtDay(b.travel_date)}>
                  <b>{d ? d.getDate() : "-"}</b>
                  <small>{b.travel_date === today ? "Today" : d ? d.toLocaleDateString("en-GB", { month: "short" }) : ""}</small>
                </span>
                <div className="apd-row-main">
                  <div className="apd-row-top">
                    <strong className="apd-name">{b.name}</strong>
                    <span className={`apd-trip apd-trip--${t.key}`}>
                      <Icon name={t.icon} size={14} /> {t.label}
                    </span>
                    {b.wheelchair && (
                      <span className="apd-chair"><Icon name="wheelchair" size={13} /> Wheelchair</span>
                    )}
                    <span className="apd-time" title={`Booked ${fmtDate(b.created_at)}`}>{timeAgo(b.created_at)}</span>
                  </div>
                  <p className="apd-route">
                    <Icon name="pin" size={15} />
                    {b.place ? (
                      <>
                        {b.trip === "drop" ? b.place : b.city}
                        <Icon name="arrow" size={14} />
                        {b.trip === "drop" ? b.city : b.place}
                      </>
                    ) : (
                      b.city
                    )}
                    {fmtTime(b.travel_time) && <span>· {fmtTime(b.travel_time)}</span>}
                    <span>· {b.passengers} {Number(b.passengers) === 1 ? "person" : "people"}</span>
                  </p>
                  <div className="apd-row-meta">
                    <code>{b.ref_code}</code>
                    {b.phone && <span><Icon name="phone" size={14} /> {b.phone}</span>}
                    <span><Icon name="car" size={14} /> {b.vehicle}</span>
                    {b.flight && <span><Icon name="plane" size={14} /> {b.flight}</span>}
                    {b.driver_name && <span><Icon name="users" size={14} /> {b.driver_name}</span>}
                  </div>
                </div>
                <div className="apd-row-side">
                  <span className={`apd-status apd-status--${b.status}`}>{statusLabel(b.status)}</span>
                  {b.admin_note && (
                    <span className="apd-has-note" title="Has an admin note"><Icon name="note" size={14} /></span>
                  )}
                  <div className="apd-row-actions">
                    <button
                      type="button"
                      className="apd-icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenId(b.id);
                      }}
                      aria-label={`Edit booking ${b.ref_code}`}
                      title="Edit"
                    >
                      <Icon name="edit" size={16} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="apd-icon-btn apd-icon-btn--red"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteRow(b);
                      }}
                      disabled={deletingId === b.id}
                      aria-label={`Delete booking ${b.ref_code}`}
                      title="Delete"
                    >
                      {deletingId === b.id ? <span className="apd-spinner apd-spinner--dark" aria-hidden="true" /> : <Icon name="trash" size={16} />}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* ---------- Pages ---------- */}
      {meta.last_page > 1 && (
        <nav className="apd-pages" aria-label="Pages">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1 || loading}>
            <Icon name="left" size={16} /> Previous
          </button>
          <span>
            Page {meta.current_page} of {meta.last_page} · {meta.total} bookings
          </span>
          <button type="button" onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))} disabled={page >= meta.last_page || loading}>
            Next <Icon name="right" size={16} />
          </button>
        </nav>
      )}

      {current && (
        <BookingModal
          key={current.id}
          item={current}
          onClose={() => setOpenId(null)}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
          notify={notify}
        />
      )}

      {toast && (
        <div key={toast.id} className={`apd-toast apd-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* =====================================================
   DETAIL MODAL
   ===================================================== */
const BookingModal = ({ item, onClose, onUpdated, onDeleted, notify }) => {
  const [status, setStatus] = useState(item.status);
  const [driverName, setDriverName] = useState(item.driver_name || "");
  const [driverPhone, setDriverPhone] = useState(item.driver_phone || "");
  const [fare, setFare] = useState(item.fare === null || item.fare === undefined ? "" : String(item.fare));
  const [note, setNote] = useState(item.admin_note || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const oldFare = item.fare === null || item.fare === undefined ? "" : String(item.fare);
  const dirty =
    status !== item.status ||
    driverName.trim() !== (item.driver_name || "") ||
    driverPhone.trim() !== (item.driver_phone || "") ||
    fare.trim() !== oldFare ||
    note.trim() !== (item.admin_note || "");

  const t = tripOf(item.trip);
  const waPatient = waLink(item.phone, patientMessage(item));
  const waDriver = waLink(item.driver_phone, driverMessage(item));

  const save = async (nextStatus) => {
    const st = nextStatus || status;
    if (saving) return;
    setSaving(true);
    setError("");
    setFieldErrors({});
    try {
      const fd = new FormData();
      fd.append("status", st);
      fd.append("driver_name", driverName.trim());
      fd.append("driver_phone", driverPhone.trim());
      fd.append("fare", fare.trim());
      fd.append("admin_note", note.trim());
      const res = await bookingApi.update(item.id, fd);
      const data = (res && res.data) || {};
      setStatus(st);
      onUpdated(
        data.item || {
          ...item,
          status: st,
          driver_name: driverName.trim() || null,
          driver_phone: driverPhone.trim() || null,
          fare: fare.trim() === "" ? null : Number(fare),
          admin_note: note.trim() || null,
        },
        data.counts
      );
      notify(`${item.ref_code} saved as ${statusLabel(st)}.`);
    } catch (err) {
      const fe = flatErrors(err);
      setFieldErrors(fe);
      const keys = Object.keys(fe);
      setError(keys.length ? fe[keys[0]] : errorText(err));
    }
    setSaving(false);
  };

  const remove = async () => {
    setDeleting(true);
    try {
      const res = await bookingApi.remove(item.id);
      const data = (res && res.data) || {};
      onDeleted(item.id, data.counts);
    } catch (err) {
      setError(errorText(err));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copied.`);
    } catch {
      notify("Could not copy. Select the text instead.", "error");
    }
  };

  const facts = [
    { icon: "calendar", label: item.trip === "drop" ? "Flight date" : "Arrival date", value: fmtDay(item.travel_date) },
    { icon: "clock", label: item.trip === "drop" ? "Flight time" : "Arrival time", value: fmtTime(item.travel_time), hideEmpty: true },
    { icon: "plane", label: "Flight number", value: item.flight, hideEmpty: true },
    { icon: "pin", label: "City / Airport", value: item.city },
    { icon: "users", label: "Passengers", value: `${item.passengers} ${item.passengers === 1 ? "person" : "people"}` },
    { icon: "car", label: "Vehicle", value: item.vehicle },
    { icon: "hospital", label: item.trip === "drop" ? "Pickup from (hospital / hotel)" : "Drop at (hospital / hotel)", value: item.place, wide: true, hideEmpty: true },
  ].filter((f) => !(f.hideEmpty && !f.value));

  return (
    <Modal title={`Booking ${item.ref_code}`} onClose={onClose}>
      <div className="apd-detail">
        {/* Patient */}
        <div className="apd-detail-top">
          <span className="apd-avatar apd-avatar--lg" aria-hidden="true">
            {String(item.name || "?").trim().charAt(0).toUpperCase()}
          </span>
          <div className="apd-detail-who">
            <div className="apd-detail-tags">
              <span className={`apd-status apd-status--${item.status}`}>{statusLabel(item.status)}</span>
              <span className={`apd-trip apd-trip--${t.key}`}><Icon name={t.icon} size={14} /> {t.label}</span>
              {item.wheelchair && <span className="apd-chair"><Icon name="wheelchair" size={13} /> Wheelchair needed</span>}
            </div>
            <h4>{item.name}</h4>
            <p className="apd-sub">
              <Icon name="clock" size={14} /> Booked {fmtDate(item.created_at)}
            </p>
          </div>
        </div>

        {/* Trip */}
        <section className="apd-block">
          <h5>Trip details</h5>
          <dl className="apd-facts">
            {facts.map((f) => (
              <div key={f.label} className={`apd-fact ${f.wide ? "apd-fact--wide" : ""}`}>
                <Icon name={f.icon} size={18} />
                <div>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        {/* Contact */}
        <section className="apd-block">
          <h5>Contact patient</h5>
          <div className="apd-reply">
            {waPatient && (
              <a className="apd-reply-btn apd-reply-btn--wa" href={waPatient} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={20} />
                <span><strong>WhatsApp</strong><small>Sends trip details</small></span>
              </a>
            )}
            {item.phone && (
              <a className="apd-reply-btn" href={`tel:${item.phone}`}>
                <Icon name="phone" size={20} />
                <span><strong>Call</strong><small>{item.phone}</small></span>
              </a>
            )}
          </div>
          <div className="apd-copy-row">
            {item.phone && (
              <button type="button" onClick={() => copy(item.phone, "Phone")}>
                <Icon name="copy" size={14} /> Copy phone
              </button>
            )}
            <button type="button" onClick={() => copy(driverMessage(item), "Trip details")}>
              <Icon name="copy" size={14} /> Copy trip for driver
            </button>
            {item.status === "new" && (
              <button type="button" className="apd-mark" onClick={() => save("confirmed")} disabled={saving}>
                <Icon name="check" size={14} /> Mark as confirmed
              </button>
            )}
          </div>
        </section>

        {/* Admin */}
        <section className="apd-block apd-admin">
          <h5>Update</h5>
          <div className="apd-status-pick" role="radiogroup" aria-label="Status">
            {STATUSES.map((s) => (
              <label key={s.key} className={`apd-pick apd-pick--${s.key} ${status === s.key ? "is-on" : ""}`}>
                <input type="radio" name="apd-status" value={s.key} checked={status === s.key} onChange={() => setStatus(s.key)} />
                <strong>{s.label}</strong>
                <small>{s.hint}</small>
              </label>
            ))}
          </div>

          <div className="apd-fields">
            <label className={`apd-field ${fieldErrors.driver_name ? "has-error" : ""}`}>
              <span>Driver name</span>
              <input type="text" maxLength={80} value={driverName} onChange={(e) => setDriverName(e.target.value)} placeholder="e.g. Ravi Kumar" />
              {fieldErrors.driver_name && <small className="apd-field-error">{fieldErrors.driver_name}</small>}
            </label>
            <label className={`apd-field ${fieldErrors.driver_phone ? "has-error" : ""}`}>
              <span>Driver phone</span>
              <input type="tel" maxLength={30} value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} placeholder="+91 XXXXX-XXXXX" />
              {fieldErrors.driver_phone && <small className="apd-field-error">{fieldErrors.driver_phone}</small>}
            </label>
            <label className={`apd-field ${fieldErrors.fare ? "has-error" : ""}`}>
              <span>Fare (USD)</span>
              <input type="number" min="0" step="0.01" inputMode="decimal" value={fare} onChange={(e) => setFare(e.target.value)} placeholder="e.g. 25" />
              {fieldErrors.fare && <small className="apd-field-error">{fieldErrors.fare}</small>}
            </label>
          </div>

          {waDriver && (
            <a className="apd-driver-msg" href={waDriver} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" size={16} /> Send trip to driver on WhatsApp
            </a>
          )}

          <label className="apd-note">
            <span>Admin note <em>(only staff can see this)</em></span>
            <textarea rows="3" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Patient lands at terminal 2, needs help with 3 bags" />
          </label>
          {item.handled_by && (
            <p className="apd-sub">Last updated by {item.handled_by} · {fmtDate(item.updated_at)}</p>
          )}
          {error && (
            <div className="apd-banner apd-banner--error" role="alert">
              <Icon name="alert" /> <span>{error}</span>
            </div>
          )}
        </section>

        <div className="apd-modal-foot">
          {confirmDelete ? (
            <div className="apd-confirm">
              <span>Delete this booking? This cannot be undone.</span>
              <button type="button" className="apd-btn apd-btn--ghost apd-btn--sm" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" className="apd-btn apd-btn--red apd-btn--sm" onClick={remove} disabled={deleting}>
                {deleting ? <span className="apd-spinner" aria-hidden="true" /> : <Icon name="trash" size={16} />} Delete
              </button>
            </div>
          ) : (
            <>
              <button type="button" className="apd-link-danger" onClick={() => setConfirmDelete(true)}>
                <Icon name="trash" size={16} /> Delete
              </button>
              <div className="apd-foot-right">
                <button type="button" className="apd-btn apd-btn--ghost" onClick={onClose}>
                  Close
                </button>
                <button type="button" className="apd-btn" onClick={() => save()} disabled={!dirty || saving}>
                  {saving ? <span className="apd-spinner" aria-hidden="true" /> : <Icon name="check" size={17} />}
                  Save
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

/* =====================================================
   SMALL PARTS
   ===================================================== */
const Modal = ({ title, onClose, children }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
    };
  }, []);

  return (
    <div className="apd-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="apd-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="apd-modal-head">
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

export default AdminPickdrop;