import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/FaqAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > HOME PAGE > FAQ   (/admin/home/faq)
   Rakhbe: src/assets/Backend/Home/Faq.jsx (purono placeholder er jaygay)
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-" ar nijer "fqa-" class

   Laravel API (/api/admin/faq ...):
   GET    /                          page er lekha + categories + questions + limits
   PUT    /settings                  page er lekha (hero + "Still have questions?" box)
   POST/PUT/DELETE /categories       ... /categories/reorder
   POST/PUT/DELETE /questions        ... /questions/reorder
   ===================================================== */

const BASE = "/admin/faq";

const listApi = (name) => ({
  add: (fd) => apiRequest(`${BASE}/${name}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${name}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${name}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${name}/reorder`, { method: "POST", body: fd }),
});

const faqApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  categories: listApi("categories"),
  questions: listApi("questions"),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = { max_categories: 12, max_faqs: 200 };

const TEXT_KEYS = [
  "hero_badge", "hero_title", "hero_highlight", "hero_text",
  "cta_title", "cta_text", "cta_btn_label", "cta_btn_link", "cta_btn2_label", "cta_btn2_link",
];

/* [button lekha, link, udahoron] */
const LINK_PAIRS = [
  ["cta_btn_label", "cta_btn_link", "/contact"],
  ["cta_btn2_label", "cta_btn2_link", "/services/doctor-appointment"],
];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {});

/* Server er LINK_REGEX er motoi */
const LINK_RE = /^(\/(?!\/)\S*|#[A-Za-z0-9_-]+|https?:\/\/\S+|mailto:\S+|tel:[0-9+\-\s()]+)$/i;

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
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.01" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.4.7-1.4 2-2.8 3.3M6.3 7.7C4.4 9 3.1 10.8 2.5 12c1 1.5 4.5 6 9.5 6 1.5 0 2.8-.4 4-1" /><path d="M9.9 10a3 3 0 0 0 4.1 4.2" /></>,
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

const str = (v) => (v === null || v === undefined ? "" : String(v));

const normalizeSettings = (s) => {
  const src = s || {};
  return TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: str(src[k]) }), {});
};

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

/* =====================================================
   PAGE
   ===================================================== */
const FaqAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [faqs, setFaqs] = useState([]);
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
      const res = await faqApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setFaqs(Array.isArray(data.faqs) ? data.faqs : []);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The FAQ API is not ready on the server yet (/api/admin/faq)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  // Prottek category te koyta proshno (ei page er list theke, tai shob shomoy thik thake)
  const counts = useMemo(() => {
    const map = {};
    faqs.forEach((f) => {
      map[f.faq_category_id] = (map[f.faq_category_id] || 0) + 1;
    });
    return map;
  }, [faqs]);

  const shownCounts = useMemo(() => {
    const map = {};
    faqs.forEach((f) => {
      if (f.is_active) map[f.faq_category_id] = (map[f.faq_category_id] || 0) + 1;
    });
    return map;
  }, [faqs]);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading FAQ...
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

  return (
    <div className="bna ofa aba fqa">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} notify={notify} />

      <ListCard
        title="Categories"
        subtitle={`${categories.length} of ${limits.max_categories} used · the tabs on the left of the page. "All" is added by the website itself. A category with no shown question is hidden.`}
        icon="folder"
        red
        addLabel="Add category"
        emptyTitle="Add the first category"
        emptyText='Like "General" or "Visa & Travel". You need at least one before adding questions.'
        items={categories}
        setItems={setCategories}
        max={limits.max_categories}
        api={faqApi.categories}
        nameOf={(x) => `"${x.name}"`}
        layout="cards"
        notify={notify}
        deleteBlocked={(x) => (counts[x.id] ? `Move or delete its ${plural(counts[x.id], "question", "questions")} first` : "")}
        renderItem={(x) => {
          const total = counts[x.id] || 0;
          const shown = shownCounts[x.id] || 0;
          return (
            <div className="fqa-cat">
              <strong>{x.name}</strong>
              <small>
                {plural(total, "question", "questions")}
                {total > 0 && shown < total && ` · ${shown} shown`}
              </small>
              {x.is_active && shown === 0 && <span className="fqa-warn">Not on the website: no shown question</span>}
            </div>
          );
        }}
        renderForm={(props) => <CategoryForm {...props} />}
      />

      <QuestionsCard faqs={faqs} setFaqs={setFaqs} categories={categories} max={limits.max_faqs} notify={notify} />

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
   PAGE ER LEKHA (hero + "Still have questions?" box)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, onSaved, notify }) => {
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

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const discard = () => {
    setSettings(saved);
    setErrors({});
  };

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    LINK_PAIRS.forEach(([labelKey, linkKey, example]) => {
      const label = settings[labelKey].trim();
      const link = settings[linkKey].trim();
      if (label && !link) out[linkKey] = `Add a link for this button, like ${example}.`;
      else if (link && !LINK_RE.test(link)) out[linkKey] = "Use a page link like /contact, or a full link starting with https://";
    });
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
    try {
      const res = await faqApi.saveSettings(fd);
      onSaved(res.data);
      notify("FAQ page saved.");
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
        ) : (
          <input value={settings[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
        )}
      </Field>
    );
  };

  const linkInput = (key, label, placeholder) => (
    <Field label={label} optional error={errors[key]} hint="A page like /contact, or https://...">
      <div className="bna-icon-input">
        <Icon name="link" size={16} />
        <input value={settings[key]} maxLength={255} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} />
      </div>
    </Field>
  );

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>The top of the FAQ page and the "Still have questions?" box at the bottom.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        <section className="aba-group">
          <h4>Top of the page</h4>
          <div className="aba-hero-preview" aria-label="Top of page preview">
            <div>
              {settings.hero_badge.trim() && <span className="aba-chip">{settings.hero_badge}</span>}
              <strong>
                {settings.hero_title || "Heading"} {settings.hero_highlight.trim() && <em>{settings.hero_highlight}</em>}
              </strong>
            </div>
          </div>
          {input("hero_badge", "Small label", { max: 40, placeholder: "FAQ" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 80, placeholder: "Frequently asked", optional: false })}
            {input("hero_highlight", "Coloured words (after the heading)", { max: 60, placeholder: "questions" })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, rows: 3, placeholder: "Quick answers about treatment abroad, hospitals, visa, cost, and support..." })}
        </section>

        <section className="aba-group">
          <h4>"Still have questions?" box (bottom of the page)</h4>
          <p className="fqa-group-hint">Leave the heading, text and both buttons empty to hide this box.</p>
          {input("cta_title", "Heading", { max: 100, placeholder: "Still have questions?" })}
          {input("cta_text", "Short text", { max: 300, textarea: true, rows: 2, placeholder: "Our patient support team is ready to listen and guide you..." })}
          <div className="bna-row">
            {input("cta_btn_label", "Button 1 text", { max: 30, placeholder: "Contact Us", hint: "White button. Empty = hidden." })}
            {linkInput("cta_btn_link", "Button 1 link", "/contact")}
          </div>
          <div className="bna-row">
            {input("cta_btn2_label", "Button 2 text", { max: 30, placeholder: "Book Appointment", hint: "Outline button with a phone icon. Empty = hidden." })}
            {linkInput("cta_btn2_link", "Button 2 link", "/services/doctor-appointment")}
          </div>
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

/* =====================================================
   PROSHNO + UTTOR - filter, search, on/off, order, edit, delete
   ===================================================== */
const QuestionsCard = ({ faqs, setFaqs, categories, max, notify }) => {
  const [filterCat, setFilterCat] = useState("all");
  const [filterState, setFilterState] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);

  // Category muche gele oi filter bad
  useEffect(() => {
    if (filterCat !== "all" && !categories.some((c) => String(c.id) === filterCat)) setFilterCat("all");
  }, [categories, filterCat]);

  const catById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const q = search.trim().toLowerCase();
  const visible = faqs.filter((f) => {
    if (filterCat !== "all" && String(f.faq_category_id) !== filterCat) return false;
    if (filterState === "shown" && !f.is_active) return false;
    if (filterState === "hidden" && f.is_active) return false;
    if (q && str(f.question).toLowerCase().indexOf(q) === -1 && str(f.answer).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const filtered = filterCat !== "all" || filterState !== "all" || q !== "";
  const full = faqs.length >= max;
  const noCategory = categories.length === 0;

  // Website e prothom je proshno dekhabe (shuru te khola thake)
  const firstShown = useMemo(() => {
    const order = categories.filter((c) => c.is_active).map((c) => c.id);
    let best = null;
    faqs.forEach((f, i) => {
      if (!f.is_active) return;
      const ci = order.indexOf(f.faq_category_id);
      if (ci === -1) return;
      if (!best || ci < best.ci || (ci === best.ci && i < best.i)) best = { ci, i, id: f.id };
    });
    return best ? best.id : null;
  }, [faqs, categories]);

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await faqApi.questions.update(item.id, fd);
      setFaqs((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? "The question is now shown." : "The question is now hidden.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const reorder = async (next) => {
    const before = faqs;
    setFaqs(next);
    try {
      const res = await faqApi.questions.reorder(idsForm(next));
      if (res && Array.isArray(res.data)) setFaqs(res.data);
    } catch (err) {
      setFaqs(before);
      notify(errorText(err), "error");
    }
  };

  // Filter kora list e pasher proshno-r sathe jayga bodlay
  const move = (f, dir) => {
    const i = visible.findIndex((x) => x.id === f.id);
    const other = visible[i + dir];
    if (!other) return;
    const from = faqs.findIndex((x) => x.id === f.id);
    const to = faqs.findIndex((x) => x.id === other.id);
    const next = faqs.slice();
    next[from] = other;
    next[to] = f;
    reorder(next);
  };

  const dropOn = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const from = faqs.findIndex((x) => x.id === dragId);
    const to = faqs.findIndex((x) => x.id === targetId);
    setDragId(null);
    if (from === -1 || to === -1) return undefined;
    reorder(moveItem(faqs, from, to));
    return undefined;
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await faqApi.questions.remove(item.id);
      setFaqs((l) => l.filter((x) => x.id !== item.id));
      notify("Question deleted.");
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const onSaved = (item, isNew) => {
    setFaqs((l) => (isNew ? l.concat(item) : l.map((x) => (x.id === item.id ? item : x))));
    setForm(null);
    notify(isNew ? "Question added." : "Saved.");
  };

  const resetFilters = () => {
    setFilterCat("all");
    setFilterState("all");
    setSearch("");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="help" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Questions & answers</h3>
          <p>
            {faqs.length} of {max} used · on the website they are grouped by category, in this order. The first shown question is open when the page loads.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setForm("new")} disabled={full || noCategory} title={noCategory ? "Add a category first" : ""}>
          <Icon name="plus" /> Add question
        </button>
      </header>

      <div className="bna-card-body fqa-questions">
        {noCategory && (
          <p className="bna-hint aba-hint">
            <Icon name="alert" size={16} /> Add a category above first. Every question belongs to one category.
          </p>
        )}

        {!noCategory && faqs.length === 0 && (
          <button type="button" className="bna-drop aba-empty" onClick={() => setForm("new")}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>Add the first question</strong>
            <small>Like "Do you help with the medical visa?"</small>
          </button>
        )}

        {faqs.length > 0 && (
          <>
            <div className="fqa-toolbar">
              <div className="ofa-search">
                <Icon name="search" size={16} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions and answers" aria-label="Search questions" />
                {search && (
                  <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                    <Icon name="close" size={14} />
                  </button>
                )}
              </div>
              <select className="fqa-select" value={filterCat} onChange={(e) => setFilterCat(e.target.value)} aria-label="Filter by category">
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select className="fqa-select" value={filterState} onChange={(e) => setFilterState(e.target.value)} aria-label="Filter by shown or hidden">
                <option value="all">Shown and hidden</option>
                <option value="shown">Shown only</option>
                <option value="hidden">Hidden only</option>
              </select>
              {filtered && (
                <span className="fqa-found">
                  {plural(visible.length, "question", "questions")} found
                  <button type="button" className="aba-link-btn" onClick={resetFilters}>
                    Clear
                  </button>
                </span>
              )}
            </div>

            {visible.length > 1 && (
              <p className="bna-hint aba-hint">
                <Icon name="grip" size={16} /> Drag or use the arrows to change the order{filtered ? " (moves inside this filtered list)" : ""}.
              </p>
            )}

            {visible.length === 0 ? (
              <p className="fqa-none">No questions match this filter.</p>
            ) : (
              <div className="aba-items aba-items--list">
                {visible.map((f, i) => {
                  const cat = catById[f.faq_category_id];
                  const catOff = cat && !cat.is_active;
                  return (
                    <article
                      key={f.id}
                      className={`aba-item ${f.is_active && !catOff ? "" : "is-off"} ${dragId === f.id ? "is-dragging" : ""}`}
                      draggable
                      onDragStart={() => setDragId(f.id)}
                      onDragEnd={() => setDragId(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => dropOn(f.id)}
                    >
                      <div className="aba-item-main">
                        <span className="aba-no">{i + 1}</span>
                        <div className="fqa-q">
                          <strong>{f.question}</strong>
                          <p>{f.answer}</p>
                          <div className="fqa-tags">
                            <span className="fqa-tag">{cat ? cat.name : "No category"}</span>
                            {catOff && (
                              <span className="fqa-tag fqa-tag--off">
                                <Icon name="eyeOff" size={12} /> Category hidden
                              </span>
                            )}
                            {f.id === firstShown && <span className="fqa-tag fqa-tag--open">Open on page load</span>}
                          </div>
                        </div>
                        {busyId === f.id && (
                          <span className="aba-busy">
                            <span className="bna-spinner" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="aba-tools">
                        <label className="bna-switch" title={f.is_active ? "Hide" : "Show"}>
                          <input type="checkbox" checked={f.is_active} disabled={busyId === f.id} onChange={() => toggle(f)} />
                          <span aria-hidden="true" />
                        </label>
                        <div className="bna-tools">
                          <button type="button" onClick={() => move(f, -1)} disabled={i === 0} aria-label="Move up" title="Move up">
                            <Icon name="up" size={16} />
                          </button>
                          <button type="button" onClick={() => move(f, 1)} disabled={i === visible.length - 1} aria-label="Move down" title="Move down">
                            <Icon name="down" size={16} />
                          </button>
                          <button type="button" onClick={() => setForm(f)} aria-label="Edit" title="Edit">
                            <Icon name="edit" size={16} />
                          </button>
                          <button type="button" className="is-danger" onClick={() => setDeleting(f)} aria-label="Delete" title="Delete">
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {form && (
        <QuestionForm
          item={form === "new" ? null : form}
          api={faqApi.questions}
          categories={categories}
          defaultCategory={filterCat !== "all" ? Number(filterCat) : categories.length ? categories[0].id : ""}
          onClose={() => setForm(null)}
          onSaved={onSaved}
        />
      )}

      {deleting && (
        <Modal title="Delete this question?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              <strong>"{deleting.question}"</strong> will be removed from the website. This cannot be undone. To hide it for now, turn its switch off instead.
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

/* =====================================================
   LIST CARD (category) - on/off, order, edit, delete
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

/* ---------- Category form ---------- */
const CategoryForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item ? { name: item.name, is_active: item.is_active } : { name: "", is_active: true },
    check: (v) => {
      const out = {};
      const name = v.name.trim();
      if (!name) out.name = 'Write the category name, like "Visa & Travel".';
      else if (name.toLowerCase() === "all") out.name = '"All" is added on the website by itself. Use another name.';
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a category" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add category">
      <Field label="Name" error={f.errors.name} hint="Shown as a tab on the left of the FAQ page, and as a small tag under each answer.">
        <input value={f.form.name} maxLength={40} onChange={(e) => f.set("name", e.target.value)} placeholder="Visa & Travel" autoFocus />
      </Field>
    </FormShell>
  );
};

/* ---------- Question form ---------- */
const QuestionForm = ({ item, api, categories, defaultCategory, onClose, onSaved }) => {
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: item
      ? { faq_category_id: String(item.faq_category_id), question: item.question, answer: str(item.answer), is_active: item.is_active }
      : { faq_category_id: str(defaultCategory), question: "", answer: "", is_active: true },
    check: (v) => {
      const out = {};
      if (!v.faq_category_id) out.faq_category_id = "Choose a category.";
      if (!v.question.trim()) out.question = "Write the question.";
      if (!v.answer.trim()) out.answer = "Write the answer.";
      return out;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("faq_category_id", v.faq_category_id);
      fd.append("question", v.question.trim());
      fd.append("answer", v.answer.trim());
      return fd;
    },
  });

  return (
    <FormShell title={f.isNew ? "Add a question" : "Edit question"} f={f} onClose={onClose} submitLabel="Add question">
      <Field label="Category" error={f.errors.faq_category_id}>
        <select className="fqa-select fqa-select--full" value={f.form.faq_category_id} onChange={(e) => f.set("faq_category_id", e.target.value)}>
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
              {c.is_active ? "" : " (hidden)"}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Question" error={f.errors.question}>
        <input value={f.form.question} maxLength={200} onChange={(e) => f.set("question", e.target.value)} placeholder="Do you help with the medical visa?" autoFocus />
        <small className="bna-count">{f.form.question.length}/200</small>
      </Field>
      <Field label="Answer" error={f.errors.answer}>
        <textarea rows={6} maxLength={2000} value={f.form.answer} onChange={(e) => f.set("answer", e.target.value)} placeholder="Yes. We help you prepare the required documents..." />
        <small className="bna-count">{f.form.answer.length}/2000</small>
      </Field>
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

export default FaqAdmin;