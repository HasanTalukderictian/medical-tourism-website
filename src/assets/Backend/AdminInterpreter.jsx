import { useCallback, useEffect, useState } from "react";
import "../Backend/Css/AdminInterpreter.css"; // same admin styles (atr- prefix) reuse
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN — INTERPRETER  (atr- CSS reuse kora)
   Tab 1: Bookings
   Tab 2: Page content (settings + sob section)
   ===================================================== */

const BASE = "/admin/interpreter";
const BOOK_BASE = "/admin/interpreter-bookings";

const TYPES = [
  { key: "languages", label: "Languages" },
  { key: "helps", label: "Where we help" },
  { key: "modes", label: "Interpreting modes" },
  { key: "cities", label: "Cities" },
  { key: "promises", label: "Promise stats" },
  { key: "faqs", label: "FAQs" },
  { key: "chat", label: "Hero demo chat" },
];

const BOOK_STATUSES = [
  { id: "new", label: "New", cls: "is-new" },
  { id: "confirmed", label: "Confirmed", cls: "is-confirmed" },
  { id: "in_progress", label: "In Progress", cls: "is-progress" },
  { id: "done", label: "Done", cls: "is-done" },
  { id: "cancelled", label: "Cancelled", cls: "is-cancelled" },
];
const bookStatusMeta = (id) => BOOK_STATUSES.find((s) => s.id === id) || BOOK_STATUSES[0];

const fmtDate = (s) => {
  if (!s) return "";
  const d = new Date(s);
  if (isNaN(d)) return s;
  return d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};
const fmtDay = (s) => {
  if (!s) return "—";
  const d = new Date(s);
  if (isNaN(d)) return s;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const I = {
  save: "M5 3h11l3 3v15H5zM8 3v5h7V3M8 14h8v7H8z",
  x: "M6 6l12 12M18 6L6 18",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  edit: "M4 20h4L18 10l-4-4L4 16zM14 6l4 4",
  plus: "M12 5v14M5 12h14",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  refresh: "M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6",
};
const Svg = ({ d, size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={"M" + seg} />)}
  </svg>
);

const flatErrors = (e) => {
  if (!e) return "";
  if (e.data && e.data.errors) {
    const first = Object.values(e.data.errors)[0];
    if (Array.isArray(first)) return first[0];
  }
  return e.message || "Kichu akta bhul hoyeche.";
};

const Field = ({ label, hint, children, full }) => (
  <label className={`atr-field ${full ? "atr-field--full" : ""}`}>
    <span className="atr-field-label">{label}</span>
    {children}
    {hint && <small className="atr-field-hint">{hint}</small>}
  </label>
);

const IconPicker = ({ value, onChange, icons }) => (
  <select value={value || ""} onChange={(e) => onChange(e.target.value)}>
    <option value="">— icon —</option>
    {icons.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
  </select>
);

const ChipList = ({ items, onChange, placeholder = "Type and press Enter" }) => {
  const [text, setText] = useState("");
  const add = () => {
    const v = text.trim();
    if (!v) return;
    onChange([...(items || []), v]);
    setText("");
  };
  return (
    <div className="atr-chips">
      <div className="atr-chips-list">
        {(items || []).map((it, i) => (
          <span key={`${it}-${i}`} className="atr-chip">
            {it}
            <button type="button" onClick={() => onChange(items.filter((_, x) => x !== i))} aria-label="Remove"><Svg d={I.x} size={12} /></button>
          </span>
        ))}
      </div>
      <div className="atr-chips-add">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder={placeholder} />
        <button type="button" onClick={add}><Svg d={I.plus} size={14} /> Add</button>
      </div>
    </div>
  );
};

const Modal = ({ title, onClose, children, onSubmit, saving, error, wide }) => (
  <div className="atr-modal-overlay" onClick={onClose}>
    <div className={`atr-modal ${wide ? "atr-modal--wide" : ""}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
      <div className="atr-modal-head">
        <h3>{title}</h3>
        <button type="button" className="atr-icon-btn" onClick={onClose} aria-label="Close"><Svg d={I.x} size={18} /></button>
      </div>
      <form className="atr-modal-body" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        {children}
        {error && <p className="atr-form-error">{error}</p>}
        <div className="atr-modal-foot">
          <button type="button" className="atr-btn atr-btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="atr-btn" disabled={saving}><Svg d={I.save} size={15} /> {saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  </div>
);

const ConfirmModal = ({ text, onCancel, onConfirm, busy }) => (
  <div className="atr-modal-overlay" onClick={() => !busy && onCancel()}>
    <div className="atr-confirm" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
      <span className="atr-confirm-icon"><Svg d={I.trash} size={24} /></span>
      <h3>Delete this item?</h3>
      <p>{text}</p>
      <div className="atr-confirm-actions">
        <button type="button" className="atr-btn atr-btn--ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className="atr-btn atr-btn--red" onClick={onConfirm} disabled={busy}>{busy ? "Deleting…" : "Delete"}</button>
      </div>
    </div>
  </div>
);

const ListCard = ({ title, rows, render, onAdd, onToggle, onMove, onEdit, onDelete }) => (
  <div className="atr-card">
    <div className="atr-card-head">
      <h3>{title} <span className="atr-count">{rows.length}</span></h3>
      <button type="button" className="atr-btn" onClick={onAdd}><Svg d={I.plus} size={15} /> Add</button>
    </div>
    {rows.length === 0 ? (
      <p className="atr-empty">Kono item nei. “Add” e click koro.</p>
    ) : (
      <ul className="atr-rows">
        {rows.map((r, i) => (
          <li key={r.id} className={`atr-row ${r.is_active ? "" : "is-off"}`}>
            <div className="atr-row-main">{render(r)}</div>
            <div className="atr-row-actions">
              <button type="button" className="atr-icon-btn" title={r.is_active ? "Hide" : "Show"} onClick={() => onToggle(r)}>
                <span className={`atr-toggle ${r.is_active ? "is-on" : ""}`}><i /></span>
              </button>
              <button type="button" className="atr-icon-btn" title="Up" disabled={i === 0} onClick={() => onMove(i, -1)}><Svg d={I.up} size={15} /></button>
              <button type="button" className="atr-icon-btn" title="Down" disabled={i === rows.length - 1} onClick={() => onMove(i, 1)}><Svg d={I.down} size={15} /></button>
              <button type="button" className="atr-icon-btn" title="Edit" onClick={() => onEdit(r)}><Svg d={I.edit} size={15} /></button>
              <button type="button" className="atr-icon-btn atr-icon-btn--danger" title="Delete" onClick={() => onDelete(r)}><Svg d={I.trash} size={15} /></button>
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
);

/* ===================================================================
   MAIN
   =================================================================== */
const AdminInterpreter = () => {
  const [tab, setTab] = useState("bookings");
  return (
    <div className="atr">
      <div className="atr-top">
        <div>
          <h1>Interpreter</h1>
          <p>Interpreter bookings ar page content ekhan theke manage koro.</p>
        </div>
        <div className="atr-tabs">
          <button type="button" className={tab === "bookings" ? "is-on" : ""} onClick={() => setTab("bookings")}>Bookings</button>
          <button type="button" className={tab === "content" ? "is-on" : ""} onClick={() => setTab("content")}>Page Content</button>
        </div>
      </div>
      {tab === "bookings" ? <Bookings /> : <Content />}
    </div>
  );
};

/* ===================================================================
   TAB 1 — BOOKINGS
   =================================================================== */
const Bookings = () => {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [active, setActive] = useState(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [delBusy, setDelBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      const res = await apiRequest(`${BOOK_BASE}?${params.toString()}`);
      setRows(Array.isArray(res.data) ? res.data : []);
      setMeta({ current_page: res.current_page || 1, last_page: res.last_page || 1, total: res.total || 0 });
    } catch (e) {
      if (e && e.status === 401) setError("Session shesh. Abar login koro.");
      else setError(flatErrors(e));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); setSearch(searchInput); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const openRow = (row) => { setActive(row); setNote(row.admin_note || ""); };
  const closeRow = () => { setActive(null); setNote(""); };

  const saveRow = async (newStatus) => {
    if (!active) return;
    setSaving(true);
    try {
      const res = await apiRequest(`${BOOK_BASE}/${active.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus || active.status, admin_note: note || "" }),
        headers: { "Content-Type": "application/json" },
      });
      const updated = (res && res.data) || { ...active, status: newStatus || active.status, admin_note: note };
      setActive(updated);
      setRows((l) => l.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)));
    } catch (e) { alert(flatErrors(e)); }
    finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDelBusy(true);
    try {
      await apiRequest(`${BOOK_BASE}/${deleting.id}`, { method: "DELETE" });
      setRows((l) => l.filter((r) => r.id !== deleting.id));
      if (active && active.id === deleting.id) closeRow();
      setDeleting(null);
    } catch (e) { alert(flatErrors(e)); }
    finally { setDelBusy(false); }
  };

  const counts = BOOK_STATUSES.map((s) => ({ ...s, n: rows.filter((r) => r.status === s.id).length }));

  return (
    <div className="atr-book">
      <div className="atr-stats">
        <div className="atr-stat atr-stat--total">
          <span className="atr-stat-n">{meta.total}</span>
          <span className="atr-stat-l">Total bookings</span>
        </div>
        {counts.map((c) => (
          <button key={c.id} type="button" className={`atr-stat ${c.cls} ${status === c.id ? "is-active" : ""}`} onClick={() => { setPage(1); setStatus(status === c.id ? "" : c.id); }}>
            <span className="atr-stat-n">{c.n}</span>
            <span className="atr-stat-l">{c.label} (this page)</span>
          </button>
        ))}
      </div>

      <div className="atr-toolbar">
        <input className="atr-search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Naam, phone, ref, city diye khojo" />
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">All status</option>
          {BOOK_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <button type="button" className="atr-btn atr-btn--ghost" onClick={load} disabled={loading}><Svg d={I.refresh} size={15} /> Refresh</button>
      </div>

      {error && <div className="atr-error">{error}</div>}

      <div className="atr-table-wrap">
        <table className="atr-table">
          <thead>
            <tr><th>Ref</th><th>Patient</th><th>Languages</th><th>Mode</th><th>City</th><th>Date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" className="atr-msg">Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan="8" className="atr-msg">Kono booking nei.</td></tr>
            ) : rows.map((r) => {
              const sm = bookStatusMeta(r.status);
              return (
                <tr key={r.id} onClick={() => openRow(r)}>
                  <td className="atr-ref">{r.ref}</td>
                  <td><strong>{r.name}</strong><small>{r.phone}</small></td>
                  <td>{r.from_lang} → {r.to_lang}</td>
                  <td className="atr-cap">{r.mode}</td>
                  <td>{r.city || "—"}</td>
                  <td className="atr-nowrap">{fmtDay(r.date)}</td>
                  <td><span className={`atr-badge ${sm.cls}`}>{sm.label}</span></td>
                  <td className="atr-row-actions" onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="atr-icon-btn" title="View" onClick={() => openRow(r)}><Svg d={I.eye} size={16} /></button>
                    <button type="button" className="atr-icon-btn atr-icon-btn--danger" title="Delete" onClick={() => setDeleting(r)}><Svg d={I.trash} size={16} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {meta.last_page > 1 && (
        <div className="atr-pager">
          <button type="button" disabled={meta.current_page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
          <span>Page {meta.current_page} / {meta.last_page}</span>
          <button type="button" disabled={meta.current_page >= meta.last_page} onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}>Next</button>
        </div>
      )}

      {active && (
        <>
          <div className="atr-overlay" onClick={closeRow} />
          <aside className="atr-drawer" role="dialog" aria-label="Booking details">
            <div className="atr-drawer-head">
              <div>
                <span className={`atr-badge ${bookStatusMeta(active.status).cls}`}>{bookStatusMeta(active.status).label}</span>
                <h2>{active.name}</h2>
                <small>{active.ref} · {fmtDate(active.created_at)}</small>
              </div>
              <button type="button" className="atr-icon-btn" onClick={closeRow} aria-label="Close"><Svg d={I.x} size={18} /></button>
            </div>
            <div className="atr-drawer-body">
              <div className="atr-status-row">
                {BOOK_STATUSES.map((s) => (
                  <button key={s.id} type="button" className={`atr-status-pill ${s.cls} ${active.status === s.id ? "is-on" : ""}`} disabled={saving} onClick={() => saveRow(s.id)}>{s.label}</button>
                ))}
              </div>
              <dl className="atr-detail">
                <div><dt>Patient speaks</dt><dd>{active.from_lang || "—"}</dd></div>
                <div><dt>Doctor speaks</dt><dd>{active.to_lang || "—"}</dd></div>
                <div><dt>Mode</dt><dd className="atr-cap">{active.mode}</dd></div>
                <div><dt>Phone</dt><dd><a href={`tel:${active.phone}`}>{active.phone}</a></dd></div>
                <div><dt>City</dt><dd>{active.city || "—"}</dd></div>
                <div><dt>Hospital</dt><dd>{active.hospital || "—"}</dd></div>
                <div><dt>Date</dt><dd>{fmtDay(active.date)}</dd></div>
                <div><dt>Duration</dt><dd>{active.duration || "—"}</dd></div>
                <div><dt>Female interpreter</dt><dd>{active.female ? "Yes" : "No"}</dd></div>
              </dl>
              {active.notes && <div className="atr-block"><h4>Patient notes</h4><p>{active.notes}</p></div>}
              <div className="atr-block">
                <h4>Admin note (internal)</h4>
                <textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ei booking niye internal note…" />
              </div>
              <div className="atr-drawer-actions">
                <a href={`https://wa.me/${(active.phone || "").replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="atr-btn atr-btn--wa">WhatsApp</a>
                <button type="button" className="atr-btn" disabled={saving} onClick={() => saveRow(active.status)}>{saving ? "Saving…" : "Save note"}</button>
                <button type="button" className="atr-btn atr-btn--ghost-danger" onClick={() => setDeleting(active)}>Delete</button>
              </div>
            </div>
          </aside>
        </>
      )}

      {deleting && (
        <ConfirmModal text={`"${deleting.name}" (${deleting.ref}) booking ta delete hoye jabe.`} busy={delBusy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
    </div>
  );
};

/* ===================================================================
   TAB 2 — CONTENT
   =================================================================== */
const emptyData = { settings: {}, languages: [], helps: [], modes: [], cities: [], promises: [], faqs: [], chat: [] };

const Content = () => {
  const [data, setData] = useState(emptyData);
  const [icons, setIcons] = useState([]);
  const [whoOptions, setWhoOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [delBusy, setDelBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(BASE);
      const d = (res && res.data) || emptyData;
      setData({ ...emptyData, ...d });
      if (res.meta) {
        setIcons(res.meta.icons || []);
        setWhoOptions(res.meta.who_options || []);
      }
    } catch (e) {
      if (e && e.status === 401) setError("Session shesh. Abar login koro.");
      else setError(flatErrors(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = async (type, row) => {
    const fd = new FormData();
    fd.append("is_active", row.is_active ? "0" : "1");
    try {
      const res = await apiRequest(`${BASE}/${type}/${row.id}`, { method: "PUT", body: fd });
      const updated = (res && res.data) || { ...row, is_active: !row.is_active };
      setData((d) => ({ ...d, [type]: d[type].map((r) => (r.id === row.id ? { ...r, ...updated } : r)) }));
    } catch (e) { alert(flatErrors(e)); }
  };

  const move = async (type, index, dir) => {
    const list = [...data[type]];
    const j = index + dir;
    if (j < 0 || j >= list.length) return;
    [list[index], list[j]] = [list[j], list[index]];
    setData((d) => ({ ...d, [type]: list }));
    try {
      await apiRequest(`${BASE}/${type}/reorder`, {
        method: "POST",
        body: JSON.stringify({ ids: list.map((r) => r.id) }),
        headers: { "Content-Type": "application/json" },
      });
    } catch (e) { alert(flatErrors(e)); load(); }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDelBusy(true);
    try {
      await apiRequest(`${BASE}/${deleting.type}/${deleting.row.id}`, { method: "DELETE" });
      setData((d) => ({ ...d, [deleting.type]: d[deleting.type].filter((r) => r.id !== deleting.row.id) }));
      setDeleting(null);
    } catch (e) { alert(flatErrors(e)); }
    finally { setDelBusy(false); }
  };

  const onSaved = (type, row, isNew) => {
    setData((d) => ({ ...d, [type]: isNew ? [...d[type], row] : d[type].map((r) => (r.id === row.id ? row : r)) }));
    setEditor(null);
  };

  if (loading) return <div className="atr-loading">Loading…</div>;

  return (
    <div className="atr-content">
      {error && <div className="atr-error">{error}</div>}

      <SettingsCard settings={data.settings} onSaved={(s) => setData((d) => ({ ...d, settings: s }))} />

      {TYPES.map((t) => (
        <ListCard
          key={t.key}
          title={t.label}
          rows={data[t.key]}
          render={(r) => renderRow(t.key, r)}
          onAdd={() => setEditor({ type: t.key, row: null })}
          onToggle={(r) => toggle(t.key, r)}
          onMove={(i, dir) => move(t.key, i, dir)}
          onEdit={(r) => setEditor({ type: t.key, row: r })}
          onDelete={(r) => setDeleting({ type: t.key, row: r })}
        />
      ))}

      {editor && (
        <ItemEditor type={editor.type} row={editor.row} icons={icons} whoOptions={whoOptions} onClose={() => setEditor(null)} onSaved={onSaved} />
      )}

      {deleting && (
        <ConfirmModal text="Ei content item ta delete hoye jabe." busy={delBusy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
    </div>
  );
};

const renderRow = (type, r) => {
  switch (type) {
    case "languages": return <><strong>{r.native} {r.is_main ? "★" : ""}</strong><small>{r.name}</small></>;
    case "helps": return <><strong>{r.title}</strong><small>{r.text}</small></>;
    case "modes": return <><strong>{r.title} {r.popular ? "★" : ""}</strong><small>${r.price} {r.unit}</small></>;
    case "cities": return <strong>{r.name}</strong>;
    case "promises": return <><strong>{r.value}</strong><small>{r.label}</small></>;
    case "faqs": return <><strong>{r.question}</strong><small>{r.answer}</small></>;
    case "chat": return <><strong>{r.name} ({r.who})</strong><small>{r.lang} · {r.text}</small></>;
    default: return <strong>{r.id}</strong>;
  }
};

/* ===================================================================
   SETTINGS CARD
   =================================================================== */
const SettingsCard = ({ settings, onSaved }) => {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(settings || {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setF(settings || {}); }, [settings]);

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const langPoints = Array.isArray(f.lang_points) ? f.lang_points : [];
  const bookPoints = Array.isArray(f.book_points) ? f.book_points : [];

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      const keys = [
        "hero_badge", "hero_title", "hero_highlight", "hero_text",
        "contact_phone", "contact_phone_link", "contact_whatsapp",
        "chat_title", "chat_pair_left", "chat_pair_right",
        "helps_eyebrow", "helps_title", "helps_text",
        "lang_eyebrow", "lang_title", "lang_text",
        "book_eyebrow", "book_title", "book_text",
      ];
      keys.forEach((k) => fd.append(k, f[k] == null ? "" : f[k]));
      fd.append("lang_points", JSON.stringify(langPoints));
      fd.append("book_points", JSON.stringify(bookPoints));
      fd.append("_method", "PUT");
      const res = await apiRequest(`${BASE}/settings`, { method: "POST", body: fd });
      onSaved((res && res.data) || f);
      setOpen(false);
    } catch (e) { setError(flatErrors(e)); }
    finally { setSaving(false); }
  };

  return (
    <div className="atr-card">
      <div className="atr-card-head">
        <h3>Page settings <small className="atr-sub">hero, contact, section titles, booking box</small></h3>
        <button type="button" className="atr-btn" onClick={() => setOpen(true)}><Svg d={I.edit} size={15} /> Edit settings</button>
      </div>
      <div className="atr-settings-peek">
        <div><span>Hero title</span><b>{f.hero_title || "—"}</b></div>
        <div><span>Phone</span><b>{f.contact_phone || "—"}</b></div>
        <div><span>Book title</span><b>{f.book_title || "—"}</b></div>
      </div>

      {open && (
        <div className="atr-modal-overlay" onClick={() => setOpen(false)}>
          <div className="atr-modal atr-modal--wide" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="atr-modal-head">
              <h3>Edit page settings</h3>
              <button type="button" className="atr-icon-btn" onClick={() => setOpen(false)}><Svg d={I.x} size={18} /></button>
            </div>
            <form className="atr-modal-body" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <h4 className="atr-group">Hero</h4>
              <div className="atr-grid">
                <Field label="Hero badge"><input value={f.hero_badge || ""} onChange={(e) => set("hero_badge", e.target.value)} /></Field>
                <Field label="Hero title"><input value={f.hero_title || ""} onChange={(e) => set("hero_title", e.target.value)} /></Field>
                <Field label="Hero highlight (italic part)"><input value={f.hero_highlight || ""} onChange={(e) => set("hero_highlight", e.target.value)} /></Field>
                <Field label="Hero text" full><textarea rows="2" value={f.hero_text || ""} onChange={(e) => set("hero_text", e.target.value)} /></Field>
              </div>

              <h4 className="atr-group">Contact</h4>
              <div className="atr-grid">
                <Field label="Phone (shown)"><input value={f.contact_phone || ""} onChange={(e) => set("contact_phone", e.target.value)} /></Field>
                <Field label="Phone link" hint="tel:+8801XXXXXXXXX"><input value={f.contact_phone_link || ""} onChange={(e) => set("contact_phone_link", e.target.value)} /></Field>
                <Field label="WhatsApp link" hint="https://wa.me/8801XXXXXXXXX" full><input value={f.contact_whatsapp || ""} onChange={(e) => set("contact_whatsapp", e.target.value)} /></Field>
              </div>

              <h4 className="atr-group">Hero chat card</h4>
              <div className="atr-grid">
                <Field label="Chat title" hint="Consultation · Orthopedics"><input value={f.chat_title || ""} onChange={(e) => set("chat_title", e.target.value)} /></Field>
                <Field label="Pair left" hint="EN"><input value={f.chat_pair_left || ""} onChange={(e) => set("chat_pair_left", e.target.value)} /></Field>
                <Field label="Pair right" hint="বাং"><input value={f.chat_pair_right || ""} onChange={(e) => set("chat_pair_right", e.target.value)} /></Field>
              </div>

              <h4 className="atr-group">Section titles</h4>
              <div className="atr-grid">
                <Field label="Helps eyebrow"><input value={f.helps_eyebrow || ""} onChange={(e) => set("helps_eyebrow", e.target.value)} /></Field>
                <Field label="Helps title"><input value={f.helps_title || ""} onChange={(e) => set("helps_title", e.target.value)} /></Field>
                <Field label="Helps text" full><input value={f.helps_text || ""} onChange={(e) => set("helps_text", e.target.value)} /></Field>
                <Field label="Languages eyebrow"><input value={f.lang_eyebrow || ""} onChange={(e) => set("lang_eyebrow", e.target.value)} /></Field>
                <Field label="Languages title"><input value={f.lang_title || ""} onChange={(e) => set("lang_title", e.target.value)} /></Field>
                <Field label="Languages text" full><input value={f.lang_text || ""} onChange={(e) => set("lang_text", e.target.value)} /></Field>
                <Field label="Language points" full><ChipList items={langPoints} onChange={(v) => set("lang_points", v)} /></Field>
              </div>

              <h4 className="atr-group">Booking box</h4>
              <div className="atr-grid">
                <Field label="Book eyebrow"><input value={f.book_eyebrow || ""} onChange={(e) => set("book_eyebrow", e.target.value)} /></Field>
                <Field label="Book title"><input value={f.book_title || ""} onChange={(e) => set("book_title", e.target.value)} /></Field>
                <Field label="Book text" full><textarea rows="2" value={f.book_text || ""} onChange={(e) => set("book_text", e.target.value)} /></Field>
                <Field label="Book points" full><ChipList items={bookPoints} onChange={(v) => set("book_points", v)} /></Field>
              </div>

              {error && <p className="atr-form-error">{error}</p>}
              <div className="atr-modal-foot">
                <button type="button" className="atr-btn atr-btn--ghost" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="atr-btn" disabled={saving}><Svg d={I.save} size={15} /> {saving ? "Saving…" : "Save settings"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ===================================================================
   ITEM EDITOR
   =================================================================== */
const ItemEditor = ({ type, row, icons, whoOptions, onClose, onSaved }) => {
  const isNew = !row;
  const [f, setF] = useState(() => initForm(type, row));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const fd = buildFormData(type, f);
      let res;
      if (isNew) {
        res = await apiRequest(`${BASE}/${type}`, { method: "POST", body: fd });
      } else {
        fd.append("_method", "PUT");
        res = await apiRequest(`${BASE}/${type}/${row.id}`, { method: "POST", body: fd });
      }
      onSaved(type, (res && res.data) || f, isNew);
    } catch (e) { setError(flatErrors(e)); }
    finally { setSaving(false); }
  };

  const title = `${isNew ? "Add" : "Edit"} ${TYPES.find((t) => t.key === type).label}`;

  return (
    <Modal title={title} onClose={onClose} onSubmit={save} saving={saving} error={error} wide={type === "modes"}>
      <div className="atr-grid">
        {type === "languages" && (<>
          <Field label="Name (English)"><input value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Native" hint="বাংলা, हिन्दी"><input value={f.native} onChange={(e) => set("native", e.target.value)} /></Field>
          <Field label="Main language?" full>
            <label className="atr-field-check"><input type="checkbox" checked={!!f.is_main} onChange={(e) => set("is_main", e.target.checked)} /> Patient-er main bhasha (Bangla)</label>
          </Field>
        </>)}

        {type === "helps" && (<>
          <Field label="Icon"><IconPicker value={f.icon} onChange={(v) => set("icon", v)} icons={icons} /></Field>
          <Field label="Title"><input value={f.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="Text" full><textarea rows="2" value={f.text} onChange={(e) => set("text", e.target.value)} /></Field>
        </>)}

        {type === "modes" && (<>
          <Field label="Icon"><IconPicker value={f.icon} onChange={(v) => set("icon", v)} icons={icons} /></Field>
          <Field label="Title"><input value={f.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="Price ($)"><input type="number" min="0" value={f.price} onChange={(e) => set("price", e.target.value)} /></Field>
          <Field label="Unit" hint="/ half day"><input value={f.unit} onChange={(e) => set("unit", e.target.value)} /></Field>
          <Field label="Text" full><textarea rows="2" value={f.text} onChange={(e) => set("text", e.target.value)} /></Field>
          <Field label="Points" full><ChipList items={f.points} onChange={(v) => set("points", v)} /></Field>
          <Field label="Popular?" full>
            <label className="atr-field-check"><input type="checkbox" checked={!!f.popular} onChange={(e) => set("popular", e.target.checked)} /> “Most booked” mark koro</label>
          </Field>
        </>)}

        {type === "cities" && (
          <Field label="City name" full><input value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
        )}

        {type === "promises" && (<>
          <Field label="Value" hint="60+, 24/7"><input value={f.value} onChange={(e) => set("value", e.target.value)} /></Field>
          <Field label="Label"><input value={f.label} onChange={(e) => set("label", e.target.value)} /></Field>
        </>)}

        {type === "faqs" && (<>
          <Field label="Question" full><input value={f.question} onChange={(e) => set("question", e.target.value)} /></Field>
          <Field label="Answer" full><textarea rows="4" value={f.answer} onChange={(e) => set("answer", e.target.value)} /></Field>
        </>)}

        {type === "chat" && (<>
          <Field label="Who">
            <select value={f.who || ""} onChange={(e) => set("who", e.target.value)}>
              {whoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>
          <Field label="Name label" hint="Doctor / Interpreter / Patient"><input value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Language" hint="English / বাংলা"><input value={f.lang} onChange={(e) => set("lang", e.target.value)} /></Field>
          <Field label="Message" full><textarea rows="2" value={f.text} onChange={(e) => set("text", e.target.value)} /></Field>
        </>)}
      </div>
    </Modal>
  );
};

function initForm(type, row) {
  const d = {
    languages: { name: "", native: "", is_main: false },
    helps: { icon: "stetho", title: "", text: "" },
    modes: { icon: "users", title: "", text: "", price: 0, unit: "", points: [], popular: false },
    cities: { name: "" },
    promises: { value: "", label: "" },
    faqs: { question: "", answer: "" },
    chat: { who: "doctor", name: "", lang: "", text: "" },
  }[type];
  if (!row) return { ...d };
  const out = { ...d };
  Object.keys(d).forEach((k) => { out[k] = row[k] != null ? row[k] : d[k]; });
  return out;
}

function buildFormData(type, f) {
  const fd = new FormData();
  const arrKeys = { modes: ["points"] }[type] || [];
  Object.keys(f).forEach((k) => {
    if (arrKeys.includes(k)) fd.append(k, JSON.stringify(f[k] || []));
    else if (typeof f[k] === "boolean") fd.append(k, f[k] ? "1" : "0");
    else fd.append(k, f[k] == null ? "" : f[k]);
  });
  return fd;
}

export default AdminInterpreter;
