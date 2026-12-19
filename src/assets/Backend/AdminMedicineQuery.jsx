import { useCallback, useEffect, useRef, useState } from "react";
import "../Backend/Css/AdminMedicineQuery.css";
import { apiRequest, API_URL, getToken } from "../../components/api";

/* =====================================================
   ADMIN > MEDICINE REQUESTS ("mdq-" class)
   Rakhbe: src/assets/Backend/AdminMedicineQuery.jsx   (/admin/medicine-requests)

   Website er Overseas Pharmacy page er "Request a medicine" form theke asha request.
   Apnar backend er API:
   GET    /api/admin/medicine/requests?page=&status=&urgency=&district=&q=
   PUT    /api/admin/medicine/requests/{id}               status / admin_note
   DELETE /api/admin/medicine/requests/{id}
   GET    /api/admin/medicine/requests/{id}/files/{index} prescription file (login token diye)
   GET    /api/admin/medicine/requests/export             (na thakle shob page ghure CSV banay)
   Route alada hole shudhu niche BASE / filePath change korun.
   ===================================================== */

const BASE = "/admin/medicine/requests";
const filePath = (id, index) => `${BASE}/${id}/files/${index}`;

const query = (params) => {
  const q = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== null && params[k] !== undefined)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join("&");
  return q ? `?${q}` : "";
};

const medicineApi = {
  list: (params) => apiRequest(`${BASE}${query(params)}`),
  exportAll: (params) => apiRequest(`${BASE}/export${query(params)}`),
  update: (id, fd) => apiRequest(`${BASE}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${id}`, { method: "DELETE" }),
};

const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chapai Nawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
  "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokathi", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram",
  "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi",
  "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali", "Pirojpur",
  "Rajbari", "Rajshahi", "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj",
  "Sunamganj", "Sylhet", "Tangail", "Thakurgaon", "Other",
];

const STATUSES = [
  { key: "new", label: "New", hint: "Not checked yet" },
  { key: "quoted", label: "Quoted", hint: "Price sent to patient" },
  { key: "ordered", label: "Ordered", hint: "Patient approved, buying" },
  { key: "delivered", label: "Delivered", hint: "Reached the patient" },
  { key: "cancelled", label: "Cancelled", hint: "Not going ahead" },
];
const statusLabel = (s) => {
  const f = STATUSES.find((x) => x.key === s);
  return f ? f.label : String(s || "-");
};

// API "url" (signed link) dile: 25 minute er beshi purono list hole detail kholar age reload
const LINK_FRESH_MS = 25 * 60 * 1000;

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
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  doctor: <><path d="M6 3v5a4 4 0 0 0 8 0V3" /><path d="M10 12v3a5 5 0 0 0 10 0v-1" /><circle cx="20" cy="12" r="2" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 13h6M9 17h4" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  open: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  flash: <path d="M13 3L5 14h6l-1 7 8-11h-6z" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  whatsapp: <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3zm4.2 12.4c-.2.5-1 1-1.5 1-.4.1-.9.1-2.9-.7-2.4-1-4-3.5-4.1-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.6-.3h.5c.2 0 .4 0 .6.4l.8 1.8c.1.1.1.3 0 .4l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.3.3.1.4.1.6-.1l.7-.9c.2-.2.3-.2.6-.1l1.7.8c.2.1.4.2.4.3.1.2.1.6-.1 1z" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name]}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const errorText = (err) => {
  if (err && err.status === 403) return "You do not have permission for Medicine Requests.";
  if (err && err.status === 404) return "Not found. The request may be deleted, or this API route does not exist yet.";
  if (err && err.status === 405) return "This API route does not exist yet on the backend (405).";
  return (err && err.message) || "Something went wrong.";
};

/* Medicine: string ba { name, strength, qty, ... } */
const medicineText = (m) => {
  if (m === null || m === undefined) return "";
  if (typeof m !== "object") return String(m);
  const name = m.name || m.medicine || m.title || "";
  const rest = Object.keys(m)
    .filter((k) => !["name", "medicine", "title"].includes(k) && m[k] !== null && m[k] !== "")
    .map((k) => String(m[k]));
  return [name].concat(rest).filter(Boolean).join(" · ");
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

const fmtSize = (b) => {
  const n = Number(b) || 0;
  if (n >= 1048576) return `${(n / 1048576).toFixed(1)} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return n ? `${n} B` : "";
};

/* API "files" ba "prescriptions" duitai chole */
const filesOf = (r) => {
  const f = (r && (r.files || r.prescriptions)) || [];
  return Array.isArray(f) ? f : [];
};
const isImage = (f) =>
  Boolean(f.is_image) || f.type === "image" || String(f.mime || "").indexOf("image/") === 0 || /\.(jpe?g|png|gif|webp)$/i.test(String(f.name || ""));

/* WhatsApp link: 017... -> 88017... */
const waLink = (phone) => {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("0")) d = `88${d}`;
  return `https://wa.me/${d}`;
};

/* CSV: Excel e formula hoye na jay ("=", "+" diye shuru hole ' age) */
const csvCell = (v) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

const downloadCsv = (items) => {
  const head = ["Ref", "Date", "Status", "Urgency", "Patient", "Phone", "Email", "District", "Doctor", "Medicines", "Files", "Patient note", "Admin note", "Handled by"];
  const rows = items.map((r) => [
    r.ref_code,
    fmtDate(r.created_at),
    statusLabel(r.status),
    r.urgency === "urgent" ? "Urgent" : "Regular",
    r.name,
    r.phone,
    r.email,
    r.district,
    r.doctor,
    (r.medicines || []).map(medicineText).join("; "),
    filesOf(r).length,
    r.notes,
    r.admin_note,
    r.handled_by,
  ]);
  const csv = [head].concat(rows).map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `medicine-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* =====================================================
   PAGE
   ===================================================== */
const AdminMedicineQuery = () => {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [counts, setCounts] = useState({});
  const [districts, setDistricts] = useState(DISTRICTS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [status, setStatus] = useState("");
  const [urgency, setUrgency] = useState("");
  const [district, setDistrict] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const [openId, setOpenId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);
  const loadedAt = useRef(0);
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
      const res = await medicineApi.list({ status, urgency, district, q, page });
      if (my !== reqId.current) return null; // purono request er uttor bad
      const data = (res && res.data) || {};
      const list = Array.isArray(data.items) ? data.items : [];
      const m = data.meta || { current_page: 1, last_page: 1, total: list.length };
      // Shesh page er shob muche gele ager page e
      if (!list.length && m.current_page > 1 && m.current_page > m.last_page) {
        setPage(m.last_page);
        return null;
      }
      setItems(list);
      setMeta(m);
      setCounts(data.counts || {});
      if (Array.isArray(data.districts) && data.districts.length) setDistricts(data.districts);
      loadedAt.current = Date.now();
      setLoading(false);
      return list;
    } catch (err) {
      if (my !== reqId.current) return null;
      setLoadError(errorText(err));
      setLoading(false);
      return null;
    }
  }, [status, urgency, district, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const pickStatus = (s) => {
    setStatus(s);
    setPage(1);
  };

  const openItem = async (item) => {
    // Prescription er link purono hoye gele age notun list
    if (Date.now() - loadedAt.current > LINK_FRESH_MS) await load();
    setOpenId(item.id);
  };

  const current = items.find((x) => x.id === openId) || null;

  const onUpdated = (item, newCounts) => {
    setItems((l) => l.map((x) => (x.id === item.id ? item : x)));
    if (newCounts) setCounts(newCounts);
  };

  const onDeleted = (id, newCounts) => {
    setOpenId(null);
    setItems((l) => l.filter((x) => x.id !== id));
    if (newCounts) setCounts(newCounts);
    notify("Request deleted.");
    load();
  };

  /* Export route thakle oita, na thakle list er shob page (max 100) ghure */
  const collectAll = async () => {
    const filters = { status, urgency, district, q };
    try {
      const res = await medicineApi.exportAll(filters);
      const data = (res && res.data) || {};
      if (Array.isArray(data.items)) return { list: data.items, limited: Boolean(data.limited) };
    } catch (err) {
      if (!err || (err.status !== 404 && err.status !== 405)) throw err;
    }
    let all = [];
    let p = 1;
    let last = 1;
    do {
      const res = await medicineApi.list({ ...filters, page: p });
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
        notify("No requests to export.", "error");
      } else {
        downloadCsv(list);
        notify(limited ? `Exported the latest ${list.length} requests.` : `Exported ${list.length} requests.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const filtersOn = Boolean(status || urgency || district || q);
  const clearFilters = () => {
    setStatus("");
    setUrgency("");
    setDistrict("");
    setSearch("");
    setQ("");
    setPage(1);
  };

  const tabs = [{ key: "", label: "All", count: counts.all }].concat(
    STATUSES.map((s) => ({ key: s.key, label: s.label, count: counts[s.key] }))
  );

  return (
    <div className="mdq">
      {/* ---------- Header ---------- */}
      <section className="mdq-head">
        <div>
          <span className="mdq-kicker">
            <Icon name="pill" size={15} /> Medical Services
          </span>
          <h2>Medicine Requests</h2>
          <p>Prescriptions sent from the Overseas Pharmacy page. Check, send a quote and track each order.</p>
        </div>
        <div className="mdq-head-actions">
          <button type="button" className="mdq-btn mdq-btn--ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={17} /> Refresh
          </button>
          <button type="button" className="mdq-btn" onClick={exportCsv} disabled={exporting}>
            {exporting ? <span className="mdq-spinner" aria-hidden="true" /> : <Icon name="download" size={17} />}
            Export CSV
          </button>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="mdq-stats">
        <button type="button" className={`mdq-stat mdq-stat--new ${status === "new" && !urgency ? "is-on" : ""}`} onClick={() => { setUrgency(""); pickStatus("new"); }}>
          <span><Icon name="inbox" size={20} /></span>
          <div>
            <strong>{counts.new || 0}</strong>
            <small>New requests</small>
          </div>
        </button>
        {counts.urgent_new !== undefined ? (
          <button type="button" className={`mdq-stat mdq-stat--urgent ${status === "new" && urgency === "urgent" ? "is-on" : ""}`} onClick={() => { setUrgency("urgent"); pickStatus("new"); }}>
            <span><Icon name="flash" size={20} /></span>
            <div>
              <strong>{counts.urgent_new || 0}</strong>
              <small>Urgent, not checked</small>
            </div>
          </button>
        ) : (
          <button type="button" className={`mdq-stat ${status === "delivered" ? "is-on" : ""}`} onClick={() => { setUrgency(""); pickStatus("delivered"); }}>
            <span><Icon name="check" size={20} /></span>
            <div>
              <strong>{counts.delivered || 0}</strong>
              <small>Delivered</small>
            </div>
          </button>
        )}
        <button type="button" className={`mdq-stat ${status === "quoted" ? "is-on" : ""}`} onClick={() => { setUrgency(""); pickStatus("quoted"); }}>
          <span><Icon name="note" size={20} /></span>
          <div>
            <strong>{counts.quoted || 0}</strong>
            <small>Waiting for patient</small>
          </div>
        </button>
        <button type="button" className={`mdq-stat ${status === "ordered" ? "is-on" : ""}`} onClick={() => { setUrgency(""); pickStatus("ordered"); }}>
          <span><Icon name="pill" size={20} /></span>
          <div>
            <strong>{counts.ordered || 0}</strong>
            <small>Being ordered</small>
          </div>
        </button>
      </section>

      {/* ---------- Tabs ---------- */}
      <div className="mdq-tabs" role="tablist" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t.key || "all"} type="button" role="tab" aria-selected={status === t.key} className={status === t.key ? "is-on" : ""} onClick={() => pickStatus(t.key)}>
            {t.label}
            <b>{t.count || 0}</b>
          </button>
        ))}
      </div>

      {/* ---------- Toolbar ---------- */}
      <div className="mdq-toolbar">
        <label className="mdq-search">
          <Icon name="search" />
          <input type="search" placeholder="Search name, phone, ref code or medicine" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search requests" />
        </label>
        <select value={urgency} onChange={(e) => { setUrgency(e.target.value); setPage(1); }} aria-label="Filter by urgency">
          <option value="">Any urgency</option>
          <option value="urgent">Urgent</option>
          <option value="regular">Regular</option>
        </select>
        <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} aria-label="Filter by district">
          <option value="">All districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        {filtersOn && (
          <button type="button" className="mdq-clear" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {loadError && (
        <div className="mdq-banner mdq-banner--error" role="alert">
          <Icon name="alert" />
          <span>{loadError}</span>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      {/* ---------- List ---------- */}
      <section className="mdq-list" aria-busy={loading}>
        {loading && !items.length ? (
          [0, 1, 2, 3].map((i) => <div key={i} className="mdq-row mdq-row--skel" aria-hidden="true" />)
        ) : !items.length ? (
          <div className="mdq-empty">
            <Icon name="inbox" size={34} />
            <strong>{filtersOn ? "No request matches your filter" : "No medicine requests yet"}</strong>
            <p>{filtersOn ? "Try another search or clear the filters." : "Requests from the website form will appear here."}</p>
            {filtersOn && (
              <button type="button" className="mdq-btn mdq-btn--ghost" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        ) : (
          items.map((r) => {
            const meds = (r.medicines || []).map(medicineText).filter(Boolean);
            const files = filesOf(r).length;
            const urgent = r.urgency === "urgent";
            return (
              <button
                key={r.id}
                type="button"
                className={`mdq-row ${urgent ? "is-urgent" : ""} ${r.status === "new" ? "is-new" : ""}`}
                onClick={() => openItem(r)}
                aria-label={`Open request ${r.ref_code} from ${r.name}`}
              >
                <div className="mdq-row-main">
                  <div className="mdq-row-top">
                    <code>{r.ref_code}</code>
                    {urgent && (
                      <span className="mdq-urgent"><Icon name="flash" size={13} /> Urgent</span>
                    )}
                    <span className="mdq-time" title={fmtDate(r.created_at)}>{timeAgo(r.created_at)}</span>
                  </div>
                  <strong className="mdq-name">{r.name}</strong>
                  <div className="mdq-row-meta">
                    <span><Icon name="phone" size={14} /> {r.phone}</span>
                    <span><Icon name="pin" size={14} /> {r.district}</span>
                    {files > 0 && (
                      <span><Icon name="file" size={14} /> {files} {files === 1 ? "file" : "files"}</span>
                    )}
                  </div>
                  {meds.length > 0 && (
                    <ul className="mdq-meds">
                      {meds.slice(0, 2).map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                      {meds.length > 2 && <li className="is-more">+{meds.length - 2} more</li>}
                    </ul>
                  )}
                </div>
                <div className="mdq-row-side">
                  <span className={`mdq-status mdq-status--${r.status}`}>{statusLabel(r.status)}</span>
                  {r.admin_note && (
                    <span className="mdq-has-note" title="Has an admin note"><Icon name="note" size={14} /></span>
                  )}
                  <Icon name="right" size={18} />
                </div>
              </button>
            );
          })
        )}
      </section>

      {/* ---------- Pages ---------- */}
      {meta.last_page > 1 && (
        <nav className="mdq-pages" aria-label="Pages">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1 || loading}>
            <Icon name="left" size={16} /> Previous
          </button>
          <span>
            Page {meta.current_page} of {meta.last_page} · {meta.total} requests
          </span>
          <button type="button" onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))} disabled={page >= meta.last_page || loading}>
            Next <Icon name="right" size={16} />
          </button>
        </nav>
      )}

      {current && (
        <RequestModal
          key={current.id}
          item={current}
          onClose={() => setOpenId(null)}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
          notify={notify}
        />
      )}

      {toast && (
        <div key={toast.id} className={`mdq-toast mdq-toast--${toast.type}`} role="status">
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
const RequestModal = ({ item, onClose, onUpdated, onDeleted, notify }) => {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(item.admin_note || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty = status !== item.status || note.trim() !== (item.admin_note || "");
  const meds = (item.medicines || []).map(medicineText).filter(Boolean);
  const files = filesOf(item);
  const blobs = useFileBlobs(item.id, files);
  const wa = waLink(item.phone);

  const save = async () => {
    if (!dirty || saving) return;
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("status", status);
      fd.append("admin_note", note.trim());
      const res = await medicineApi.update(item.id, fd);
      const data = (res && res.data) || {};
      onUpdated(data.item || { ...item, status, admin_note: note.trim() }, data.counts);
      notify(`${item.ref_code} saved as ${statusLabel(status)}.`);
    } catch (err) {
      const errs = err && err.data && err.data.errors;
      setError(errs ? Object.values(errs)[0][0] : errorText(err));
    }
    setSaving(false);
  };

  const remove = async () => {
    setDeleting(true);
    try {
      const res = await medicineApi.remove(item.id);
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

  return (
    <Modal title={`Request ${item.ref_code}`} onClose={onClose}>
      <div className="mdq-detail">
        {/* Patient */}
        <div className="mdq-detail-top">
          <div>
            <div className="mdq-detail-tags">
              <span className={`mdq-status mdq-status--${item.status}`}>{statusLabel(item.status)}</span>
              {item.urgency === "urgent" ? (
                <span className="mdq-urgent"><Icon name="flash" size={13} /> Urgent</span>
              ) : (
                <span className="mdq-regular">Regular</span>
              )}
            </div>
            <h4>{item.name}</h4>
            <p className="mdq-sub">
              <Icon name="clock" size={14} /> Sent {fmtDate(item.created_at)}
            </p>
          </div>
          <div className="mdq-contact-btns">
            <a className="mdq-btn mdq-btn--ghost mdq-btn--sm" href={`tel:${item.phone}`}>
              <Icon name="phone" size={16} /> Call
            </a>
            {wa && (
              <a className="mdq-btn mdq-btn--wa mdq-btn--sm" href={wa} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={16} /> WhatsApp
              </a>
            )}
          </div>
        </div>

        <dl className="mdq-facts">
          <div>
            <dt><Icon name="phone" size={14} /> Phone</dt>
            <dd>
              {item.phone}
              <button type="button" className="mdq-copy" onClick={() => copy(item.phone, "Phone")} aria-label="Copy phone">
                <Icon name="copy" size={14} />
              </button>
            </dd>
          </div>
          <div>
            <dt><Icon name="mail" size={14} /> Email</dt>
            <dd>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : <span className="mdq-muted">Not given</span>}</dd>
          </div>
          <div>
            <dt><Icon name="pin" size={14} /> District</dt>
            <dd>{item.district || "-"}</dd>
          </div>
          <div>
            <dt><Icon name="doctor" size={14} /> Doctor</dt>
            <dd>{item.doctor || <span className="mdq-muted">Not given</span>}</dd>
          </div>
        </dl>

        {/* Medicines */}
        <section className="mdq-block">
          <h5>Medicines ({meds.length})</h5>
          {meds.length ? (
            <ol className="mdq-med-list">
              {meds.map((m, i) => (
                <li key={i}>
                  <Icon name="pill" size={15} /> {m}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mdq-muted">No medicine names given. Check the prescription.</p>
          )}
        </section>

        {/* Prescriptions */}
        <section className="mdq-block">
          <h5>Prescriptions ({files.length})</h5>
          {files.length ? (
            <ul className="mdq-files">
              {files.map((f, i) => {
                const idx = f.index !== undefined ? f.index : i;
                const b = blobs[idx] || {};
                const src = f.url || b.url || "";
                const dl = f.download_url || b.url || "";
                const img = isImage(f);
                return (
                  <li key={idx}>
                    {src ? (
                      <a className="mdq-file-thumb" href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${f.name}`}>
                        {img ? <img src={src} alt="" loading="lazy" /> : <Icon name="file" size={30} />}
                      </a>
                    ) : (
                      <span className={`mdq-file-thumb ${b.error ? "" : "is-loading"}`}>
                        <Icon name={img ? "image" : "file"} size={30} />
                      </span>
                    )}
                    <div className="mdq-file-info">
                      <strong title={f.name}>{f.name}</strong>
                      <small>{fmtSize(f.size)}</small>
                      {b.error ? (
                        <small className="mdq-file-error">Could not load file ({b.error})</small>
                      ) : src ? (
                        <div>
                          <a href={src} target="_blank" rel="noopener noreferrer"><Icon name="open" size={14} /> Open</a>
                          <a href={dl} download={f.name}><Icon name="download" size={14} /> Download</a>
                        </div>
                      ) : (
                        <small>Loading...</small>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mdq-muted">No prescription uploaded. Ask the patient to send it on WhatsApp.</p>
          )}
        </section>

        {item.notes && (
          <section className="mdq-block">
            <h5>Patient note</h5>
            <p className="mdq-quote">{item.notes}</p>
          </section>
        )}

        {/* Admin */}
        <section className="mdq-block mdq-admin">
          <h5>Update</h5>
          <div className="mdq-status-pick" role="radiogroup" aria-label="Status">
            {STATUSES.map((s) => (
              <label key={s.key} className={`mdq-pick mdq-pick--${s.key} ${status === s.key ? "is-on" : ""}`}>
                <input type="radio" name="mdq-status" value={s.key} checked={status === s.key} onChange={() => setStatus(s.key)} />
                <strong>{s.label}</strong>
                <small>{s.hint}</small>
              </label>
            ))}
          </div>
          <label className="mdq-note">
            <span>Admin note <em>(only staff can see this)</em></span>
            <textarea rows="3" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Quoted 12,500 BDT, delivery in 7 days" />
          </label>
          {item.handled_by && (
            <p className="mdq-sub">Last updated by {item.handled_by} · {fmtDate(item.updated_at)}</p>
          )}
          {error && (
            <div className="mdq-banner mdq-banner--error" role="alert">
              <Icon name="alert" /> <span>{error}</span>
            </div>
          )}
        </section>

        <div className="mdq-modal-foot">
          {confirmDelete ? (
            <div className="mdq-confirm">
              <span>Delete this request and its prescriptions? This cannot be undone.</span>
              <button type="button" className="mdq-btn mdq-btn--ghost mdq-btn--sm" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" className="mdq-btn mdq-btn--red mdq-btn--sm" onClick={remove} disabled={deleting}>
                {deleting ? <span className="mdq-spinner" aria-hidden="true" /> : <Icon name="trash" size={16} />} Delete
              </button>
            </div>
          ) : (
            <>
              <button type="button" className="mdq-link-danger" onClick={() => setConfirmDelete(true)}>
                <Icon name="trash" size={16} /> Delete
              </button>
              <div className="mdq-foot-right">
                <button type="button" className="mdq-btn mdq-btn--ghost" onClick={onClose}>
                  Close
                </button>
                <button type="button" className="mdq-btn" onClick={save} disabled={!dirty || saving}>
                  {saving ? <span className="mdq-spinner" aria-hidden="true" /> : <Icon name="check" size={17} />}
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
   PRESCRIPTION FILE (login token diye fetch kore blob link banay)
   API jodi file er "url" dey, tahole oitai use hoy, fetch lage na.
   ===================================================== */
const useFileBlobs = (id, files) => {
  const [blobs, setBlobs] = useState({});

  useEffect(() => {
    let alive = true;
    const made = [];
    files.forEach((f, i) => {
      if (f.url) return;
      const idx = f.index !== undefined ? f.index : i;
      const token = typeof getToken === "function" ? getToken() : "";
      fetch(`${API_URL}${filePath(id, idx)}`, {
        headers: token ? { Accept: "*/*", Authorization: `Bearer ${token}` } : { Accept: "*/*" },
      })
        .then((r) => {
          if (!r.ok) throw new Error(r.status === 404 ? "not found" : r.status === 403 ? "no permission" : `error ${r.status}`);
          return r.blob();
        })
        .then((blob) => {
          const u = URL.createObjectURL(blob);
          if (!alive) {
            URL.revokeObjectURL(u);
            return;
          }
          made.push(u);
          setBlobs((s) => ({ ...s, [idx]: { url: u } }));
        })
        .catch((e) => {
          if (alive) setBlobs((s) => ({ ...s, [idx]: { error: (e && e.message) || "error" } }));
        });
    });
    return () => {
      alive = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return blobs;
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
    <div className="mdq-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mdq-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mdq-modal-head">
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

export default AdminMedicineQuery;
