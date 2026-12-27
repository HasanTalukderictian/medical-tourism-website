import { useCallback, useEffect, useRef, useState } from "react";
import "../Backend/Css/AdminPackage.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > NON MEDICAL > PACKAGES  ("apk-" class)
   Rakhbe: src/assets/Backend/AdminPackage.jsx
   CSS:    src/assets/Backend/Css/AdminPackage.css

   Laravel API:
   GET    /api/admin/packages
   POST   /api/admin/packages               (title, icon, category, color, cost_min, cost_max, is_active, image)
   POST   /api/admin/packages/reorder       { ids: [...] }
   PUT    /api/admin/packages/{id}          (FormData -> POST + _method=PUT)
   DELETE /api/admin/packages/{id}

   GET    /api/admin/package-queries?status=&q=&page=
   PUT    /api/admin/package-queries/{id}   status / admin_note
   DELETE /api/admin/package-queries/{id}
   ===================================================== */

const PKG_BASE = "/admin/packages";
const Q_BASE = "/admin/package-queries";

const CATEGORIES_FALLBACK = [
  { id: "heart", label: "Heart", icon: "heart" },
  { id: "cancer", label: "Cancer", icon: "shield" },
  { id: "ortho", label: "Bone & Joint", icon: "bone" },
  { id: "transplant", label: "Transplant", icon: "kidney" },
  { id: "neuro", label: "Neuro & Spine", icon: "brain" },
  { id: "general", label: "General", icon: "stetho" },
];

const ICON_OPTIONS = ["heart", "shield", "bone", "kidney", "brain", "eye", "stetho", "tooth", "baby", "award", "star", "pin", "phone"];

const Q_STATUS = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "closed", label: "Closed" },
];
const qStatusLabel = (s) => {
  const f = Q_STATUS.find((x) => x.key === s);
  return f ? f.label : String(s || "-");
};

const query = (params) => {
  const q = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== null && params[k] !== undefined)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join("&");
  return q ? `?${q}` : "";
};

const fmtDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
};

const costText = (p) => {
  if (p.cost_min === p.cost_max) return `৳${p.cost_min} Lakh`;
  return `৳${p.cost_min} – ৳${p.cost_max} Lakh`;
};

/* ---------------------------- ICONS ---------------------------- */
const I = ({ d, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const Icon = ({ name, size }) => {
  const map = {
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
    trash: <><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M6 7l1 13h10l1-13" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 17l-5-5L5 21" /></>,
    check: <path d="M5 12l4 4L19 7" />,
    alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6" /><path d="M12 16h.01" /></>,
    close: <><path d="M6 6l12 12" /><path d="M18 6L6 18" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></>,
    up: <path d="M6 15l6-6 6 6" />,
    down: <path d="M6 9l6 6 6-6" />,
    left: <path d="M15 18l-6-6 6-6" />,
    right: <path d="M9 6l6 6-6 6" />,
    phone: <path d="M5 4h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />,
    tag: <><path d="M3 12l9-9 9 9-9 9z" /><circle cx="9" cy="9" r="1.4" /></>,
    box: <><path d="M3 7l9-4 9 4-9 4-9-4z" /><path d="M3 7v10l9 4 9-4V7" /></>,
    inbox: <><path d="M3 12h5l2 3h4l2-3h5" /><path d="M5 6h14l2 6v6H3v-6z" /></>,
    money: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></>,
  };
  return <I d={map[name] || map.box} size={size} />;
};

/* ============================================================
   MODAL (generic)
   ============================================================ */
const Modal = ({ title, onClose, children, foot }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="apk-overlay" onMouseDown={onClose}>
      <div className="apk-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="apk-modal-head">
          <h3>{title}</h3>
          <button type="button" className="apk-icon-btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="apk-modal-body">{children}</div>
        {foot && <div className="apk-modal-foot">{foot}</div>}
      </div>
    </div>
  );
};

/* ============================================================
   PACKAGE FORM (add / edit)
   ============================================================ */
const emptyForm = { title: "", icon: "heart", category: "heart", color: "#689f38", cost_min: "", cost_max: "", is_active: true };

const PackageForm = ({ editing, categories, onClose, onSaved, notify }) => {
  const [form, setForm] = useState(() => {
    if (!editing) return emptyForm;
    return {
      title: editing.title || "",
      icon: editing.icon || "heart",
      category: editing.category || "heart",
      color: editing.color || "#689f38",
      cost_min: String(editing.cost_min),
      cost_max: String(editing.cost_max),
      is_active: !!editing.is_active,
    };
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(editing && editing.image_url ? editing.image_url : "");
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  const pickFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setFile(f);
    setRemoveImage(false);
    setPreview(URL.createObjectURL(f));
  };

  const clearImage = () => {
    setFile(null);
    setPreview("");
    setRemoveImage(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.title.trim()) er.title = "Package name din";
    const cmin = parseInt(form.cost_min, 10);
    const cmax = parseInt(form.cost_max, 10);
    if (Number.isNaN(cmin)) er.cost_min = "Minimum cost din";
    if (Number.isNaN(cmax)) er.cost_max = "Maximum cost din";
    if (!Number.isNaN(cmin) && !Number.isNaN(cmax) && cmax < cmin) er.cost_max = "Max, min er cheye boro hobe";
    setErrors(er);
    if (Object.keys(er).length) return;

    const fd = new FormData();
    fd.append("title", form.title.trim());
    fd.append("icon", form.icon);
    fd.append("category", form.category);
    fd.append("color", form.color);
    fd.append("cost_min", String(cmin));
    fd.append("cost_max", String(cmax));
    fd.append("is_active", form.is_active ? "1" : "0");
    if (file) fd.append("image", file);
    if (editing && removeImage && !file) fd.append("remove_image", "1");

    setSaving(true);
    try {
      let res;
      if (editing) res = await apiRequest(`${PKG_BASE}/${editing.id}`, { method: "PUT", body: fd });
      else res = await apiRequest(PKG_BASE, { method: "POST", body: fd });
      const item = res && res.data ? res.data.item : null;
      notify(editing ? "Package updated" : "Package added", "success");
      onSaved(item, !editing);
      onClose();
    } catch (err) {
      if (err && err.status === 422 && err.data && err.data.errors) {
        const be = {};
        Object.keys(err.data.errors).forEach((k) => { be[k] = err.data.errors[k][0]; });
        setErrors(be);
      } else {
        notify((err && err.data && err.data.message) || "Save hoyni, abar try koro", "error");
      }
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editing ? "Edit package" : "Add package"}
      onClose={onClose}
      foot={
        <>
          <button type="button" className="apk-btn apk-btn--ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="apk-pkg-form" className="apk-btn" disabled={saving}>
            {saving ? "Saving..." : (editing ? "Save changes" : "Add package")}
          </button>
        </>
      }
    >
      <form id="apk-pkg-form" onSubmit={submit} noValidate>
        {/* Image */}
        <div className="apk-field">
          <label>Package image</label>
          <div className="apk-img-row">
            <div className="apk-img-prev">
              {preview ? <img src={preview} alt="" /> : <span><Icon name="image" size={26} /></span>}
            </div>
            <div className="apk-img-actions">
              <label className="apk-btn apk-btn--soft apk-file">
                {preview ? "Change image" : "Upload image"}
                <input type="file" accept="image/*" onChange={pickFile} hidden />
              </label>
              {preview && (
                <button type="button" className="apk-btn apk-btn--soft apk-btn--danger" onClick={clearImage}>Remove</button>
              )}
              <small>JPG / PNG / WEBP, max 3 MB</small>
            </div>
          </div>
        </div>

        <div className={`apk-field ${errors.title ? "has-error" : ""}`}>
          <label htmlFor="pf-title">Package name *</label>
          <input id="pf-title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Cardiac Care & Heart Surgery" />
          {errors.title && <span className="apk-err">{errors.title}</span>}
        </div>

        <div className="apk-grid2">
          <div className="apk-field">
            <label htmlFor="pf-cat">Category *</label>
            <select id="pf-cat" value={form.category} onChange={(e) => set("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="apk-field">
            <label htmlFor="pf-icon">Icon *</label>
            <select id="pf-icon" value={form.icon} onChange={(e) => set("icon", e.target.value)}>
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="apk-grid3">
          <div className={`apk-field ${errors.cost_min ? "has-error" : ""}`}>
            <label htmlFor="pf-min">Cost min (Lakh) *</label>
            <input id="pf-min" type="number" min="0" value={form.cost_min} onChange={(e) => set("cost_min", e.target.value)} placeholder="3" />
            {errors.cost_min && <span className="apk-err">{errors.cost_min}</span>}
          </div>
          <div className={`apk-field ${errors.cost_max ? "has-error" : ""}`}>
            <label htmlFor="pf-max">Cost max (Lakh) *</label>
            <input id="pf-max" type="number" min="0" value={form.cost_max} onChange={(e) => set("cost_max", e.target.value)} placeholder="12" />
            {errors.cost_max && <span className="apk-err">{errors.cost_max}</span>}
          </div>
          <div className="apk-field">
            <label htmlFor="pf-color">Color</label>
            <input id="pf-color" type="color" className="apk-color" value={form.color} onChange={(e) => set("color", e.target.value)} />
          </div>
        </div>

        <label className="apk-check">
          <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
          <span>Active (website e dekhabe)</span>
        </label>
      </form>
    </Modal>
  );
};

/* ============================================================
   PACKAGES TAB
   ============================================================ */
const PackagesTab = ({ notify }) => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES_FALLBACK);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | "new" | item
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(PKG_BASE);
      const d = res && res.data ? res.data : {};
      setItems(d.items || []);
      if (d.categories && d.categories.length) setCategories(d.categories);
    } catch (err) {
      notify("List load hoyni", "error");
    }
    setLoading(false);
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const onSaved = (item, isNew) => {
    if (!item) { load(); return; }
    setItems((list) => (isNew ? list.concat(item) : list.map((x) => (x.id === item.id ? item : x))));
  };

  const remove = async (p) => {
    if (!window.confirm(`"${p.title}" package ta delete korbe?`)) return;
    setBusyId(p.id);
    try {
      await apiRequest(`${PKG_BASE}/${p.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== p.id));
      notify("Deleted", "success");
    } catch (err) {
      notify("Delete hoyni", "error");
    }
    setBusyId(null);
  };

  const move = async (index, dir) => {
    const next = index + dir;
    if (next < 0 || next >= items.length) return;
    const arr = items.slice();
    const tmp = arr[index];
    arr[index] = arr[next];
    arr[next] = tmp;
    setItems(arr);
    try {
      await apiRequest(`${PKG_BASE}/reorder`, { method: "POST", body: { ids: arr.map((x) => x.id) } });
    } catch (err) {
      notify("Order save hoyni", "error");
      load();
    }
  };

  const toggleActive = async (p) => {
    setBusyId(p.id);
    const fd = new FormData();
    fd.append("title", p.title);
    fd.append("icon", p.icon);
    fd.append("category", p.category);
    fd.append("color", p.color);
    fd.append("cost_min", String(p.cost_min));
    fd.append("cost_max", String(p.cost_max));
    fd.append("is_active", p.is_active ? "0" : "1");
    try {
      const res = await apiRequest(`${PKG_BASE}/${p.id}`, { method: "PUT", body: fd });
      const item = res && res.data ? res.data.item : null;
      if (item) setItems((list) => list.map((x) => (x.id === item.id ? item : x)));
      notify("Updated", "success");
    } catch (err) {
      notify("Update hoyni", "error");
    }
    setBusyId(null);
  };

  return (
    <div className="apk-pane">
      <div className="apk-pane-head">
        <div>
          <h2>Packages</h2>
          <p>{items.length} package{items.length === 1 ? "" : "s"}</p>
        </div>
        <button type="button" className="apk-btn" onClick={() => setModal("new")}>
          <Icon name="plus" size={16} /> Add package
        </button>
      </div>

      {loading ? (
        <div className="apk-empty"><span className="apk-spin" /> Loading...</div>
      ) : items.length === 0 ? (
        <div className="apk-empty">
          <Icon name="box" size={34} />
          <h3>No package yet</h3>
          <p>"Add package" diye prothom package ta add koro.</p>
        </div>
      ) : (
        <div className="apk-table">
          {items.map((p, i) => (
            <div className={`apk-prow ${p.is_active ? "" : "is-off"}`} key={p.id}>
              <div className="apk-prow-order">
                <button type="button" className="apk-mini" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><Icon name="up" size={15} /></button>
                <button type="button" className="apk-mini" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><Icon name="down" size={15} /></button>
              </div>

              <div className="apk-thumb" style={{ "--c": p.color }}>
                {p.image_url ? <img src={p.image_url} alt="" /> : <span><Icon name="image" size={20} /></span>}
              </div>

              <div className="apk-prow-main">
                <h4>{p.title}</h4>
                <div className="apk-prow-meta">
                  <span className="apk-chip" style={{ "--c": p.color }}>{p.category_label}</span>
                  <span className="apk-cost"><Icon name="money" size={14} /> {costText(p)}</span>
                  <span className="apk-ic">icon: {p.icon}</span>
                </div>
              </div>

              <button type="button" className={`apk-toggle ${p.is_active ? "is-on" : ""}`} onClick={() => toggleActive(p)} disabled={busyId === p.id} aria-pressed={p.is_active} title="Active on/off">
                <span />
              </button>

              <div className="apk-prow-actions">
                <button type="button" className="apk-icon-btn" aria-label="Edit" onClick={() => setModal(p)}><Icon name="edit" size={17} /></button>
                <button type="button" className="apk-icon-btn apk-icon-btn--red" aria-label="Delete" disabled={busyId === p.id} onClick={() => remove(p)}><Icon name="trash" size={17} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <PackageForm
          editing={modal === "new" ? null : modal}
          categories={categories}
          onClose={() => setModal(null)}
          onSaved={onSaved}
          notify={notify}
        />
      )}
    </div>
  );
};

/* ============================================================
   QUERIES TAB
   ============================================================ */
const QueriesTab = ({ notify }) => {
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({ all: 0 });
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 });
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const searchRef = useRef(q);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`${Q_BASE}${query({ status, q: searchRef.current, page })}`);
      const d = res && res.data ? res.data : {};
      setItems(d.items || []);
      setCounts(d.counts || { all: 0 });
      setMeta(d.meta || { current_page: 1, last_page: 1 });
    } catch (err) {
      notify("Queries load hoyni", "error");
    }
    setLoading(false);
  }, [status, page, notify]);

  useEffect(() => { load(); }, [load]);

  const doSearch = (e) => {
    e.preventDefault();
    searchRef.current = q.trim();
    if (page !== 1) setPage(1);
    else load();
  };

  const setQueryStatus = async (item, newStatus) => {
    setBusyId(item.id);
    const fd = new FormData();
    fd.append("status", newStatus);
    try {
      const res = await apiRequest(`${Q_BASE}/${item.id}`, { method: "PUT", body: fd });
      const updated = res && res.data ? res.data.item : null;
      if (updated) setItems((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      if (res && res.data && res.data.counts) setCounts(res.data.counts);
      notify("Status updated", "success");
    } catch (err) {
      notify("Update hoyni", "error");
    }
    setBusyId(null);
  };

  const remove = async (item) => {
    if (!window.confirm(`${item.ref_code} query ta delete korbe?`)) return;
    setBusyId(item.id);
    try {
      const res = await apiRequest(`${Q_BASE}/${item.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== item.id));
      if (res && res.data && res.data.counts) setCounts(res.data.counts);
      notify("Deleted", "success");
    } catch (err) {
      notify("Delete hoyni", "error");
    }
    setBusyId(null);
  };

  const chips = [{ key: "", label: "All", n: counts.all }].concat(
    Q_STATUS.map((s) => ({ key: s.key, label: s.label, n: counts[s.key] || 0 }))
  );

  return (
    <div className="apk-pane">
      <div className="apk-pane-head">
        <div>
          <h2>Package queries</h2>
          <p>Website form theke asha enquiry</p>
        </div>
        <form className="apk-search" onSubmit={doSearch}>
          <Icon name="search" size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name / phone / ref" />
        </form>
      </div>

      <div className="apk-qchips">
        {chips.map((c) => (
          <button key={c.key || "all"} type="button" className={status === c.key ? "is-on" : ""} onClick={() => { setStatus(c.key); setPage(1); }}>
            {c.label} <b>{c.n}</b>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="apk-empty"><span className="apk-spin" /> Loading...</div>
      ) : items.length === 0 ? (
        <div className="apk-empty">
          <Icon name="inbox" size={34} />
          <h3>No query found</h3>
          <p>Ei filter e kono query nai.</p>
        </div>
      ) : (
        <div className="apk-qlist">
          {items.map((it) => (
            <div className={`apk-qcard ${it.status === "new" ? "is-new" : ""}`} key={it.id}>
              <div className="apk-qtop">
                <div>
                  <strong>{it.name}</strong>
                  <span className="apk-ref">{it.ref_code}</span>
                </div>
                <span className={`apk-badge apk-badge--${it.status}`}>{qStatusLabel(it.status)}</span>
              </div>

              <div className="apk-qinfo">
                <a href={`tel:${it.phone}`} className="apk-qline"><Icon name="phone" size={14} /> {it.phone}</a>
                {it.package && <span className="apk-qline"><Icon name="tag" size={14} /> {it.package}</span>}
                {it.budget && <span className="apk-qline"><Icon name="money" size={14} /> {it.budget}</span>}
                <span className="apk-qline apk-muted">{fmtDate(it.created_at)}</span>
              </div>

              {it.message && <p className="apk-qmsg">{it.message}</p>}

              <div className="apk-qfoot">
                <label className="apk-qstatus">
                  <span>Status</span>
                  <select value={it.status} disabled={busyId === it.id} onChange={(e) => setQueryStatus(it, e.target.value)}>
                    {Q_STATUS.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="apk-icon-btn apk-icon-btn--red" aria-label="Delete" disabled={busyId === it.id} onClick={() => remove(it)}>
                  <Icon name="trash" size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {meta.last_page > 1 && (
        <div className="apk-pager">
          <button type="button" className="apk-btn apk-btn--soft" disabled={meta.current_page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            <Icon name="left" size={15} /> Prev
          </button>
          <span>Page {meta.current_page} / {meta.last_page}</span>
          <button type="button" className="apk-btn apk-btn--soft" disabled={meta.current_page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>
            Next <Icon name="right" size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================
   WRAPPER (tabs)
   ============================================================ */
const TABS = [
  { key: "packages", label: "Packages", icon: "box" },
  { key: "queries", label: "Queries", icon: "inbox" },
];

const AdminPackage = () => {
  const [tab, setTab] = useState("packages");
  const [toast, setToast] = useState(null);

  const notify = useCallback((text, type = "success") => setToast({ text, type, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="apk apk-root">
      <div className="apk-switch" role="tablist" aria-label="Packages admin">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={tab === t.key ? "is-on" : ""} onClick={() => setTab(t.key)}>
            <Icon name={t.icon} size={16} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "packages" ? <PackagesTab notify={notify} /> : <QueriesTab notify={notify} />}

      {toast && (
        <div key={toast.id} className={`apk-toast apk-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} size={16} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

export default AdminPackage;
