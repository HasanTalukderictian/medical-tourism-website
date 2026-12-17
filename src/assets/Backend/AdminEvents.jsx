import { useEffect, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AdminEvents.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > MEDIA > EVENTS
   Rakhbe: src/assets/Backend/AdminEvents.jsx (ager placeholder file er jaygay)
   Design: Banner er "bna-", Offer er "ofa-" ar nijer "eva-" class

   Laravel API:
   GET    /api/admin/events?status=&type=&q=&page=   list + tab er hishab + limits
   POST   /api/admin/events            notun event (picture shoho)
   PUT    /api/admin/events/{id}       edit / show-hide
   DELETE /api/admin/events/{id}
   ===================================================== */

const BASE = "/admin/events";

const query = (params) => {
  const q = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== null && params[k] !== undefined)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join("&");
  return q ? `?${q}` : "";
};

const eventApi = {
  list: (params) => apiRequest(`${BASE}${query(params)}`),
  add: (fd) => apiRequest(BASE, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${id}`, { method: "DELETE" }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  types: ["Health Camp", "Seminar", "Webinar", "Hospital Visit", "Workshop", "Expo"],
  modes: ["In-person", "Online"],
  image_kb: 2048,
  agenda_max: 10,
  agenda_length: 150,
};

const TABS = [
  { key: "all", label: "All" },
  { key: "running", label: "Live now" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "hidden", label: "Hidden" },
];

const STATUS_LABEL = { running: "Live now", upcoming: "Upcoming", past: "Ended" };

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const EMPTY_FORM = {
  title: "",
  type: "",
  mode: "In-person",
  start_at: "",
  end_at: "",
  location: "",
  city: "",
  description: "",
  host: "",
  fee: "Free",
  seats: "",
  booked: "",
  attended: "",
  link: "",
  agenda: "",
  is_active: true,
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
  pin: <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  ticket: <><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" /><path d="M13 6v12" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 20h16" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const str = (v) => (v === null || v === undefined ? "" : String(v));

const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      const key = k.indexOf("agenda.") === 0 ? "agenda" : k; // agenda.2 -> agenda
      if (!out[key]) out[key] = err.data.errors[k][0];
    });
  }
  return out;
};

const errorText = (err) => {
  const fe = flatErrors(err);
  const keys = Object.keys(fe);
  if (keys.length) return fe[keys[0]];
  if (err && err.status === 403) return "You do not have permission for Events (media).";
  if (err && err.status === 413) return "The picture is too big. Choose a smaller file.";
  return (err && err.message) || "Something went wrong.";
};

/* { data: { items, meta, counts, limits } } ba { data: [...] } shob chole */
const dataOf = (res) => (res && res.data && !Array.isArray(res.data) ? res.data : {});

const rowsOf = (res) => {
  if (res && Array.isArray(res.data)) return res.data;
  const d = dataOf(res);
  return Array.isArray(d.items) ? d.items : Array.isArray(d.data) ? d.data : [];
};

const metaOf = (res) => {
  const d = dataOf(res);
  const m = d.meta || (res && res.meta) || {};
  return { current_page: Number(m.current_page) || 1, last_page: Number(m.last_page) || 1, total: Number(m.total) || 0 };
};

const countsOf = (res) => {
  const d = dataOf(res);
  if (d.counts && typeof d.counts === "object") return d.counts;
  if (res && res.counts && typeof res.counts === "object") return res.counts;
  return null;
};

const itemOf = (res) => {
  const d = dataOf(res);
  if (d.item && typeof d.item === "object") return d.item;
  return d.id !== undefined ? d : null;
};

/* Server er event -> admin er shape */
const normalize = (x) => ({
  id: x.id,
  title: str(x.title),
  type: str(x.type),
  mode: str(x.mode) || "In-person",
  start: str(x.start || x.start_at),
  end: str(x.end || x.end_at),
  location: str(x.location),
  city: str(x.city),
  description: str(x.description || x.desc),
  image: x.image || null,
  host: str(x.host),
  fee: str(x.fee),
  seats: x.seats === null || x.seats === undefined ? null : Number(x.seats),
  booked: x.booked === null || x.booked === undefined ? null : Number(x.booked),
  attended: x.attended === null || x.attended === undefined ? null : Number(x.attended),
  link: str(x.link),
  agenda: Array.isArray(x.agenda) ? x.agenda.map(str).filter(Boolean) : [],
  status: str(x.status),
  is_active: x.is_active === undefined ? true : !!x.is_active,
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* "2026-12-20T10:00:00" -> Date (timezone chara = local) */
const toDate = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(str(v));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])) : null;
};

/* datetime-local input er value: "2026-12-20T10:00" */
const toInput = (v) => {
  const d = toDate(v);
  if (!d) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const niceTime = (d) => {
  let h = d.getHours();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`;
};

const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const dateText = (e) => {
  const a = toDate(e.start);
  const b = toDate(e.end);
  if (!a || !b) return "";
  if (sameDay(a, b)) return `${a.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
  return `${a.getDate()} ${MONTHS[a.getMonth()]} - ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
};

const timeText = (e) => {
  const a = toDate(e.start);
  const b = toDate(e.end);
  if (!a || !b) return "";
  return `${niceTime(a)} - ${niceTime(b)}`;
};

/* Browser er shomoy diye abar hishab (list load howar por shomoy chole gele) */
const liveStatus = (e) => {
  const a = toDate(e.start);
  const b = toDate(e.end);
  if (!a || !b) return e.status || "upcoming";
  const now = Date.now();
  if (now < a.getTime()) return "upcoming";
  if (now <= b.getTime()) return "running";
  return "past";
};

const number = (n) => Number(n || 0).toLocaleString("en-US");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const isFree = (fee) => fee.trim().toLowerCase() === "free";

/* ---------------------------- PAGE ---------------------------- */
const AdminEvents = () => {
  const [tab, setTab] = useState("all");
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [counts, setCounts] = useState(null);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null); // { item, copy }
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);
  const reqNo = useRef(0);

  const notify = (text, kind = "success") => setToast({ text, type: kind, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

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
      const res = await eventApi.list({ status: tab === "all" ? "" : tab, type, q, page });
      if (mine !== reqNo.current) return;
      setItems(rowsOf(res).map(normalize));
      setMeta(metaOf(res));
      const c = countsOf(res);
      if (c) setCounts(c);
      const l = dataOf(res).limits;
      if (l) setLimits({ ...DEFAULT_LIMITS, ...l });
    } catch (err) {
      if (mine !== reqNo.current) return;
      setError(err.status === 404 ? "The Events API was not found. Check routes/api.php (admin > events)." : errorText(err));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, type, q, page]);

  const pickTab = (key) => {
    setTab(key);
    setPage(1);
  };

  /* Form save hole: list abar ani (tab / order bodlate pare) */
  const afterSave = (res, isNew) => {
    const c = countsOf(res);
    if (c) setCounts(c);
    setEditing(null);
    notify(isNew ? "Event added." : "Event saved.");
    if (isNew && page !== 1) setPage(1);
    else load();
  };

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await eventApi.update(item.id, fd);
      const fresh = itemOf(res) ? normalize(itemOf(res)) : { ...item, is_active: !item.is_active };
      const c = countsOf(res);
      if (c) setCounts(c);
      if (tab === "hidden" && fresh.is_active) setItems((l) => l.filter((x) => x.id !== item.id));
      else setItems((l) => l.map((x) => (x.id === item.id ? fresh : x)));
      notify(fresh.is_active ? "Now showing on the website." : "Hidden from the website.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      const res = await eventApi.remove(item.id);
      const c = countsOf(res);
      if (c) setCounts(c);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify("Event deleted.");
      if (!c) load();
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const countOf = (key) => (counts && counts[key] !== undefined ? counts[key] : null);
  const liveCount = countOf("running") || 0;
  const filtered = q || type;

  return (
    <div className="bna ofa eva">
      <div className="eva-top">
        <div className="eva-title">
          <span className="eva-title-icon">
            <Icon name="calendar" size={22} />
          </span>
          <div>
            <h2>Events</h2>
            <p>Health camps, seminars, webinars and hospital visits on the website's Events page.</p>
          </div>
        </div>
        <div className="eva-actions">
          {liveCount > 0 && (
            <span className="eva-live-stat">
              <i className="eva-dot" aria-hidden="true" /> {plural(liveCount, "event", "events")} live now
            </span>
          )}
          <a className="bna-btn bna-btn--ghost" href="/events" target="_blank" rel="noreferrer">
            <Icon name="eye" size={16} /> View page
          </a>
          <button type="button" className="bna-btn bna-btn--ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={16} /> Refresh
          </button>
          <button type="button" className="bna-btn" onClick={() => setEditing({ item: null })}>
            <Icon name="plus" size={16} /> Add event
          </button>
        </div>
      </div>

      <section className="bna-card">
        <div className="bna-card-body">
          <div className="eva-filters">
            <div className="eva-tabs" role="tablist" aria-label="Filter events">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  className={`eva-tab eva-tab--${t.key} ${tab === t.key ? "is-active" : ""}`}
                  onClick={() => pickTab(t.key)}
                >
                  {t.key === "running" && liveCount > 0 && <i className="eva-dot" aria-hidden="true" />}
                  {t.label}
                  {countOf(t.key) !== null && <b>{countOf(t.key)}</b>}
                </button>
              ))}
            </div>
            <div className="eva-filter-right">
              <select
                className="eva-type-select"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setPage(1);
                }}
                aria-label="Event type"
              >
                <option value="">All types</option>
                {limits.types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <label className="eva-search">
                <Icon name="search" size={16} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, venue or city" aria-label="Search events" />
                {search && (
                  <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                    <Icon name="close" size={14} />
                  </button>
                )}
              </label>
            </div>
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
              <span className="bna-spinner" aria-hidden="true" /> Loading events...
            </div>
          )}

          {!error && !loading && items.length === 0 && (
            <div className="eva-empty">
              <Icon name="calendar" size={30} />
              <strong>{filtered ? "No event matches" : tab === "all" ? "No events yet" : `No ${TABS.find((t) => t.key === tab).label.toLowerCase()} events`}</strong>
              <small>{filtered ? "Try another name or type." : "Add your first event and it will show on the website."}</small>
              {!filtered && (
                <button type="button" className="bna-btn" onClick={() => setEditing({ item: null })}>
                  <Icon name="plus" size={16} /> Add event
                </button>
              )}
            </div>
          )}

          {items.length > 0 && (
            <div className={`eva-grid ${loading ? "is-loading" : ""}`}>
              {items.map((e) => (
                <EventCard
                  key={e.id}
                  e={e}
                  busy={busyId === e.id}
                  onEdit={() => setEditing({ item: e })}
                  onCopy={() => setEditing({ item: e, copy: true })}
                  onToggle={() => toggle(e)}
                  onDelete={() => setDeleting(e)}
                />
              ))}
            </div>
          )}

          {meta.last_page > 1 && (
            <div className="eva-pager">
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p - 1)} disabled={loading || meta.current_page <= 1}>
                <Icon name="left" size={16} /> Previous
              </button>
              <span>
                Page {meta.current_page} of {meta.last_page} · {plural(meta.total, "event", "events")}
              </span>
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p + 1)} disabled={loading || meta.current_page >= meta.last_page}>
                Next <Icon name="right" size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

      {editing && (
        <EventForm
          item={editing.item}
          copy={!!editing.copy}
          limits={limits}
          onClose={() => setEditing(null)}
          onSaved={afterSave}
        />
      )}

      {deleting && (
        <Modal title="Delete this event?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              <strong>{deleting.title}</strong> and its picture will be removed from the website. This cannot be undone. To keep it, hide it instead.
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

/* ---------- Picture (na thakle placeholder) ---------- */
const Cover = ({ src, alt }) => {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  return (
    <div className={`eva-cover ${failed ? "is-empty" : ""}`}>
      {failed ? <Icon name="cross" size={34} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

/* ---------- List er ekta event ---------- */
const EventCard = ({ e, busy, onEdit, onCopy, onToggle, onDelete }) => {
  const status = liveStatus(e);
  const start = toDate(e.start);
  const hasSeats = typeof e.seats === "number" && e.seats > 0;
  const booked = e.booked || 0;
  const left = hasSeats ? Math.max(0, e.seats - booked) : null;
  const pct = hasSeats ? Math.min(100, (booked / e.seats) * 100) : 0;

  return (
    <article className={`eva-card eva-card--${status} ${e.is_active ? "" : "is-hidden"}`}>
      <div className="eva-card-top">
        <Cover src={e.image} alt={e.title} />
        {start && (
          <span className="eva-date" aria-hidden="true">
            <b>{start.getDate()}</b>
            <small>{MONTHS[start.getMonth()]}</small>
          </span>
        )}
        <span className={`eva-status eva-status--${status}`}>
          {status === "running" && <i className="eva-dot" aria-hidden="true" />}
          {STATUS_LABEL[status]}
        </span>
        {!e.is_active && (
          <span className="eva-hidden-badge">
            <Icon name="eyeOff" size={13} /> Hidden
          </span>
        )}
      </div>

      <div className="eva-card-body">
        <span className="eva-type">{e.type}</span>
        <h3>{e.title}</h3>
        <ul className="eva-meta">
          <li>
            <Icon name="calendar" size={14} /> {dateText(e)}
          </li>
          <li>
            <Icon name="clock" size={14} /> {timeText(e)}
          </li>
          <li>
            <Icon name={e.mode === "Online" ? "video" : "pin"} size={14} /> {e.location}
          </li>
        </ul>

        <div className="eva-tags">
          {e.fee && <span className={`eva-tag ${isFree(e.fee) ? "is-free" : ""}`}>{e.fee}</span>}
          <span className="eva-tag">{e.mode}</span>
          {e.city && e.mode !== "Online" && <span className="eva-tag">{e.city}</span>}
          {status === "past" && typeof e.attended === "number" && <span className="eva-tag">{number(e.attended)}+ joined</span>}
        </div>

        {hasSeats && status !== "past" && (
          <div className={`eva-seats ${left === 0 ? "is-full" : left <= 10 ? "is-few" : ""}`}>
            <div>
              <span>{left === 0 ? "Fully booked" : `${number(left)} seats left`}</span>
              <span>
                {number(booked)}/{number(e.seats)}
              </span>
            </div>
            <i>
              <span style={{ width: `${pct}%` }} />
            </i>
          </div>
        )}
        {status === "past" && typeof e.attended !== "number" && <small className="eva-hint">Tip: add "People joined" so it counts on the website.</small>}
      </div>

      <div className="eva-card-foot">
        <label className="bna-switch" title={e.is_active ? "Hide from website" : "Show on website"}>
          <input type="checkbox" checked={e.is_active} disabled={busy} onChange={onToggle} aria-label="Show on website" />
          <span aria-hidden="true" />
        </label>
        <div className="bna-tools">
          <button type="button" onClick={onEdit} aria-label="Edit" title="Edit">
            <Icon name="edit" size={16} />
          </button>
          <button type="button" onClick={onCopy} aria-label="Duplicate" title="Duplicate (same event on a new date)">
            <Icon name="copy" size={16} />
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

/* ---------- Add / Edit form ---------- */
const formFrom = (item, copy) => {
  if (!item) return { ...EMPTY_FORM };
  return {
    title: copy ? `${item.title} (copy)` : item.title,
    type: item.type,
    mode: item.mode || "In-person",
    start_at: copy ? "" : toInput(item.start),
    end_at: copy ? "" : toInput(item.end),
    location: item.location,
    city: item.city,
    description: item.description,
    host: item.host,
    fee: item.fee,
    seats: item.seats === null ? "" : String(item.seats),
    booked: copy || item.booked === null ? "" : String(item.booked),
    attended: copy || item.attended === null ? "" : String(item.attended),
    link: item.link,
    agenda: item.agenda.join("\n"),
    is_active: copy ? true : item.is_active,
  };
};

const EventForm = ({ item, copy, limits, onClose, onSaved }) => {
  const isNew = !item || copy;
  const [form, setForm] = useState(() => formFrom(item, copy));
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [topError, setTopError] = useState("");

  useEffect(() => {
    if (!image) {
      setPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const n = { ...e };
      delete n[key];
      return n;
    });
  };

  const online = form.mode === "Online";
  const oldImage = item && !copy && !removeImage ? item.image : null;
  const shownImage = preview || oldImage;
  const agendaLines = form.agenda.split("\n").map((l) => l.trim()).filter(Boolean);

  const pickImage = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (IMAGE_TYPES.indexOf(file.type) === -1) {
      setErrors((x) => ({ ...x, image: "The picture must be JPG, PNG or WebP." }));
      return;
    }
    if (file.size > limits.image_kb * 1024) {
      setErrors((x) => ({ ...x, image: `The picture can be up to ${Math.round((limits.image_kb / 1024) * 10) / 10}MB.` }));
      return;
    }
    setImage(file);
    setRemoveImage(false);
    setErrors((x) => {
      const n = { ...x };
      delete n.image;
      return n;
    });
  };

  const dropImage = () => {
    if (image) setImage(null);
    else setRemoveImage(true);
  };

  /* End na dile start er din e 2 ghonta por */
  const changeStart = (v) => {
    set("start_at", v);
    if (v && (!form.end_at || form.end_at < v)) {
      const d = toDate(v);
      if (d) {
        d.setHours(d.getHours() + 2);
        const p = (n) => String(n).padStart(2, "0");
        set("end_at", `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`);
      }
    }
  };

  const validate = () => {
    const out = {};
    if (!form.title.trim()) out.title = "Please write the event name.";
    if (!form.type) out.type = "Please choose the event type.";
    if (!form.start_at) out.start_at = "Please choose when the event starts.";
    if (!form.end_at) out.end_at = "Please choose when the event ends.";
    else if (form.start_at && form.end_at < form.start_at) out.end_at = "The event must end after it starts.";
    if (!form.location.trim()) out.location = online ? 'Write where it happens, e.g. "Live on Zoom".' : "Please write the venue.";
    if (!form.description.trim()) out.description = "Please write a short description.";
    if (form.link.trim() && !/^https?:\/\/\S+$/i.test(form.link.trim())) out.link = "Write the full link, starting with https://";
    if (form.seats !== "" && form.booked !== "" && Number(form.booked) > Number(form.seats)) out.booked = "Booked seats cannot be more than the total seats.";
    if (agendaLines.length > limits.agenda_max) out.agenda = `You can add up to ${limits.agenda_max} points.`;
    else if (agendaLines.some((l) => l.length > limits.agenda_length)) out.agenda = `Each point can be up to ${limits.agenda_length} characters.`;
    return out;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    const local = validate();
    if (Object.keys(local).length) {
      setErrors(local);
      setTopError("Please fix the marked fields.");
      return;
    }
    setSaving(true);
    setErrors({});
    setTopError("");
    try {
      const fd = new FormData();
      ["title", "type", "mode", "start_at", "end_at", "location", "description", "host", "fee", "seats", "booked", "attended"].forEach((k) =>
        fd.append(k, String(form[k]).trim())
      );
      fd.append("city", online ? "" : form.city.trim());
      fd.append("link", online ? form.link.trim() : "");
      fd.append("agenda", agendaLines.join("\n"));
      fd.append("is_active", form.is_active ? "1" : "0");
      if (image) fd.append("image", image);
      else if (removeImage) fd.append("remove_image", "1");

      const res = isNew ? await eventApi.add(fd) : await eventApi.update(item.id, fd);
      onSaved(res, isNew);
    } catch (err) {
      const fe = flatErrors(err);
      setErrors(fe);
      setTopError(errorText(err));
      setSaving(false);
    }
  };

  const title = copy ? "Duplicate event" : isNew ? "Add event" : "Edit event";

  return (
    <Modal title={title} onClose={saving ? () => {} : onClose} wide>
      <form className="ofa-form eva-form" onSubmit={submit} noValidate>
        {copy && <p className="eva-note">A copy of "{item.title}". Choose the new date and time, then save.</p>}
        {topError && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" />
            <span>{topError}</span>
          </div>
        )}

        <h4 className="eva-form-title">Basic info</h4>
        <Field label="Event name" error={errors.title}>
          <input value={form.title} maxLength={120} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Free Health Screening Camp" />
        </Field>

        <div className="bna-row">
          <Field label="Type" error={errors.type}>
            <select value={form.type} onChange={(e) => set("type", e.target.value)}>
              <option value="">Choose type</option>
              {limits.types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <div className="bna-field">
            <span className="bna-label">Where</span>
            <div className="eva-mode" role="radiogroup" aria-label="Where">
              {limits.modes.map((m) => (
                <button key={m} type="button" role="radio" aria-checked={form.mode === m} className={form.mode === m ? "is-active" : ""} onClick={() => set("mode", m)}>
                  <Icon name={m === "Online" ? "video" : "pin"} size={16} /> {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bna-row">
          <Field label="Starts" error={errors.start_at}>
            <input type="datetime-local" value={form.start_at} onChange={(e) => changeStart(e.target.value)} />
          </Field>
          <Field label="Ends" error={errors.end_at} hint="For a multi-day event, choose the last day.">
            <input type="datetime-local" value={form.end_at} min={form.start_at || undefined} onChange={(e) => set("end_at", e.target.value)} />
          </Field>
        </div>

        <div className="bna-row">
          <Field label={online ? "Platform" : "Venue"} error={errors.location}>
            <input value={form.location} maxLength={150} onChange={(e) => set("location", e.target.value)} placeholder={online ? "Live on Zoom" : "e.g. Mirpur, Dhaka"} />
          </Field>
          {online ? (
            <Field label="Join link" optional error={errors.link} hint='The "Join Live" button opens this. Empty = Contact page.'>
              <input type="url" value={form.link} maxLength={255} onChange={(e) => set("link", e.target.value)} placeholder="https://zoom.us/j/..." />
            </Field>
          ) : (
            <Field label="City" optional error={errors.city} hint='Counted in "Cities covered" on the website.'>
              <input value={form.city} maxLength={60} onChange={(e) => set("city", e.target.value)} placeholder="Dhaka" />
            </Field>
          )}
        </div>

        <Field label="Short description" error={errors.description} hint={`${form.description.length}/600`}>
          <textarea rows={3} value={form.description} maxLength={600} onChange={(e) => set("description", e.target.value)} placeholder="What happens at this event and who it is for." />
        </Field>

        <Field label="Picture" optional error={errors.image} hint={`JPG, PNG or WebP, up to ${Math.round((limits.image_kb / 1024) * 10) / 10}MB. A wide picture works best.`}>
          <div className="eva-image">
            <div className={`eva-image-box ${shownImage ? "" : "is-empty"}`}>
              {shownImage ? (
                <img src={shownImage} alt="Event" />
              ) : (
                <span>
                  <Icon name="image" size={26} />
                  No picture
                </span>
              )}
            </div>
            <div className="eva-image-actions">
              <label className="bna-btn bna-btn--ghost">
                <Icon name="upload" size={16} /> {shownImage ? "Change picture" : "Choose picture"}
                <input type="file" accept={IMAGE_TYPES.join(",")} onChange={pickImage} hidden />
              </label>
              {shownImage && (
                <button type="button" className="bna-btn bna-btn--ghost eva-remove" onClick={dropImage}>
                  <Icon name="trash" size={16} /> Remove
                </button>
              )}
              {removeImage && <small className="eva-new">The picture will be removed after saving.</small>}
            </div>
          </div>
        </Field>

        <h4 className="eva-form-title">Seats and fee</h4>
        <div className="bna-row">
          <Field label="Fee" optional error={errors.fee} hint='Write "Free" or an amount like "BDT 500".'>
            <div className="eva-fee">
              <input value={form.fee} maxLength={40} onChange={(e) => set("fee", e.target.value)} placeholder="Free" />
              <button type="button" className={isFree(form.fee) ? "is-active" : ""} onClick={() => set("fee", "Free")}>
                Free
              </button>
            </div>
          </Field>
          <Field label="Hosted by" optional error={errors.host}>
            <input value={form.host} maxLength={80} onChange={(e) => set("host", e.target.value)} placeholder="AKBH Medical Team" />
          </Field>
        </div>
        <div className="eva-row3">
          <Field label="Total seats" optional error={errors.seats} hint="Empty = no seat info.">
            <input type="number" min="1" inputMode="numeric" value={form.seats} onChange={(e) => set("seats", e.target.value)} placeholder="150" />
          </Field>
          <Field label="Seats booked" optional error={errors.booked}>
            <input type="number" min="0" inputMode="numeric" value={form.booked} onChange={(e) => set("booked", e.target.value)} placeholder="0" />
          </Field>
          <Field label="People joined" optional error={errors.attended} hint="Fill after the event.">
            <input type="number" min="0" inputMode="numeric" value={form.attended} onChange={(e) => set("attended", e.target.value)} placeholder="220" />
          </Field>
        </div>

        <h4 className="eva-form-title">What to expect</h4>
        <Field label="Points" optional error={errors.agenda} hint={`One point per line, up to ${limits.agenda_max}. Shown in the "Details" popup. (${agendaLines.length}/${limits.agenda_max})`}>
          <textarea rows={4} value={form.agenda} onChange={(e) => set("agenda", e.target.value)} placeholder={"Blood pressure and sugar check\nBMI and eye check\nOne-to-one treatment guidance"} />
        </Field>

        <label className="eva-visible">
          <span className="bna-switch">
            <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            <span aria-hidden="true" />
          </span>
          Show on the website
        </label>

        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            {isNew ? "Add event" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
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
      <div className={`bna-modal ${wide ? "ofa-modal eva-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default AdminEvents;
