import { useCallback, useEffect, useState } from "react";
import "../Backend/Css/AdminTreatmentPlan.css";
import { apiRequest, API_URL } from "../../components/api";

/* ===== API (apiRequest token + base URL nijei set kore — TeleConsultationAdmin er moto) ===== */
const BASE = "/admin/treatment-plans";

const planApi = {
  list: (qs) => apiRequest(`${BASE}?${qs}`),
  update: (id, fd) => apiRequest(`${BASE}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${id}`, { method: "DELETE" }),
};

/* storage base (API_URL theke /api bad diye) — report file link er jonno */
const FILE_BASE = API_URL.replace(/\/api\/?$/, "");
const fileUrl = (p) => `${FILE_BASE}/storage/${p}`;

/* status list */
const STATUSES = [
  { id: "new", label: "New", cls: "is-new" },
  { id: "contacted", label: "Contacted", cls: "is-contacted" },
  { id: "in_progress", label: "In Progress", cls: "is-progress" },
  { id: "closed", label: "Closed", cls: "is-closed" },
];
const statusMeta = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];

const money = (n) => {
  if (n == null || isNaN(n)) return "—";
  return "৳" + Number(n).toLocaleString("en-IN");
};

const fmtDate = (s) => {
  if (!s) return "";
  const d = new Date(s);
  return d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

const AdminTreatmentPlan = () => {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [active, setActive] = useState(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  /* ---------------- list fetch ---------------- */
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const res = await planApi.list(params.toString());
      setRows(Array.isArray(res.data) ? res.data : []);
      setMeta({ current_page: res.current_page || 1, last_page: res.last_page || 1, total: res.total || 0 });
    } catch (err) {
      if (err && err.status === 401) setError("Session shesh. Abar login koro.");
      else setError((err && err.message) || "Data ana jaccena. Server cholche kina dekho.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  /* ---------------- search debounce ---------------- */
  const [searchInput, setSearchInput] = useState("");
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(searchInput);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  /* ---------------- detail open ---------------- */
  const openRow = (row) => {
    setActive(row);
    setNote(row.admin_note || "");
  };
  const closeRow = () => {
    setActive(null);
    setNote("");
  };

  /* ---------------- status / note update ---------------- */
  const saveRow = async (newStatus) => {
    if (!active) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("status", newStatus || active.status);
      fd.append("admin_note", note || "");
      const res = await planApi.update(active.id, fd);
      const updated = (res && res.data) || { ...active, status: newStatus || active.status, admin_note: note };
      setActive(updated);
      setRows((list) => list.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)));
    } catch (e) {
      alert("Update hoyni. Abar try koro.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------- delete ---------------- */
  const removeRow = async (row) => {
    if (!window.confirm(`"${row.patient_name}" (${row.ref}) query ta delete korbe?`)) return;
    try {
      await planApi.remove(row.id);
      setRows((list) => list.filter((r) => r.id !== row.id));
      if (active && active.id === row.id) closeRow();
    } catch (e) {
      alert("Delete hoyni. Abar try koro.");
    }
  };

  /* ---------------- stats (ei page er rows theke) ---------------- */
  const counts = STATUSES.map((s) => ({ ...s, n: rows.filter((r) => r.status === s.id).length }));

  return (
    <div className="atp">
      {/* ===== Header ===== */}
      <div className="atp-head">
        <div>
          <h1>Treatment Plan Queries</h1>
          <p>Patient-der pathano treatment plan query gula ekhane dekho ar manage koro.</p>
        </div>
        <button type="button" className="atp-refresh" onClick={load} disabled={loading}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6" />
          </svg>
          Refresh
        </button>
      </div>

      {/* ===== Stats ===== */}
      <div className="atp-stats">
        <div className="atp-stat atp-stat--total">
          <span className="atp-stat-n">{meta.total}</span>
          <span className="atp-stat-l">Total queries</span>
        </div>
        {counts.map((c) => (
          <button key={c.id} type="button" className={`atp-stat ${c.cls} ${status === c.id ? "is-active" : ""}`} onClick={() => { setPage(1); setStatus(status === c.id ? "" : c.id); }}>
            <span className="atp-stat-n">{c.n}</span>
            <span className="atp-stat-l">{c.label} (this page)</span>
          </button>
        ))}
      </div>

      {/* ===== Toolbar ===== */}
      <div className="atp-toolbar">
        <div className="atp-search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Naam, phone ba reference diye khojo" />
        </div>
        <div className="atp-filter">
          <label>Status</label>
          <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="atp-error">{error}</div>}

      {/* ===== Table ===== */}
      <div className="atp-table-wrap">
        <table className="atp-table">
          <thead>
            <tr>
              <th>Ref</th>
              <th>Patient</th>
              <th>Treatment</th>
              <th>Destination</th>
              <th>Estimate (BDT)</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" className="atp-msg">Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan="8" className="atp-msg">Kono query nei.</td></tr>
            ) : (
              rows.map((r) => {
                const sm = statusMeta(r.status);
                return (
                  <tr key={r.id} onClick={() => openRow(r)}>
                    <td className="atp-ref">{r.ref}</td>
                    <td>
                      <strong>{r.patient_name}</strong>
                      <small>{r.phone}</small>
                    </td>
                    <td className="atp-needs">{r.needs}</td>
                    <td>
                      {r.country || "—"}
                      {r.hospital && <small>{r.hospital}</small>}
                    </td>
                    <td className="atp-est">{money(r.est_min)} – {money(r.est_max)}</td>
                    <td><span className={`atp-badge ${sm.cls}`}>{sm.label}</span></td>
                    <td className="atp-date">{fmtDate(r.created_at)}</td>
                    <td className="atp-actions" onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="atp-icon-btn" title="View" onClick={() => openRow(r)}>
                        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
                      </button>
                      <button type="button" className="atp-icon-btn atp-icon-btn--danger" title="Delete" onClick={() => removeRow(r)}>
                        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" /></svg>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ===== Pagination ===== */}
      {meta.last_page > 1 && (
        <div className="atp-pager">
          <button type="button" disabled={meta.current_page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
          <span>Page {meta.current_page} / {meta.last_page}</span>
          <button type="button" disabled={meta.current_page >= meta.last_page} onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}>Next</button>
        </div>
      )}

      {/* ===== Detail drawer ===== */}
      {active && (
        <>
          <div className="atp-overlay" onClick={closeRow} />
          <aside className="atp-drawer" role="dialog" aria-label="Query details">
            <div className="atp-drawer-head">
              <div>
                <span className={`atp-badge ${statusMeta(active.status).cls}`}>{statusMeta(active.status).label}</span>
                <h2>{active.patient_name}</h2>
                <small>{active.ref} · {fmtDate(active.created_at)}</small>
              </div>
              <button type="button" className="atp-close" onClick={closeRow} aria-label="Close">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>

            <div className="atp-drawer-body">
              {/* status change */}
              <div className="atp-status-row">
                {STATUSES.map((s) => (
                  <button key={s.id} type="button" className={`atp-status-pill ${s.cls} ${active.status === s.id ? "is-on" : ""}`} disabled={saving} onClick={() => saveRow(s.id)}>
                    {s.label}
                  </button>
                ))}
              </div>

              <dl className="atp-detail">
                <div><dt>Treatment / Needs</dt><dd>{active.needs}</dd></div>
                <div><dt>Country</dt><dd>{active.country || "—"}</dd></div>
                <div><dt>Hospital</dt><dd>{active.hospital || "—"}</dd></div>
                <div><dt>Doctor</dt><dd>{active.doctor || "—"}</dd></div>
                <div><dt>Estimated cost</dt><dd>{money(active.est_min)} – {money(active.est_max)}</dd></div>
                <div><dt>Phone / WhatsApp</dt><dd><a href={`tel:${active.phone}`}>{active.phone}</a></dd></div>
                <div><dt>Email</dt><dd>{active.email ? <a href={`mailto:${active.email}`}>{active.email}</a> : "—"}</dd></div>
                <div><dt>Patient age</dt><dd>{active.age || "—"}</dd></div>
                <div><dt>Travel plan</dt><dd>{active.travel || "—"}</dd></div>
                <div><dt>Contact by</dt><dd>{active.contact_by || "—"}</dd></div>
              </dl>

              {active.message && (
                <div className="atp-block">
                  <h4>Patient's message</h4>
                  <p>{active.message}</p>
                </div>
              )}

              {active.reports && active.reports.length > 0 && (
                <div className="atp-block">
                  <h4>Medical reports ({active.reports.length})</h4>
                  <ul className="atp-reports">
                    {active.reports.map((p, i) => (
                      <li key={i}>
                        <a href={fileUrl(p)} target="_blank" rel="noopener noreferrer">
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6" /></svg>
                          Report {i + 1}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="atp-block">
                <h4>Admin note (internal)</h4>
                <textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ei query niye internal note…" />
              </div>

              <div className="atp-drawer-actions">
                <a href={`https://wa.me/${active.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="atp-btn atp-btn--wa">WhatsApp</a>
                <button type="button" className="atp-btn" disabled={saving} onClick={() => saveRow(active.status)}>{saving ? "Saving…" : "Save note"}</button>
                <button type="button" className="atp-btn atp-btn--ghost-danger" onClick={() => removeRow(active)}>Delete</button>
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
};

export default AdminTreatmentPlan;
