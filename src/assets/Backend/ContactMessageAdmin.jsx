import { useEffect, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/ContactMessageAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > CONTACT MESSAGES ("cma-" class + Banner er "bna-")
   Rakhbe: src/assets/Backend/ContactMessageAdmin.jsx

   Website er Contact page er form theke asha message.
   Laravel API (age theke banano):
   GET    /api/admin/contact-page/messages?status=&q=&page=
   GET    /api/admin/contact-page/messages/export?status=&q=
   PUT    /api/admin/contact-page/messages/{id}   status / admin_note
   DELETE /api/admin/contact-page/messages/{id}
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

/* Server status na pathale ei gula. Server er "counts" e je status ashe, sheta-i use hoy. */
const FALLBACK_STATUSES = ["new", "read", "replied", "closed"];

/* Status er sundor naam (na thakle prothom okkhor boro kore dekhay) */
const STATUS_LABELS = {
  new: "New",
  read: "Read",
  seen: "Seen",
  replied: "Replied",
  contacted: "Contacted",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
  spam: "Spam",
};

const statusLabel = (s) => {
  if (STATUS_LABELS[s]) return STATUS_LABELS[s];
  const t = String(s || "").replace(/[_-]+/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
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
const str = (v) => (v === null || v === undefined ? "" : String(v));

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
  if (err && err.status === 403) return "You do not have permission for Contact messages (contact_page).";
  return (err && err.message) || "Something went wrong.";
};

/* API er list: { data: { items: [...] } }, { data: [...] } ba { data: { data: [...] } } shob chole */
const LIST_KEYS = ["items", "messages", "data", "rows"];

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

/* Page er hishab: meta / pagination / paginator - jekhanei thakuk */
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

/* Status er count: res.counts ba res.data.counts */
const countsOf = (res) => {
  if (!res) return null;
  if (res.counts && typeof res.counts === "object") return res.counts;
  if (res.data && !Array.isArray(res.data) && res.data.counts && typeof res.data.counts === "object") return res.data.counts;
  return null;
};

/* Save er por ekta message: res.data, res.data.item ba res.data.message */
const itemOf = (res) => {
  const d = res && res.data;
  if (!d || Array.isArray(d) || typeof d !== "object") return null;
  if (d.id !== undefined) return d;
  if (d.item && typeof d.item === "object") return d.item;
  if (d.message && typeof d.message === "object") return d.message;
  return null;
};

/* Field er naam alada holeo (name / full_name, subject / service) dhore */
const normalize = (m) => {
  const x = m || {};
  return {
    ...x,
    id: x.id,
    ref: str(x.ref_code || x.ref),
    name: str(x.name || x.full_name) || "No name",
    phone: str(x.phone),
    email: str(x.email),
    subject: str(x.subject || x.service),
    message: str(x.message),
    status: str(x.status) || "new",
    admin_note: str(x.admin_note),
    created_at: str(x.created_at),
  };
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

const telHref = (phone) => `tel:${str(phone).replace(/[^\d+]/g, "")}`;
const waHref = (phone) => {
  let d = str(phone).replace(/[^\d]/g, "");
  if (d.indexOf("0") === 0 && d.length === 11) d = `88${d}`; // 01XXXXXXXXX -> 8801XXXXXXXXX
  return d ? `https://wa.me/${d}` : "";
};
const mailHref = (m) => {
  const subject = m.subject ? `Re: ${m.subject}` : "Re: Your message";
  return `mailto:${m.email}?subject=${encodeURIComponent(subject)}`;
};

/* Excel e khola jay emon CSV (BOM shoho, jate Bangla thik dekhay) */
const csvCell = (v) => {
  const s = str(v).replace(/\r?\n/g, " ");
  return /[",;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const downloadCsv = (rows) => {
  const head = ["Ref", "Date", "Name", "Phone", "Email", "Service", "Message", "Status", "Note"];
  const lines = [head.join(",")].concat(
    rows.map((m) =>
      [m.ref, niceDateTime(m.created_at), m.name, m.phone, m.email, m.subject, m.message, statusLabel(m.status), m.admin_note]
        .map(csvCell)
        .join(",")
    )
  );
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const d = new Date();
  a.href = url;
  a.download = `contact-messages-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* =====================================================
   PAGE
   ===================================================== */
const ContactMessageAdmin = () => {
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
    items.forEach((m) => {
      if (m.status && list.indexOf(m.status) === -1) list.push(m.status);
    });
    return list;
  })();
  const firstStatus = statuses[0] || "new";
  const readStatus = ["read", "seen"].find((s) => statuses.indexOf(s) !== -1) || "";

  /* Search: lekha thamar 350ms pore */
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
      const res = await messageApi.list({ status: status === "all" ? "" : status, q, page });
      if (mine !== reqNo.current) return;
      setItems(rowsOf(res).map(normalize));
      setMeta(metaOf(res));
      const c = countsOf(res);
      if (c) setCounts(c);
    } catch (err) {
      if (mine !== reqNo.current) return;
      setError(
        err.status === 404
          ? "The Contact messages API was not found. Check routes/api.php (admin > contact-page > messages)."
          : errorText(err)
      );
    }
    setLoading(false);
  };

  /* Server save er por count na pathale list abar ane (count o thik hoy) */
  const refreshCounts = () => {
    load();
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q, page]);

  const pickTab = (key) => {
    setStatus(key);
    setPage(1);
  };

  const save = async (item, patch, opts = {}) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      Object.keys(patch).forEach((k) => fd.append(k, patch[k]));
      const res = await messageApi.update(item.id, fd);
      const fresh = normalize(itemOf(res) || { ...item, ...patch });
      const c = countsOf(res);
      if (c) setCounts(c);
      const stays = status === "all" || fresh.status === status;
      setItems((l) => (stays ? l.map((x) => (x.id === item.id ? fresh : x)) : l.filter((x) => x.id !== item.id)));
      setViewing((v) => (v && v.id === item.id ? fresh : v));
      if (!c) refreshCounts();
      if (!opts.silent) notify(patch.status ? `Marked as "${statusLabel(patch.status)}".` : "Note saved.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  /* Message khulle: notun hole "Read" kore dey (server e "read" status thakle) */
  const open = (m) => {
    setViewing(m);
    if (m.status === firstStatus && readStatus) save(m, { status: readStatus }, { silent: true });
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      const res = await messageApi.remove(item.id);
      const c = countsOf(res);
      if (c) setCounts(c);
      else refreshCounts();
      setItems((l) => l.filter((x) => x.id !== item.id));
      setViewing((v) => (v && v.id === item.id ? null : v));
      notify("Message deleted.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await messageApi.exportAll({ status: status === "all" ? "" : status, q });
      const rows = rowsOf(res).map(normalize);
      if (!rows.length) notify("Nothing to download.", "error");
      else {
        downloadCsv(rows);
        notify(`Downloaded ${plural(rows.length, "message", "messages")}.`);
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
    <div className="bna ofa cma">
      <div className="cma-top">
        <div className="cma-title">
          <span className="cma-title-icon">
            <Icon name="mail" size={22} />
          </span>
          <div>
            <h2>Contact Messages</h2>
            <p>Messages from the form on the website's Contact page.</p>
          </div>
        </div>
        <div className="cma-actions">
          {counts && (
            <span className={`cma-stat ${newCount > 0 ? "is-red" : ""}`}>
              <Icon name="inbox" size={16} /> {plural(newCount, `${statusLabel(firstStatus).toLowerCase()} message`, `${statusLabel(firstStatus).toLowerCase()} messages`)}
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
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, email or ref" aria-label="Search messages" />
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
              <span className="bna-spinner" aria-hidden="true" /> Loading messages...
            </div>
          )}

          {!error && !loading && items.length === 0 && (
            <div className="cma-empty">
              <Icon name="inbox" size={30} />
              <strong>{q ? "Nothing matches your search" : status === firstStatus ? "No new messages" : "No messages here"}</strong>
              <small>{q ? "Try another name, phone, email or reference." : "New messages from the Contact page will show up here."}</small>
            </div>
          )}

          {items.length > 0 && (
            <div className={`cma-list ${loading ? "is-loading" : ""}`}>
              {items.map((m) => (
                <MessageRow
                  key={m.id}
                  item={m}
                  isNew={m.status === firstStatus}
                  statuses={statuses}
                  busy={busyId === m.id}
                  onOpen={() => open(m)}
                  onStatus={(v) => save(m, { status: v })}
                  onDelete={() => setDeleting(m)}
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
                Page {meta.current_page} of {meta.last_page} · {plural(meta.total, "message", "messages")}
              </span>
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setPage((p) => p + 1)} disabled={loading || meta.current_page >= meta.last_page}>
                Older <Icon name="right" size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

      {viewing && (
        <MessageModal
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
        <Modal title="Delete this message?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The message from <strong>{deleting.name}</strong>
              {deleting.ref ? ` (${deleting.ref})` : ""} will be removed. This cannot be undone.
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

/* ---------- List er ekta message ---------- */
const StatusSelect = ({ value, statuses, busy, onChange }) => (
  <label className="cma-status-pick">
    <span className="cma-sr">Status</span>
    <select className={`cma-status cma-status--${value}`} value={value} disabled={busy} onChange={(e) => onChange(e.target.value)}>
      {statuses.map((s) => (
        <option key={s} value={s}>
          {statusLabel(s)}
        </option>
      ))}
    </select>
  </label>
);

const MessageRow = ({ item, isNew, statuses, busy, onOpen, onStatus, onDelete }) => (
  <article className={`cma-row cma-row--${item.status} ${isNew ? "is-new" : ""}`}>
    <button type="button" className="cma-row-main" onClick={onOpen} aria-label={`Open message from ${item.name}`}>
      <span className="cma-avatar" aria-hidden="true">
        {item.name.trim().charAt(0).toUpperCase() || "?"}
      </span>
      <span className="cma-row-text">
        <span className="cma-row-head">
          <strong>{item.name}</strong>
          {isNew && <i className="cma-dot" aria-label="New" />}
          <small title={niceDateTime(item.created_at)}>{timeAgo(item.created_at)}</small>
        </span>
        <span className="cma-row-meta">
          {item.phone && (
            <span>
              <Icon name="phone" size={13} /> {item.phone}
            </span>
          )}
          {item.email && (
            <span>
              <Icon name="mail" size={13} /> {item.email}
            </span>
          )}
          {item.subject && (
            <span className="cma-pill">
              <Icon name="tag" size={12} /> {item.subject}
            </span>
          )}
        </span>
        <span className="cma-row-msg">{item.message}</span>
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

/* ---------- Puro message + reply + note ---------- */
const MessageModal = ({ item, statuses, busy, onClose, onStatus, onNote, onDelete }) => {
  const [note, setNote] = useState(item.admin_note);

  useEffect(() => {
    setNote(item.admin_note);
  }, [item.id, item.admin_note]);

  const wa = waHref(item.phone);
  const noteChanged = note.trim() !== item.admin_note.trim();

  return (
    <Modal title={`Message from ${item.name}`} onClose={onClose} wide>
      <div className="cma-view">
        <div className="cma-view-top">
          <div>
            {item.ref && <span className="cma-ref">{item.ref}</span>}
            <small>{niceDateTime(item.created_at)}</small>
          </div>
          <StatusSelect value={item.status} statuses={statuses} busy={busy} onChange={onStatus} />
        </div>

        <dl className="cma-info">
          <div>
            <dt>Name</dt>
            <dd>{item.name}</dd>
          </div>
          {item.phone && (
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telHref(item.phone)}>{item.phone}</a>
              </dd>
            </div>
          )}
          {item.email && (
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${item.email}`}>{item.email}</a>
              </dd>
            </div>
          )}
          {item.subject && (
            <div>
              <dt>Service</dt>
              <dd>{item.subject}</dd>
            </div>
          )}
        </dl>

        <div className="cma-message">
          <span>Message</span>
          <p>{item.message || "No message."}</p>
        </div>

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
              <Icon name="mail" size={16} /> Reply by email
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
            <textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Called on Sunday, will send hospital list" />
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

export default ContactMessageAdmin;
