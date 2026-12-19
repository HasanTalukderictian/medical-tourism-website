import { useCallback, useEffect, useRef, useState } from "react";
import "../Backend/Css/AdminPatientQuery.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > PATIENT QUERY (Contact page er message, "pq-" class)
   Rakhbe: src/assets/Backend/AdminPatientQuery.jsx

   Apnar backend er API:
   GET    /api/admin/contact-page/messages?page=&status=&q=
   PUT    /api/admin/contact-page/messages/{id}          status / admin_note
   DELETE /api/admin/contact-page/messages/{id}
   GET    /api/admin/contact-page/messages/export        (na thakle shob page ghure CSV banay)
   Route alada hole shudhu niche BASE change korun.
   ===================================================== */

const BASE = "/admin/contact-page/messages";

const query = (params) => {
  const q = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== null && params[k] !== undefined)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join("&");
  return q ? `?${q}` : "";
};

const messageApi = {
  list: (params) => apiRequest(`${BASE}${query(params)}`),
  exportAll: (params) => apiRequest(`${BASE}/export${query(params)}`),
  update: (id, fd) => apiRequest(`${BASE}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${id}`, { method: "DELETE" }),
};

const STATUSES = [
  { key: "new", label: "New", hint: "Not answered yet" },
  { key: "replied", label: "Replied", hint: "We answered the patient" },
  { key: "closed", label: "Closed", hint: "Nothing more to do" },
];
const statusLabel = (s) => {
  const f = STATUSES.find((x) => x.key === s);
  return f ? f.label : String(s || "-");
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
  chat: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  reply: <><path d="M9 7L4 12l5 5" /><path d="M4 12h10a6 6 0 0 1 6 6v1" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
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
  if (err && err.status === 403) return "You do not have permission for Patient Queries.";
  if (err && err.status === 404) return "Not found. The message may be deleted, or this API route does not exist yet.";
  if (err && err.status === 405) return "This API route does not exist yet on the backend (405).";
  return (err && err.message) || "Something went wrong.";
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

/* WhatsApp link: +880..., 880..., 017... shob chole */
const waLink = (phone) => {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("0")) d = `88${d}`;
  return `https://wa.me/${d}`;
};

/* Email reply: subject e ref code, body te shuru line */
const mailLink = (m) => {
  if (!m.email) return "";
  const subject = `Re: ${m.subject || "Your message"} (${m.ref_code})`;
  const body = `Dear ${m.name || "Sir/Madam"},\n\nThank you for contacting us.\n\n`;
  return `mailto:${m.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

/* CSV: Excel e formula hoye na jay ("=", "+" diye shuru hole ' age) */
const csvCell = (v) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

const downloadCsv = (items) => {
  const head = ["Ref", "Date", "Status", "Name", "Phone", "Email", "Subject", "Message", "Admin note", "Handled by"];
  const rows = items.map((m) => [
    m.ref_code,
    fmtDate(m.created_at),
    statusLabel(m.status),
    m.name,
    m.phone,
    m.email,
    m.subject,
    m.message,
    m.admin_note,
    m.handled_by,
  ]);
  const csv = [head].concat(rows).map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `patient-queries-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* =====================================================
   PAGE
   ===================================================== */
const AdminPatientQuery = () => {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [status, setStatus] = useState("");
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
      const res = await messageApi.list({ status, q, page });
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
  }, [status, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const pickStatus = (s) => {
    setStatus(s);
    setPage(1);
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
    notify("Message deleted.");
    load();
  };

  /* Export route thakle oita, na thakle list er shob page (max 100) ghure */
  const collectAll = async () => {
    const filters = { status, q };
    try {
      const res = await messageApi.exportAll(filters);
      const data = (res && res.data) || {};
      if (Array.isArray(data.items)) return { list: data.items, limited: Boolean(data.limited) };
    } catch (err) {
      if (!err || (err.status !== 404 && err.status !== 405)) throw err;
    }
    let all = [];
    let p = 1;
    let last = 1;
    do {
      const res = await messageApi.list({ ...filters, page: p });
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
        notify("No messages to export.", "error");
      } else {
        downloadCsv(list);
        notify(limited ? `Exported the latest ${list.length} messages.` : `Exported ${list.length} messages.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const filtersOn = Boolean(status || q);
  const clearFilters = () => {
    setStatus("");
    setSearch("");
    setQ("");
    setPage(1);
  };

  const tabs = [{ key: "", label: "All", count: counts.all }].concat(
    STATUSES.map((s) => ({ key: s.key, label: s.label, count: counts[s.key] }))
  );

  const cards = [
    { key: "new", label: "Waiting for reply", icon: "inbox", count: counts.new },
    { key: "replied", label: "Replied", icon: "reply", count: counts.replied },
    { key: "closed", label: "Closed", icon: "lock", count: counts.closed },
    { key: "", label: "All messages", icon: "chat", count: counts.all },
  ];

  return (
    <div className="pq">
      {/* ---------- Header ---------- */}
      <section className="pq-head">
        <div>
          <span className="pq-kicker">
            <Icon name="chat" size={15} /> Contact page
          </span>
          <h2>Patient Queries</h2>
          <p>Messages sent from the website contact form. Reply by email, phone or WhatsApp and keep track of each one.</p>
        </div>
        <div className="pq-head-actions">
          <button type="button" className="pq-btn pq-btn--ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={17} /> Refresh
          </button>
          <button type="button" className="pq-btn" onClick={exportCsv} disabled={exporting}>
            {exporting ? <span className="pq-spinner" aria-hidden="true" /> : <Icon name="download" size={17} />}
            Export CSV
          </button>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="pq-stats">
        {cards.map((c) => (
          <button
            key={c.key || "all"}
            type="button"
            className={`pq-stat pq-stat--${c.key || "all"} ${status === c.key ? "is-on" : ""}`}
            onClick={() => pickStatus(c.key)}
          >
            <span><Icon name={c.icon} size={20} /></span>
            <div>
              <strong>{c.count || 0}</strong>
              <small>{c.label}</small>
            </div>
          </button>
        ))}
      </section>

      {/* ---------- Tabs ---------- */}
      <div className="pq-tabs" role="tablist" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t.key || "all"} type="button" role="tab" aria-selected={status === t.key} className={status === t.key ? "is-on" : ""} onClick={() => pickStatus(t.key)}>
            {t.label}
            <b>{t.count || 0}</b>
          </button>
        ))}
      </div>

      {/* ---------- Toolbar ---------- */}
      <div className="pq-toolbar">
        <label className="pq-search">
          <Icon name="search" />
          <input type="search" placeholder="Search name, phone, email, subject or ref code" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search messages" />
        </label>
        {filtersOn && (
          <button type="button" className="pq-clear" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {loadError && (
        <div className="pq-banner pq-banner--error" role="alert">
          <Icon name="alert" />
          <span>{loadError}</span>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      {/* ---------- List ---------- */}
      <section className="pq-list" aria-busy={loading}>
        {loading && !items.length ? (
          [0, 1, 2, 3].map((i) => <div key={i} className="pq-row pq-row--skel" aria-hidden="true" />)
        ) : !items.length ? (
          <div className="pq-empty">
            <Icon name="inbox" size={34} />
            <strong>{filtersOn ? "No message matches your filter" : "No messages yet"}</strong>
            <p>{filtersOn ? "Try another search or clear the filters." : "Messages from the website contact form will appear here."}</p>
            {filtersOn && (
              <button type="button" className="pq-btn pq-btn--ghost" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        ) : (
          items.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`pq-row ${m.status === "new" ? "is-new" : ""}`}
              onClick={() => setOpenId(m.id)}
              aria-label={`Open message ${m.ref_code} from ${m.name}`}
            >
              <span className="pq-avatar" aria-hidden="true">
                {String(m.name || "?").trim().charAt(0).toUpperCase()}
              </span>
              <div className="pq-row-main">
                <div className="pq-row-top">
                  <strong className="pq-name">{m.name}</strong>
                  {m.subject && <span className="pq-subject">{m.subject}</span>}
                  <span className="pq-time" title={fmtDate(m.created_at)}>{timeAgo(m.created_at)}</span>
                </div>
                <p className="pq-preview">{m.message}</p>
                <div className="pq-row-meta">
                  <code>{m.ref_code}</code>
                  {m.phone && <span><Icon name="phone" size={14} /> {m.phone}</span>}
                  {m.email && <span className="pq-email"><Icon name="mail" size={14} /> {m.email}</span>}
                </div>
              </div>
              <div className="pq-row-side">
                <span className={`pq-status pq-status--${m.status}`}>{statusLabel(m.status)}</span>
                {m.admin_note && (
                  <span className="pq-has-note" title="Has an admin note"><Icon name="note" size={14} /></span>
                )}
                <Icon name="right" size={18} />
              </div>
            </button>
          ))
        )}
      </section>

      {/* ---------- Pages ---------- */}
      {meta.last_page > 1 && (
        <nav className="pq-pages" aria-label="Pages">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1 || loading}>
            <Icon name="left" size={16} /> Previous
          </button>
          <span>
            Page {meta.current_page} of {meta.last_page} · {meta.total} messages
          </span>
          <button type="button" onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))} disabled={page >= meta.last_page || loading}>
            Next <Icon name="right" size={16} />
          </button>
        </nav>
      )}

      {current && (
        <MessageModal
          key={current.id}
          item={current}
          onClose={() => setOpenId(null)}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
          notify={notify}
        />
      )}

      {toast && (
        <div key={toast.id} className={`pq-toast pq-toast--${toast.type}`} role="status">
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
const MessageModal = ({ item, onClose, onUpdated, onDeleted, notify }) => {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(item.admin_note || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty = status !== item.status || note.trim() !== (item.admin_note || "");
  const wa = waLink(item.phone);
  const mail = mailLink(item);

  const save = async (nextStatus) => {
    const st = nextStatus || status;
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("status", st);
      fd.append("admin_note", note.trim());
      const res = await messageApi.update(item.id, fd);
      const data = (res && res.data) || {};
      setStatus(st);
      onUpdated(data.item || { ...item, status: st, admin_note: note.trim() || null }, data.counts);
      notify(`${item.ref_code} saved as ${statusLabel(st)}.`);
    } catch (err) {
      const errs = err && err.data && err.data.errors;
      setError(errs ? Object.values(errs)[0][0] : errorText(err));
    }
    setSaving(false);
  };

  const remove = async () => {
    setDeleting(true);
    try {
      const res = await messageApi.remove(item.id);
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
    <Modal title={`Message ${item.ref_code}`} onClose={onClose}>
      <div className="pq-detail">
        {/* Sender */}
        <div className="pq-detail-top">
          <span className="pq-avatar pq-avatar--lg" aria-hidden="true">
            {String(item.name || "?").trim().charAt(0).toUpperCase()}
          </span>
          <div className="pq-detail-who">
            <div className="pq-detail-tags">
              <span className={`pq-status pq-status--${item.status}`}>{statusLabel(item.status)}</span>
              {item.subject && <span className="pq-subject">{item.subject}</span>}
            </div>
            <h4>{item.name}</h4>
            <p className="pq-sub">
              <Icon name="clock" size={14} /> Sent {fmtDate(item.created_at)}
            </p>
          </div>
        </div>

        {/* Message */}
        <section className="pq-block">
          <h5>Message</h5>
          <p className="pq-quote">{item.message || "-"}</p>
        </section>

        {/* Reply */}
        <section className="pq-block">
          <h5>Reply</h5>
          <div className="pq-reply">
            {mail && (
              <a className="pq-reply-btn" href={mail}>
                <Icon name="mail" size={20} />
                <span><strong>Email</strong><small>{item.email}</small></span>
              </a>
            )}
            {wa && (
              <a className="pq-reply-btn pq-reply-btn--wa" href={wa} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={20} />
                <span><strong>WhatsApp</strong><small>{item.phone}</small></span>
              </a>
            )}
            {item.phone && (
              <a className="pq-reply-btn" href={`tel:${item.phone}`}>
                <Icon name="phone" size={20} />
                <span><strong>Call</strong><small>{item.phone}</small></span>
              </a>
            )}
          </div>
          <div className="pq-copy-row">
            {item.phone && (
              <button type="button" onClick={() => copy(item.phone, "Phone")}>
                <Icon name="copy" size={14} /> Copy phone
              </button>
            )}
            {item.email && (
              <button type="button" onClick={() => copy(item.email, "Email")}>
                <Icon name="copy" size={14} /> Copy email
              </button>
            )}
            {item.status === "new" && (
              <button type="button" className="pq-mark" onClick={() => save("replied")} disabled={saving}>
                <Icon name="check" size={14} /> Mark as replied
              </button>
            )}
          </div>
        </section>

        {/* Admin */}
        <section className="pq-block pq-admin">
          <h5>Update</h5>
          <div className="pq-status-pick" role="radiogroup" aria-label="Status">
            {STATUSES.map((s) => (
              <label key={s.key} className={`pq-pick pq-pick--${s.key} ${status === s.key ? "is-on" : ""}`}>
                <input type="radio" name="pq-status" value={s.key} checked={status === s.key} onChange={() => setStatus(s.key)} />
                <strong>{s.label}</strong>
                <small>{s.hint}</small>
              </label>
            ))}
          </div>
          <label className="pq-note">
            <span>Admin note <em>(only staff can see this)</em></span>
            <textarea rows="3" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Called the patient, sent hospital list by email" />
          </label>
          {item.handled_by && (
            <p className="pq-sub">Last updated by {item.handled_by} · {fmtDate(item.updated_at)}</p>
          )}
          {error && (
            <div className="pq-banner pq-banner--error" role="alert">
              <Icon name="alert" /> <span>{error}</span>
            </div>
          )}
        </section>

        <div className="pq-modal-foot">
          {confirmDelete ? (
            <div className="pq-confirm">
              <span>Delete this message? This cannot be undone.</span>
              <button type="button" className="pq-btn pq-btn--ghost pq-btn--sm" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" className="pq-btn pq-btn--red pq-btn--sm" onClick={remove} disabled={deleting}>
                {deleting ? <span className="pq-spinner" aria-hidden="true" /> : <Icon name="trash" size={16} />} Delete
              </button>
            </div>
          ) : (
            <>
              <button type="button" className="pq-link-danger" onClick={() => setConfirmDelete(true)}>
                <Icon name="trash" size={16} /> Delete
              </button>
              <div className="pq-foot-right">
                <button type="button" className="pq-btn pq-btn--ghost" onClick={onClose}>
                  Close
                </button>
                <button type="button" className="pq-btn" onClick={() => save()} disabled={!dirty || saving}>
                  {saving ? <span className="pq-spinner" aria-hidden="true" /> : <Icon name="check" size={17} />}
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
    <div className="pq-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pq-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="pq-modal-head">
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

export default AdminPatientQuery;
