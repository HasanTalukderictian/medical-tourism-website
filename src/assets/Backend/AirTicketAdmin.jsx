import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/AirTicketAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > AIR TICKET
   Rakhbe: src/assets/Backend/AirTicketAdmin.jsx (ager placeholder file er jaygay)
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-",
           Consultation er "mca-" ar nijer "ata-" class

   Laravel API /api/admin/air-ticket ...:
   GET    /                       page er lekha + routes + steps + limits + request er hishab
   PUT    /settings               page er lekha + city list + hero picture
   GET    /requests?status=&q=&page=   website theke asha flight request
   PUT    /requests/{id}          status / note
   DELETE /requests/{id}
   POST/PUT/DELETE /routes ...  /routes/reorder
   POST/PUT/DELETE /steps ...   /steps/reorder
   ===================================================== */

const BASE = "/admin/air-ticket";

const listApi = (path) => ({
  add: (fd) => apiRequest(`${BASE}/${path}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${path}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${path}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${path}/reorder`, { method: "POST", body: fd }),
});

const ticketApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  routes: listApi("routes"),
  steps: listApi("steps"),
  requests: {
    list: (params) => {
      const q = Object.keys(params)
        .filter((k) => params[k] !== "" && params[k] !== null && params[k] !== undefined)
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
        .join("&");
      return apiRequest(`${BASE}/requests${q ? `?${q}` : ""}`);
    },
    update: (id, fd) => apiRequest(`${BASE}/requests/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/requests/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  routes: 12,
  steps: 8,
  hero_points: { max: 5, length: 80 },
  countries: 12,
  cities: 15,
  city_length: 60,
  travelers: 20,
  image_kb: 2048,
};

/* Request er status: naam + color (CSS: ata-status--...) */
const STATUSES = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "quoted", label: "Options sent" },
  { key: "booked", label: "Booked" },
  { key: "cancelled", label: "Cancelled" },
];
const STATUS_LABEL = STATUSES.reduce((o, s) => ({ ...o, [s.key]: s.label }), {});

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/* Page er shadharon lekha (key, label) - group onujayi */
const TEXT_GROUPS = [
  {
    title: "Top of the page",
    fields: [
      { key: "hero_badge", label: "Small label above the heading", max: 60, placeholder: "Air Ticket" },
      { key: "hero_title", label: "Heading", max: 80, placeholder: "Travel for treatment,", required: true },
      { key: "hero_highlight", label: "Coloured end of the heading", max: 40, placeholder: "stress-free", hint: "Shown right after the heading in colour. Empty = no coloured part." },
      { key: "hero_text", label: "Short text", max: 400, textarea: true, placeholder: "We book comfortable and suitable flights for patients..." },
      { key: "float_title", label: "Small card on the picture: heading", max: 40, placeholder: "Fly with Support" },
      { key: "float_text", label: "Small card on the picture: text", max: 60, placeholder: "Assistance at every step" },
    ],
  },
  {
    title: '"Request your flight" form',
    fields: [{ key: "form_title", label: "Form heading", max: 60, placeholder: "Request your flight" }],
  },
  {
    title: '"Popular Routes" section',
    fields: [
      { key: "routes_label", label: "Small label", max: 40, placeholder: "Popular Routes" },
      { key: "routes_title", label: "Heading", max: 100, placeholder: "Flights to our partner hospital cities" },
      { key: "routes_text", label: "Short text", max: 200, textarea: true, placeholder: "Tap a destination to start your request..." },
    ],
  },
  {
    title: '"How It Works" section',
    fields: [
      { key: "steps_label", label: "Small label", max: 40, placeholder: "How It Works" },
      { key: "steps_title", label: "Heading", max: 100, placeholder: "Book your flight in 4 steps" },
    ],
  },
  {
    title: "Green box at the bottom",
    fields: [
      { key: "cta_title", label: "Heading", max: 100, placeholder: "Ready to plan your journey?" },
      { key: "cta_text", label: "Short text", max: 200, placeholder: "Tell us where and when you want to travel..." },
    ],
  },
];

const TEXT_KEYS = TEXT_GROUPS.reduce((all, g) => all.concat(g.fields.map((f) => f.key)), []);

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
  plane: <><path d="M21 4L3 11l7 2.5L12.5 21 21 4z" /><path d="M10 13.5L21 4" /></>,
  route: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>,
  pin: <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  wheelchair: <><circle cx="10" cy="4.5" r="1.8" /><path d="M10 8v6h5l3 5M10 11h5" /><path d="M7 12.5A5 5 0 1 0 14 19" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  swap: <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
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
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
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

const errorText = (err) => {
  const fe = flatErrors(err);
  const keys = Object.keys(fe);
  return keys.length ? fe[keys[0]] : err.message;
};

/* "city_groups.1.cities" er moto error -> list er error */
const listError = (errors, key) => {
  if (errors[key]) return errors[key];
  const k = Object.keys(errors).find((x) => x.indexOf(`${key}.`) === 0 && errors[x]);
  return k ? errors[k] : "";
};

const str = (v) => (v === null || v === undefined ? "" : String(v));
const strList = (v) => (Array.isArray(v) ? v.map(str).filter((x) => x.trim() !== "") : []);

/* [{country, cities[]}] thik kore */
const groupList = (v) =>
  Array.isArray(v)
    ? v.filter((g) => g && typeof g === "object").map((g) => ({ country: str(g.country), cities: strList(g.cities) }))
    : [];

const allCities = (groups) => groups.reduce((all, g) => all.concat(g.cities), []);

const normalizeSettings = (s) => {
  const src = s || {};
  const out = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: str(src[k]) }), {});
  out.hero_points = strList(src.hero_points);
  out.city_groups = groupList(src.city_groups);
  out.default_from = str(src.default_from);
  out.max_travelers = Number(src.max_travelers) > 0 ? Number(src.max_travelers) : 6;
  out.hero_image = src.hero_image ? String(src.hero_image) : null;
  return out;
};

const EMPTY_SETTINGS = normalizeSettings({});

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

/* "2026-12-20" -> "20 Dec 2026" */
const niceDate = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str(v));
  if (!m) return str(v);
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
};

/* Koto age request asheche */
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
  return niceDate(new Date(t).toISOString());
};

/* Phone e call korar link (+, number chara shob bad) */
const telHref = (phone) => `tel:${str(phone).replace(/[^\d+]/g, "")}`;

/* =====================================================
   PAGE
   ===================================================== */
const AirTicketAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [routes, setRoutes] = useState([]);
  const [steps, setSteps] = useState([]);
  const [counts, setCounts] = useState({ all: 0, new: 0 });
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
      const res = await ticketApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setRoutes(Array.isArray(data.routes) ? data.routes : []);
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      if (data.counts) setCounts(data.counts);
      const l = data.limits || {};
      setLimits({ ...DEFAULT_LIMITS, ...l, hero_points: { ...DEFAULT_LIMITS.hero_points, ...(l.hero_points || {}) } });
    } catch (err) {
      setLoadError(
        err.status === 404
          ? "The Air Ticket API is not on the server yet. Add the Laravel files and routes, then try again."
          : err.message
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Air Ticket page...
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

  const liveRoutes = routes.filter((r) => r.is_active).length;
  const cities = allCities(saved.city_groups);

  return (
    <div className="bna ofa aba mca ata">
      <div className="ata-top">
        <div className="ata-stats">
          <span className={counts.new > 0 ? "is-red" : ""}>
            <Icon name="inbox" size={16} /> {plural(counts.new || 0, "new request", "new requests")}
          </span>
          <span>
            <Icon name="route" size={16} /> {liveRoutes} of {routes.length} routes live
          </span>
          <span>
            <Icon name="pin" size={16} /> {plural(cities.length, "city", "cities")} in the form
          </span>
        </div>
        <a className="bna-btn bna-btn--ghost" href="/services/air-ticket" target="_blank" rel="noreferrer">
          <Icon name="external" size={16} /> View page
        </a>
      </div>

      <RequestsCard counts={counts} setCounts={setCounts} notify={notify} />

      <ListCard
        title='"Popular Routes" cards'
        subtitle={`${routes.length} of ${limits.routes} used. Clicking a card on the website puts that city in the "To" box.`}
        icon="route"
        red
        addLabel="Add route"
        emptyTitle="Add the first route"
        emptyText='Like "Delhi, India".'
        items={routes}
        setItems={setRoutes}
        max={limits.routes}
        api={ticketApi.routes}
        nameOf={(x) => `"${x.city}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => <RouteRow item={x} from={saved.default_from} cities={cities} />}
        renderForm={(props) => <RouteForm {...props} groups={saved.city_groups} />}
      />

      <ListCard
        title='"How It Works" steps'
        subtitle={`${steps.length} of ${limits.steps} used. The website numbers them in this order.`}
        icon="check"
        addLabel="Add step"
        emptyTitle="Add the first step"
        emptyText='Like "Send Your Request".'
        items={steps}
        setItems={setSteps}
        max={limits.steps}
        api={ticketApi.steps}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => <TextRow item={x} />}
        renderForm={(props) => <StepForm {...props} />}
      />

      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} />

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
   FLIGHT REQUEST (website er form theke)
   ===================================================== */
const RequestsCard = ({ counts, setCounts, notify }) => {
  const [status, setStatus] = useState("new");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [noteFor, setNoteFor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const reqNo = useRef(0);

  // Search: lekha thamar 350ms pore khoje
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
      const res = await ticketApi.requests.list({ status: status === "all" ? "" : status, q, page });
      if (mine !== reqNo.current) return; // purono request er uttor
      setItems(Array.isArray(res.data) ? res.data : []);
      if (res.meta) setMeta(res.meta);
      if (res.counts) setCounts(res.counts);
    } catch (err) {
      if (mine !== reqNo.current) return;
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [status, q, page]);

  const pickTab = (key) => {
    setStatus(key);
    setPage(1);
  };

  const save = async (item, patch, done) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      Object.keys(patch).forEach((k) => fd.append(k, patch[k]));
      const res = await ticketApi.requests.update(item.id, fd);
      if (res.counts) setCounts(res.counts);
      // onno tab e chole gele list theke shoray
      const stays = status === "all" || res.data.status === status;
      setItems((l) => (stays ? l.map((x) => (x.id === item.id ? res.data : x)) : l.filter((x) => x.id !== item.id)));
      notify(patch.status ? `Marked as "${STATUS_LABEL[patch.status]}".` : "Note saved.");
      if (done) done();
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      const res = await ticketApi.requests.remove(item.id);
      if (res && res.counts) setCounts(res.counts);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify("Request deleted.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const tabs = [{ key: "all", label: "All" }].concat(STATUSES);

  return (
    <section className="bna-card ata-requests">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="inbox" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Flight requests</h3>
          <p>From the "Request your flight" form on the website. Call the person, then change the status.</p>
        </div>
        <button type="button" className="bna-btn bna-btn--ghost" onClick={load} disabled={loading}>
          <Icon name="refresh" size={16} /> Refresh
        </button>
      </header>

      <div className="bna-card-body">
        <div className="ata-filters">
          <div className="ata-tabs" role="tablist" aria-label="Filter by status">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={status === t.key}
                className={`ata-tab ata-tab--${t.key} ${status === t.key ? "is-active" : ""}`}
                onClick={() => pickTab(t.key)}
              >
                {t.label}
                <b>{counts[t.key] || 0}</b>
              </button>
            ))}
          </div>
          <label className="ata-search">
            <Icon name="search" size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or city" aria-label="Search requests" />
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
            <span className="bna-spinner" aria-hidden="true" /> Loading requests...
          </div>
        )}

        {!error && !loading && items.length === 0 && (
          <div className="ata-empty">
            <Icon name="inbox" size={30} />
            <strong>{q ? "Nothing matches your search" : status === "new" ? "No new requests" : "No requests here"}</strong>
            <small>{q ? "Try another name, phone or city." : "New requests from the website will show up here."}</small>
          </div>
        )}

        {items.length > 0 && (
          <div className={`ata-req-list ${loading ? "is-loading" : ""}`}>
            {items.map((r) => (
              <RequestRow
                key={r.id}
                item={r}
                busy={busyId === r.id}
                onStatus={(value) => save(r, { status: value })}
                onNote={() => setNoteFor(r)}
                onDelete={() => setDeleting(r)}
              />
            ))}
          </div>
        )}

        {meta.last_page > 1 && (
          <div className="ata-pager">
            <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p - 1)} disabled={loading || meta.current_page <= 1}>
              <Icon name="left" size={16} /> Newer
            </button>
            <span>
              Page {meta.current_page} of {meta.last_page} · {plural(meta.total, "request", "requests")}
            </span>
            <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p + 1)} disabled={loading || meta.current_page >= meta.last_page}>
              Older <Icon name="right" size={16} />
            </button>
          </div>
        )}
      </div>

      {noteFor && (
        <NoteModal
          item={noteFor}
          busy={busyId === noteFor.id}
          onClose={() => setNoteFor(null)}
          onSave={(text) => save(noteFor, { admin_note: text }, () => setNoteFor(null))}
        />
      )}

      {deleting && (
        <Modal title="Delete this request?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The request from <strong>{deleting.name}</strong> ({deleting.from_city} to {deleting.to_city}) will be removed. This cannot be undone.
              To keep it, mark it "Cancelled" instead.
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

const RequestRow = ({ item, busy, onStatus, onNote, onDelete }) => {
  const round = item.trip === "round";
  return (
    <article className={`ata-req ata-req--${item.status}`}>
      <div className="ata-req-who">
        <strong>{item.name}</strong>
        <a href={telHref(item.phone)} className="ata-req-phone">
          <Icon name="phone" size={14} /> {item.phone}
        </a>
        <small title={item.created_at}>{timeAgo(item.created_at)}</small>
      </div>

      <div className="ata-req-trip">
        <div className="ata-req-route">
          <span>{item.from_city}</span>
          <Icon name={round ? "swap" : "arrow"} size={16} />
          <span>{item.to_city}</span>
          <em className="ata-pill">{round ? "Round trip" : "One way"}</em>
        </div>
        <div className="ata-req-meta">
          <span>
            <Icon name="calendar" size={14} /> {niceDate(item.depart_date)}
            {round && item.return_date ? ` → ${niceDate(item.return_date)}` : ""}
          </span>
          <span>
            <Icon name="users" size={14} /> {plural(item.travelers, "person", "people")}
          </span>
          {item.assist && (
            <span className="ata-pill ata-pill--red">
              <Icon name="wheelchair" size={14} /> Needs assistance
            </span>
          )}
        </div>
        {item.admin_note && (
          <p className="ata-req-note">
            <Icon name="note" size={14} /> {item.admin_note}
          </p>
        )}
      </div>

      <div className="ata-req-tools">
        <label className="ata-status-pick">
          <span className="ata-sr">Status</span>
          <select className={`ata-status ata-status--${item.status}`} value={item.status} disabled={busy} onChange={(e) => onStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div className="bna-tools">
          <button type="button" onClick={onNote} disabled={busy} aria-label={item.admin_note ? "Edit note" : "Add note"} title={item.admin_note ? "Edit note" : "Add note"}>
            <Icon name="note" size={16} />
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

const NoteModal = ({ item, busy, onClose, onSave }) => {
  const [text, setText] = useState(str(item.admin_note));
  return (
    <Modal title={`Note for ${item.name}`} onClose={busy ? () => {} : onClose}>
      <form
        className="ofa-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(text.trim());
        }}
      >
        <Field label="Note for your team" optional hint="Only admins see this. Like the fare you offered or when to call back.">
          <textarea rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Sent 3 options, call back on Sunday" autoFocus />
          <small className="bna-count">{text.length}/1000</small>
        </Field>
        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={busy}>
            {busy ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save note
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ---------- List er line gula ---------- */
const RouteRow = ({ item, from, cities }) => {
  const inForm = cities.some((c) => c.toLowerCase() === str(item.city).toLowerCase());
  return (
    <div className="ata-row">
      <span className="ata-icon ata-icon--red">
        <Icon name="plane" size={20} />
      </span>
      <div className="ata-row-text">
        <small>{from || "Dhaka"} to</small>
        <strong>{item.city}</strong>
        {item.country && <small>{item.country}</small>}
        {!inForm && (
          <div className="ata-row-meta">
            <span className="ata-pill ata-pill--red">Not in the form's city list</span>
          </div>
        )}
      </div>
    </div>
  );
};

const TextRow = ({ item }) => (
  <div className="ata-row">
    <div className="ata-row-text">
      <strong>{item.title}</strong>
      {item.text && <small>{item.text}</small>}
    </div>
  </div>
);

/* =====================================================
   FORMS
   ===================================================== */
const RouteForm = ({ item, api, onClose, onSaved, groups }) => {
  const src = item || {};
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: { city: str(src.city), country: str(src.country), is_active: item ? !!item.is_active : true },
    check: (form) => (form.city.trim() ? {} : { city: "Write the city name." }),
    toForm: (form) => {
      const fd = new FormData();
      fd.append("city", form.city.trim());
      fd.append("country", form.country.trim());
      return fd;
    },
  });
  const e = f.errors;
  const cities = allCities(groups);
  const known = cities.some((c) => c.toLowerCase() === f.form.city.trim().toLowerCase());

  // List er city likhle desh nije boshe
  const setCity = (value) => {
    f.set("city", value);
    const g = groups.find((x) => x.cities.some((c) => c.toLowerCase() === value.trim().toLowerCase()));
    if (g && !f.form.country.trim()) f.set("country", g.country);
  };

  return (
    <FormShell title={f.isNew ? "Add a route" : `Edit "${src.city}"`} f={f} onClose={onClose} submitLabel="Add route">
      <div className="bna-row">
        <Field
          label="City"
          error={e.city}
          hint={f.form.city.trim() && !known ? 'This city is not in the form\'s city list. Add it under "Page text > Cities in the form" so it can be picked.' : "Pick from the form's city list or type a new one."}
        >
          <input value={f.form.city} maxLength={60} list="ata-city-list" onChange={(ev) => setCity(ev.target.value)} placeholder="Delhi" autoFocus />
          <datalist id="ata-city-list">
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field label="Country" optional error={e.country}>
          <input value={f.form.country} maxLength={60} onChange={(ev) => f.set("country", ev.target.value)} placeholder="India" />
        </Field>
      </div>
    </FormShell>
  );
};

const StepForm = ({ item, api, onClose, onSaved }) => {
  const src = item || {};
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: { title: str(src.title), text: str(src.text), is_active: item ? !!item.is_active : true },
    check: (form) => (form.title.trim() ? {} : { title: "Write the step heading." }),
    toForm: (form) => {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("text", form.text.trim());
      return fd;
    },
  });
  const e = f.errors;

  return (
    <FormShell title={f.isNew ? "Add a step" : `Edit "${src.title}"`} f={f} onClose={onClose} submitLabel="Add step">
      <Field label="Heading" error={e.title}>
        <input value={f.form.title} maxLength={60} onChange={(ev) => f.set("title", ev.target.value)} placeholder="Send Your Request" autoFocus />
      </Field>
      <Field label="Short text" optional error={e.text}>
        <textarea rows={3} maxLength={200} value={f.form.text} onChange={(ev) => f.set("text", ev.target.value)} placeholder="Share your route, dates, and number of travelers." />
        <small className="bna-count">{f.form.text.length}/200</small>
      </Field>
    </FormShell>
  );
};

/* ---------- From / To dropdown er desh + city ---------- */
const CityGroupsEditor = ({ groups, onChange, limits, errors }) => {
  const edit = (i, patch) => onChange(groups.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  const move = (i, dir) => {
    const to = i + dir;
    if (to < 0 || to >= groups.length) return;
    onChange(moveItem(groups, i, to));
  };
  const remove = (i) => onChange(groups.filter((_, j) => j !== i));
  const add = () => onChange(groups.concat({ country: "", cities: [] }));

  return (
    <div className="ata-groups">
      {groups.map((g, i) => {
        const err = errors[`city_groups.${i}.country`] || listError(errors, `city_groups.${i}.cities`);
        return (
          <div key={i} className={`ata-group ${err ? "has-error" : ""}`}>
            <div className="ata-group-head">
              <span className="ata-group-no">{i + 1}</span>
              <input
                className="ata-group-country"
                value={g.country}
                maxLength={limits.city_length}
                onChange={(e) => edit(i, { country: e.target.value })}
                placeholder="Country, e.g. India"
                aria-label={`Country ${i + 1}`}
              />
              <div className="bna-tools">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up">
                  <Icon name="up" size={15} />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === groups.length - 1} aria-label="Move down" title="Move down">
                  <Icon name="down" size={15} />
                </button>
                <button type="button" className="is-danger" onClick={() => remove(i)} aria-label="Remove country" title="Remove country">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
            <ChipList
              items={g.cities}
              onChange={(v) => edit(i, { cities: v })}
              max={limits.cities}
              maxLength={limits.city_length}
              placeholder="Add a city"
              icon="pin"
            />
            {err && <em className="ata-group-error">{err}</em>}
          </div>
        );
      })}
      {groups.length < limits.countries ? (
        <button type="button" className="bna-btn bna-btn--ghost ata-group-add" onClick={add}>
          <Icon name="plus" size={16} /> Add country
        </button>
      ) : (
        <small className="bna-field-hint">You have added the most countries ({limits.countries}).</small>
      )}
    </div>
  );
};

/* =====================================================
   PAGE ER LEKHA + HERO PICTURE + FORM ER CITY
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, onSaved, limits, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(null); // { file, url } notun picture
  const [removeImage, setRemoveImage] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(saved) || !!image || removeImage,
    [settings, saved, image, removeImage]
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

  // Preview er URL muche fela
  useEffect(() => {
    if (!image) return undefined;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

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
    setImage(null);
    setRemoveImage(false);
    setErrors({});
  };

  const pickImage = (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    if (IMAGE_TYPES.indexOf(file.type) < 0) {
      setErrors((er) => ({ ...er, hero_image: "Please choose a JPG, PNG or WebP picture." }));
      return;
    }
    if (file.size > limits.image_kb * 1024) {
      setErrors((er) => ({ ...er, hero_image: `The picture is too big. Max ${Math.round(limits.image_kb / 1024)}MB.` }));
      return;
    }
    setImage({ file, url: URL.createObjectURL(file) });
    setRemoveImage(false);
    clearError("hero_image");
  };

  const dropImage = () => {
    if (image) setImage(null);
    else setRemoveImage(true);
    clearError("hero_image");
  };

  const cities = allCities(settings.city_groups);

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    const groups = settings.city_groups;
    if (groups.length === 0) out.city_groups = "Add at least one country with a city.";
    groups.forEach((g, i) => {
      if (!g.country.trim()) out[`city_groups.${i}.country`] = "Write the country name.";
      else if (g.cities.length === 0) out[`city_groups.${i}.cities`] = "Add at least one city.";
    });
    if (settings.default_from && !cities.some((c) => c.toLowerCase() === settings.default_from.toLowerCase())) {
      out.default_from = "Pick a city that is in the city list.";
    }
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
    fd.append("hero_points", JSON.stringify(settings.hero_points));
    fd.append("city_groups", JSON.stringify(settings.city_groups.map((g) => ({ country: g.country.trim(), cities: g.cities }))));
    fd.append("default_from", settings.default_from);
    fd.append("max_travelers", String(settings.max_travelers));
    if (image) fd.append("hero_image", image.file);
    else if (removeImage) fd.append("remove_hero_image", "1");
    try {
      const res = await ticketApi.saveSettings(fd);
      onSaved(res.data);
      setImage(null);
      setRemoveImage(false);
      notify("Air Ticket page saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(errorText(er), "error");
    }
    setSaving(false);
  };

  const field = (fl) => (
    <Field key={fl.key} label={fl.label} optional={!fl.required} hint={fl.hint} error={errors[fl.key]}>
      {fl.textarea ? (
        <textarea rows={3} value={settings[fl.key]} maxLength={fl.max} onChange={(ev) => set(fl.key, ev.target.value)} placeholder={fl.placeholder} />
      ) : (
        <input value={settings[fl.key]} maxLength={fl.max} onChange={(ev) => set(fl.key, ev.target.value)} placeholder={fl.placeholder} />
      )}
    </Field>
  );

  /* 2 ta kore pashapashi (textarea ekai line) */
  const fields = (list) => {
    const out = [];
    let pair = [];
    list.forEach((fl) => {
      if (fl.textarea) {
        if (pair.length) out.push(pair);
        out.push([fl]);
        pair = [];
      } else {
        pair.push(fl);
        if (pair.length === 2) {
          out.push(pair);
          pair = [];
        }
      }
    });
    if (pair.length) out.push(pair);
    return out.map((row) =>
      row.length === 2 ? (
        <div key={row[0].key} className="bna-row">
          {row.map(field)}
        </div>
      ) : (
        field(row[0])
      )
    );
  };

  const shownImage = image ? image.url : removeImage ? null : settings.hero_image;
  const travelerOptions = [];
  for (let n = 1; n <= limits.travelers; n += 1) travelerOptions.push(n);

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>Headings, short texts, the top picture and the cities people can pick in the form.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {TEXT_GROUPS.map((g, gi) => (
          <section key={g.title} className="aba-group">
            <h4>{g.title}</h4>
            {g.fields.length === 1 ? field(g.fields[0]) : fields(g.fields)}

            {gi === 0 && (
              <>
                <Field label="Tick points under the text" optional hint={`Short lines with a green tick. Up to ${limits.hero_points.max}. Press Enter to add.`} error={listError(errors, "hero_points")}>
                  <div className="ata-lines">
                    <ChipList
                      items={settings.hero_points}
                      onChange={(v) => set("hero_points", v)}
                      max={limits.hero_points.max}
                      maxLength={limits.hero_points.length}
                      placeholder="e.g. Wheelchair & special assistance"
                      icon="check"
                    />
                  </div>
                </Field>
                <Field label="Picture on the right" optional error={errors.hero_image} hint={`JPG, PNG or WebP, up to ${Math.round(limits.image_kb / 1024)}MB. A tall or square picture works best.`}>
                  <div className="ata-image">
                    <div className={`ata-image-box ${shownImage ? "" : "is-empty"}`}>
                      {shownImage ? (
                        <img src={shownImage} alt="Top of the Air Ticket page" />
                      ) : (
                        <span>
                          <Icon name="image" size={28} />
                          Website's own picture
                        </span>
                      )}
                    </div>
                    <div className="ata-image-actions">
                      <label className="bna-btn bna-btn--ghost">
                        <Icon name="upload" size={16} /> {shownImage ? "Change picture" : "Choose picture"}
                        <input type="file" accept={IMAGE_TYPES.join(",")} onChange={pickImage} hidden />
                      </label>
                      {shownImage && (
                        <button type="button" className="bna-btn bna-btn--ghost ata-remove" onClick={dropImage}>
                          <Icon name="trash" size={16} /> Remove
                        </button>
                      )}
                      {image && <small className="ata-new">New picture — click "Save page" to keep it.</small>}
                      {removeImage && <small className="ata-new">The website's own picture will be used after saving.</small>}
                    </div>
                  </div>
                </Field>
              </>
            )}

            {gi === 1 && (
              <>
                <div className="bna-row">
                  <Field label='"From" box starts with' optional error={errors.default_from} hint="Empty = people choose it themselves.">
                    <select value={settings.default_from} onChange={(ev) => set("default_from", ev.target.value)}>
                      <option value="">No city chosen</option>
                      {settings.city_groups.map((cg, ci) =>
                        cg.cities.length ? (
                          <optgroup key={`${cg.country}-${ci}`} label={cg.country || "No country name"}>
                            {cg.cities.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </optgroup>
                        ) : null
                      )}
                    </select>
                  </Field>
                  <Field label='Most people in "Travelers"' error={errors.max_travelers} hint="For bigger groups people can contact you.">
                    <select value={settings.max_travelers} onChange={(ev) => set("max_travelers", Number(ev.target.value))}>
                      {travelerOptions.map((n) => (
                        <option key={n} value={n}>
                          {plural(n, "person", "people")}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field
                  label="Cities in the form"
                  error={typeof errors.city_groups === "string" ? errors.city_groups : ""}
                  hint={`The "From" and "To" lists, grouped by country. Up to ${limits.countries} countries and ${limits.cities} cities each. Press Enter after each city.`}
                >
                  <CityGroupsEditor groups={settings.city_groups} onChange={(v) => set("city_groups", v)} limits={limits} errors={errors} />
                </Field>
              </>
            )}
          </section>
        ))}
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

/* =====================================================
   NICHER GULA Career / Contact admin er motoi (shared parts)
   ===================================================== */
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

/* LIST CARD - on/off, order, edit, delete */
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
    setErrors((er) => {
      const next = { ...er, [key]: undefined, form: undefined };
      Object.keys(next).forEach((k) => {
        if (k.indexOf(`${key}.`) === 0) next[k] = undefined;
      });
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return undefined;
    const local = check(form);
    if (Object.keys(local).length) {
      setErrors(local);
      return undefined;
    }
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

export default AirTicketAdmin;