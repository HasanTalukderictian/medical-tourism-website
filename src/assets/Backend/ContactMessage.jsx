import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/ContactAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > CONTACT PAGE   (/admin/contact-page)
   Rakhbe: tomar ContactMessage placeholder file er jaygay
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-", Consultation er "mca-" ar nijer "cta-" class

   Laravel API (/api/admin/contact-page ...):
   GET    /                                 page er lekha + offices + notun message koyta + limits
   PUT    /settings                         page er lekha + phone/email/address/map/social
   GET    /messages?status=&q=&page=        website er message
   GET    /messages/export?status=&q=       Excel download er jonno shob message
   PUT/DELETE /messages/{id}
   POST/PUT/DELETE /offices ...  /offices/reorder
   ===================================================== */

const BASE = "/admin/contact-page";

const contactApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  offices: {
    add: (fd) => apiRequest(`${BASE}/offices`, { method: "POST", body: fd }),
    update: (id, fd) => apiRequest(`${BASE}/offices/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/offices/${id}`, { method: "DELETE" }),
    reorder: (fd) => apiRequest(`${BASE}/offices/reorder`, { method: "POST", body: fd }),
  },
  messages: {
    list: (params) => apiRequest(`${BASE}/messages?${params}`),
    exportAll: (params) => apiRequest(`${BASE}/messages/export?${params}`),
    update: (id, fd) => apiRequest(`${BASE}/messages/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/messages/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  lists: {
    hours: { max: 5, length: 60 },
    subjects: { max: 10, length: 60 },
  },
  offices: { max: 8 },
};

const TEXT_KEYS = [
  "phone", "whatsapp", "email", "address", "map_url",
  "facebook", "instagram", "youtube", "linkedin",
  "hero_badge", "hero_title", "hero_highlight", "hero_text",
  "form_label", "form_title", "form_text", "form_note", "success_title", "success_text",
  "offices_label", "offices_title", "offices_text",
];

const LIST_KEYS = ["hours", "subjects"];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), { hours: [], subjects: [] });

/* Server er moto */
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,24}$/;
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const MAP_PREFIXES = ["https://www.google.com/maps/embed", "https://maps.google.com/maps"];

const SOCIALS = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourpage" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourpage" },
];

const STATUSES = [
  { key: "new", label: "New" },
  { key: "replied", label: "Replied" },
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
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  wa: <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  map: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  chat: <path d="M4 5h16v11H8l-4 4z" />,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  building: <><path d="M4 21V5l8-2v18M12 8h8v13M4 21h16" /><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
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
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  note: <><path d="M5 3h10l4 4v14H5z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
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

/* "subjects.1" er moto error -> list er error */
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
  return out;
};

/* Google Maps er <iframe ...> code dile shudhu src ta nei */
const mapSrc = (value) => {
  const v = str(value).trim();
  if (v.toLowerCase().indexOf("<iframe") === -1) return v;
  const m = v.match(/src\s*=\s*["']([^"']+)["']/i);
  return m ? m[1].replace(/&amp;/g, "&") : v;
};
const isMapLink = (v) => MAP_PREFIXES.some((p) => v.indexOf(p) === 0);
const isWebLink = (v) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v);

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

const statusLabel = (key) => {
  const s = STATUSES.find((x) => x.key === key);
  return s ? s.label : key;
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

/* Phone: Excel jeno + ba shurur 0 muche na fele */
const csvPhone = (v) => `"=""${str(v).replace(/"/g, "")}"""`;

const EXCEL_HEAD = ["#", "Ref", "Name", "Phone", "Email", "Subject", "Message", "Status", "Note", "Last changed by", "Sent at"];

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
        csvCell(x.subject),
        csvCell(x.message),
        csvCell(statusLabel(x.status)),
        csvCell(x.admin_note),
        csvCell(x.handled_by),
        csvCell(excelTime(x.created_at)),
      ].join(",")
    );
  });
  // \uFEFF: Excel jeno Bangla / onno bhashar lekha thik dekhay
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
const ContactMessage = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [offices, setOffices] = useState([]);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [newCount, setNewCount] = useState(0);
  const [showMessages, setShowMessages] = useState(false); // shuru te lukano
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
      const res = await contactApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setOffices(Array.isArray(data.offices) ? data.offices : []);
      setNewCount(Number(data.new_messages) || 0);
      const l = data.limits || {};
      setLimits({
        lists: { ...DEFAULT_LIMITS.lists, ...(l.lists || {}) },
        offices: { ...DEFAULT_LIMITS.offices, ...(l.offices || {}) },
      });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Contact API is not ready on the server yet (/api/admin/contact-page)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Contact Page...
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

  const missing = [];
  if (!saved.phone) missing.push("phone number");
  if (!saved.email) missing.push("email");
  if (!saved.address) missing.push("address");

  return (
    <div className="bna ofa aba mca cta">
      {missing.length > 0 && (
        <div className="bna-banner bna-banner--error cta-warn" role="alert">
          <Icon name="phone" />
          <span>Add the {missing.join(", ").replace(/, ([^,]*)$/, " and $1")} in "Page text" below. Until then, the website hides them.</span>
        </div>
      )}

      {showMessages ? (
        <MessagesCard newCount={newCount} setNewCount={setNewCount} notify={notify} onHide={() => setShowMessages(false)} />
      ) : (
        <section className="bna-card mca-req-closed">
          <header className="bna-card-head">
            <span className="bna-card-icon bna-card-icon--red">
              <Icon name="chat" size={22} />
            </span>
            <div className="bna-card-title">
              <h3>
                Contact messages {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
              </h3>
              <p>Messages from the website contact form are hidden. Click the button to see them or download them as Excel.</p>
            </div>
            <button type="button" className="bna-btn" onClick={() => setShowMessages(true)}>
              <Icon name="eye" size={16} /> Show messages
            </button>
          </header>
        </section>
      )}

      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} />

      <ListCard
        title="Offices"
        subtitle={`${offices.length} of ${limits.offices.max} used · the office cards under "${saved.offices_title || "Visit us in person"}". Turn all off to hide the part.`}
        icon="building"
        addLabel="Add office"
        emptyTitle="Add the first office"
        emptyText='Like "Dhaka Office".'
        items={offices}
        setItems={setOffices}
        max={limits.offices.max}
        api={contactApi.offices}
        nameOf={(x) => `"${x.title}"`}
        layout="cards"
        notify={notify}
        renderItem={(x) => <OfficeView item={x} />}
        renderForm={(props) => <OfficeForm {...props} />}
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

/* Office card (admin list e) */
const OfficeView = ({ item }) => {
  const empty = !item.address && !item.phone && !item.email && !item.hours;
  return (
    <div className="mca-item cta-office">
      <span className="ofa-icon">
        <Icon name="building" size={18} />
      </span>
      <div>
        <strong>
          {item.title} {item.country && <span className="cta-country">{item.country}</span>}
        </strong>
        {item.address && (
          <p>
            <Icon name="pin" size={13} /> {item.address}
          </p>
        )}
        {item.phone && (
          <p>
            <Icon name="phone" size={13} /> {item.phone}
          </p>
        )}
        {item.email && (
          <p>
            <Icon name="mail" size={13} /> {item.email}
          </p>
        )}
        {item.hours && (
          <p>
            <Icon name="clock" size={13} /> {item.hours}
          </p>
        )}
        {empty && <p className="cta-empty-note">No details yet. Click edit to add the address and phone.</p>}
      </div>
    </div>
  );
};

/* =====================================================
   WEBSITE THEKE ASHA MESSAGE
   ===================================================== */
const MessagesCard = ({ newCount, setNewCount, notify, onHide }) => {
  const [tab, setTab] = useState("all");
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
    if (query) params.set("q", query);
    return params;
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const params = filterParams();
    params.set("page", String(page));
    contactApi.messages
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
      const res = await contactApi.messages.update(item.id, fd);
      applyCounts(res.counts);
      const next = res.data;
      // Onno status er tab e thakle list theke shoray
      if (tab !== "all" && next.status !== tab) setItems((l) => l.filter((x) => x.id !== item.id));
      else setItems((l) => l.map((x) => (x.id === item.id ? next : x)));
      notify(message || "Message updated.");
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
      const res = await contactApi.messages.remove(item.id);
      applyCounts(res.counts);
      setItems((l) => l.filter((x) => x.id !== item.id));
      setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
      notify(`Message ${item.ref_code} deleted.`);
      if (items.length === 1) setReloadKey((k) => k + 1);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const countOf = (key) => (counts ? Number(counts[key]) || 0 : null);

  /* Ekhon je tab + search ache, oi message gula Excel e */
  const exportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await contactApi.messages.exportAll(filterParams().toString());
      const data = (res && res.data) || {};
      const rows = Array.isArray(data.items) ? data.items : [];
      if (!rows.length) {
        notify("There is no message to download.", "error");
      } else {
        const d = new Date();
        const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        downloadFile(buildCsv(rows), `contact-messages-${tab}-${day}.csv`);
        const total = Number(data.total) || rows.length;
        notify(total > rows.length ? `Downloaded the newest ${rows.length} of ${total} messages.` : `Downloaded ${plural(rows.length, "message", "messages")}.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const from = meta.total ? (meta.current_page - 1) * meta.per_page + 1 : 0;
  const to = Math.min(meta.total, from + items.length - 1);
  const filtered = !!query || tab !== "all";

  return (
    <section className="bna-card mca-requests">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="chat" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>
            Contact messages {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
          </h3>
          <p>Sent from the contact form on the website. Call or email back, then mark it as "Replied". "Download Excel" saves the open tab.</p>
        </div>
        <div className="mca-head-actions">
          <button type="button" className="bna-btn mca-excel-btn" onClick={exportExcel} disabled={exporting || (counts !== null && countOf(tab) === 0)} title="Download the messages in this tab as an Excel file">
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
          <div className="ofa-search cta-search">
            <Icon name="search" size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, ref, message" aria-label="Search messages" />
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
            <span className="bna-spinner" aria-hidden="true" /> Loading messages...
          </div>
        )}

        {!error && !loading && items.length === 0 && (
          <div className="mca-req-empty">
            <span>
              <Icon name="chat" size={26} />
            </span>
            <strong>{query ? "No message matches your search" : filtered ? "No message in this tab" : "No messages yet"}</strong>
            <small>{filtered ? "Try another word or tab." : "When someone sends the contact form on the website, it shows up here."}</small>
          </div>
        )}

        {items.length > 0 && (
          <div className={`mca-req-list ${loading ? "is-loading" : ""}`}>
            {items.map((x) => (
              <article key={x.id} className={`mca-req mca-req--${x.status}`}>
                <div className="mca-req-main">
                  <div className="mca-req-who">
                    <span className="cta-ref">{x.ref_code}</span>
                    <strong>{x.name}</strong>
                    <a href={`tel:${str(x.phone).replace(/[\s-]/g, "")}`} className="mca-req-phone">
                      <Icon name="phone" size={14} /> {x.phone}
                    </a>
                  </div>
                  {(x.subject || x.email) && (
                    <div className="mca-req-facts">
                      {x.subject && (
                        <span className="cta-subject">
                          <Icon name="tag" size={14} /> {x.subject}
                        </span>
                      )}
                      {x.email && (
                        <a href={`mailto:${x.email}`}>
                          <Icon name="mail" size={14} /> {x.email}
                        </a>
                      )}
                    </div>
                  )}
                  <p className="cta-message">{x.message}</p>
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

      {editing && <MessageNoteForm item={editing} onClose={() => setEditing(null)} onSave={update} busy={busyId === editing.id} />}

      {deleting && (
        <Modal title="Delete this message?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The message <strong>{deleting.ref_code}</strong> from <strong>{deleting.name}</strong> ({deleting.phone}) will be deleted. This cannot be undone. To keep it, mark it as "Closed" instead.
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

/* ---------- Message er status + note ---------- */
const MessageNoteForm = ({ item, onClose, onSave, busy }) => {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(str(item.admin_note));
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    const ok = await onSave(item, { status, admin_note: note.trim() }, "Message saved.");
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
          {item.subject && (
            <span>
              <Icon name="tag" size={14} /> {item.subject}
            </span>
          )}
        </div>
        <p className="cta-message">{item.message}</p>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note for your team" optional error={error} hint="Only admins see this. Like what you told the patient.">
          <textarea rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Called back. Sent hospital list on WhatsApp." autoFocus />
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
   PAGE ER LEKHA (contact info, map, social, hero, form, office heading)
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
    const phone = settings.phone.trim();
    if (!phone) out.phone = "Write the phone number.";
    else if (!PHONE_RE.test(phone)) out.phone = "Write a valid phone number, like +880 1XXX-XXXXXX.";
    const wa = settings.whatsapp.trim();
    if (wa && !PHONE_RE.test(wa)) out.whatsapp = "Write a valid WhatsApp number, like +880 1XXX-XXXXXX.";
    const email = settings.email.trim();
    if (!email) out.email = "Write the email address.";
    else if (!EMAIL_RE.test(email)) out.email = "Write a valid email address.";
    const map = mapSrc(settings.map_url);
    if (map && !isMapLink(map)) out.map_url = 'Paste the Google Maps "Embed a map" link or code.';
    SOCIALS.forEach((s) => {
      const v = settings[s.key].trim();
      if (v && !isWebLink(v)) out[s.key] = "Write the full link, starting with https://";
    });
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
    TEXT_KEYS.forEach((k) => fd.append(k, k === "map_url" ? mapSrc(settings[k]) : settings[k].trim()));
    LIST_KEYS.forEach((k) => fd.append(k, JSON.stringify(settings[k])));
    try {
      const res = await contactApi.saveSettings(fd);
      onSaved(res.data);
      notify("Contact page saved.");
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
        ) : o.icon ? (
          <div className="bna-icon-input">
            <Icon name={o.icon} size={16} />
            <input value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} inputMode={o.inputMode} />
          </div>
        ) : (
          <input value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
        )}
      </Field>
    );
  };

  const chips = (key, label, hint, placeholder) => {
    const l = limits.lists[key] || DEFAULT_LIMITS.lists[key];
    return (
      <Field label={label} optional hint={`${hint} Up to ${l.max}. Press Enter to add.`} error={listError(errors, key)}>
        <ChipList items={settings[key]} onChange={(v) => set(key, v)} max={l.max} maxLength={l.length} placeholder={placeholder} />
      </Field>
    );
  };

  const preview = mapSrc(settings.map_url);

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>Phone, email, address, map, social links, the top of the page, the contact form and the offices heading.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {/* ---------- CONTACT INFO ---------- */}
        <section className="aba-group">
          <h4>Contact info</h4>
          <p className="mca-group-hint">Shown in the cards at the top of the Contact page.</p>
          <div className="bna-row">
            {input("phone", "Phone number", { max: 30, placeholder: "+880 1XXX-XXXXXX", icon: "phone", inputMode: "tel", optional: false, hint: "With country code." })}
            {input("whatsapp", "WhatsApp number", { max: 30, placeholder: "+880 1XXX-XXXXXX", icon: "wa", inputMode: "tel", hint: "Empty = the WhatsApp card is hidden." })}
          </div>
          <div className="bna-row">
            {input("email", "Email", { max: 120, placeholder: "info@yourdomain.com", icon: "mail", inputMode: "email", optional: false })}
            {input("address", "Address", { max: 250, placeholder: "House, Road, Area, Dhaka", icon: "pin" })}
          </div>
          {chips("hours", "Office hours", "One line per day group.", "e.g. Saturday - Thursday: 9:00 AM - 8:00 PM")}
        </section>

        {/* ---------- MAP ---------- */}
        <section className="aba-group">
          <h4>Map</h4>
          <p className="mca-group-hint">
            On Google Maps, find your office → Share → <b>Embed a map</b> → Copy HTML, then paste it here. Empty = no map.
          </p>
          <Field label="Google Maps embed code or link" optional error={errors.map_url}>
            <textarea rows={3} value={settings.map_url} maxLength={1500} onChange={(e) => set("map_url", e.target.value)} placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>' />
          </Field>
          {preview && isMapLink(preview) && (
            <div className="cta-map">
              <iframe title="Map preview" src={preview} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          )}
        </section>

        {/* ---------- SOCIAL ---------- */}
        <section className="aba-group">
          <h4>Social links</h4>
          <p className="mca-group-hint">Empty = that icon is hidden.</p>
          <div className="bna-row">
            {SOCIALS.slice(0, 2).map((s) => (
              <div key={s.key}>{input(s.key, s.label, { max: 255, placeholder: s.placeholder, icon: "link" })}</div>
            ))}
          </div>
          <div className="bna-row">
            {SOCIALS.slice(2).map((s) => (
              <div key={s.key}>{input(s.key, s.label, { max: 255, placeholder: s.placeholder, icon: "link" })}</div>
            ))}
          </div>
        </section>

        {/* ---------- HERO ---------- */}
        <section className="aba-group">
          <h4>Top of the page</h4>
          {input("hero_badge", "Small label above the heading", { max: 40, placeholder: "Contact Us" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 100, placeholder: "We are here to help,", optional: false })}
            {input("hero_highlight", "Coloured words (after the heading)", { max: 80, placeholder: "every step of the way" })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, rows: 3, placeholder: "Questions about treatment in Thailand, a hospital, visa or travel?..." })}
        </section>

        {/* ---------- FORM ---------- */}
        <section className="aba-group">
          <h4>Contact form</h4>
          <div className="bna-row">
            {input("form_label", "Small label", { max: 40, placeholder: "Send a message" })}
            {input("form_title", "Heading", { max: 120, placeholder: "Tell us how we can help" })}
          </div>
          {input("form_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Fill in the form and our patient care team will call or message you back." })}
          {chips("subjects", "Subject choices", 'The "Subject" dropdown in the form. Empty = no dropdown.', "e.g. Medical visa")}
          {input("form_note", "Note under the button", { max: 150, placeholder: "We never share your details with anyone." })}
          <div className="bna-row">
            {input("success_title", "After sending: heading", { max: 80, placeholder: "Message sent!" })}
            {input("success_text", "After sending: text", { max: 250, placeholder: "Thank you for contacting us. Our team will get back to you soon." })}
          </div>
        </section>

        {/* ---------- OFFICES HEADING ---------- */}
        <section className="aba-group">
          <h4>"Offices" part heading</h4>
          <p className="mca-group-hint">The offices themselves are in the "Offices" card below.</p>
          <div className="bna-row">
            {input("offices_label", "Small label", { max: 40, placeholder: "Our offices" })}
            {input("offices_title", "Heading", { max: 120, placeholder: "Visit us in person" })}
          </div>
          {input("offices_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Meet our team in Bangladesh or Thailand..." })}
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

/* =====================================================
   LIST CARD (offices) - on/off, order, edit, delete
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

/* ---------- Office form ---------- */
const OFFICE_KEYS = ["title", "country", "address", "phone", "email", "hours", "map_link"];

const OfficeForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: OFFICE_KEYS.reduce((o, k) => ({ ...o, [k]: item ? str(item[k]) : "" }), { is_active: item ? item.is_active : true }),
    check: (v) => {
      const out = {};
      if (!v.title.trim()) out.title = 'Write the office name, like "Dhaka Office".';
      if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) out.phone = "Write a valid phone number, like +880 1XXX-XXXXXX.";
      if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) out.email = "Write a valid email address.";
      if (v.map_link.trim() && !isWebLink(v.map_link.trim())) out.map_link = "Write the full Google Maps link, starting with https://";
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      OFFICE_KEYS.forEach((k) => fd.append(k, v[k].trim()));
      return fd;
    },
  });

  const box = (key, label, opts) => {
    const o = opts || {};
    return (
      <Field label={label} optional={!o.required} error={f.errors[key]} hint={o.hint}>
        {o.textarea ? (
          <textarea rows={2} maxLength={o.max} value={f.form[key]} onChange={(e) => f.set(key, e.target.value)} placeholder={o.placeholder} />
        ) : (
          <input value={f.form[key]} maxLength={o.max} onChange={(e) => f.set(key, e.target.value)} placeholder={o.placeholder} autoFocus={o.autoFocus} inputMode={o.inputMode} />
        )}
      </Field>
    );
  };

  return (
    <FormShell title={f.isNew ? "Add an office" : `Edit "${item.title}"`} f={f} onClose={onClose} submitLabel="Add office">
      <div className="bna-row">
        {box("title", "Office name", { max: 60, placeholder: "Dhaka Office", required: true, autoFocus: true })}
        {box("country", "Country", { max: 40, placeholder: "Bangladesh" })}
      </div>
      {box("address", "Address", { max: 250, placeholder: "House, Road, Area, City", textarea: true })}
      <div className="bna-row">
        {box("phone", "Phone", { max: 30, placeholder: "+880 1XXX-XXXXXX", inputMode: "tel" })}
        {box("email", "Email", { max: 120, placeholder: "dhaka@yourdomain.com", inputMode: "email" })}
      </div>
      <div className="bna-row">
        {box("hours", "Office hours", { max: 60, placeholder: "Sat - Thu, 9am - 8pm" })}
        {box("map_link", '"Get directions" link', { max: 500, placeholder: "https://maps.app.goo.gl/...", hint: "Google Maps → Share → Copy link." })}
      </div>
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

export default ContactMessage;