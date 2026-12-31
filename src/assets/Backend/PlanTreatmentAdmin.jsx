import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/AdminTeleConsulation.css";
import "../Backend/Css/TeleAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   PLAN TREATMENT (page content) ADMIN
   Rakhbe: tomar admin route e <PlanTreatmentAdmin />
   Manage kore: page text (settings) + Departments + Countries + Hospitals + Doctors
   API: /api/admin/treatment-plan ...   (TeleConsultationAdmin er moto, apiRequest token nijei dey)
   ===================================================== */

const BASE = "/admin/treatment-plan";

const listApi = (type) => ({
  add: (fd) => apiRequest(`${BASE}/${type}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${type}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${type}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${type}/reorder`, { method: "POST", body: fd }),
});

const contentApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  departments: listApi("departments"),
  countries: listApi("countries"),
  hospitals: listApi("hospitals"),
  doctors: listApi("doctors"),
};

const DEPT_ICONS = ["heart", "bone", "brain", "ribbon", "stomach", "kidney", "baby", "eye", "ear", "pulse", "plus"];
const TRUST_ICONS = ["shield", "clock", "users", "plane", "heart", "check"];
const IMAGE_MAX_KB = 4096;
const HOSPITAL_IMG = { min_width: 500, min_height: 350 };

/* ---------------------------- ICONS ---------------------------- */
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

const paths = {
  heart: <><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></>,
  brain: <><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z" /></>,
  ribbon: <><path d="M12 3a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4z" /><path d="M10 13l-4 8 3-1 1.5 2.5L13 15M14 13l4 8-3-1-1.5 2.5L11 15" /></>,
  bone: <path d="M7 4.5a2.5 2.5 0 0 0-2.4 3.2A2.5 2.5 0 0 0 5.8 12L12 18.2a2.5 2.5 0 0 0 4.3 1.2 2.5 2.5 0 0 0 3.2-2.4 2.5 2.5 0 0 0-1.2-4.3L12 6.4A2.5 2.5 0 0 0 7 4.5z" />,
  kidney: <><path d="M9 4C5.5 4 4 7 4 11s1.5 8 5 8c2 0 3-1.5 3-3.5 0-1.5-1-2.5-1-4.5s1-3 1-4.5C12 5 11 4 9 4z" /><path d="M15 4c3.5 0 5 3 5 7s-1.5 8-5 8" /></>,
  stomach: <path d="M9 3v4a3 3 0 0 1-3 3 3 3 0 0 0-3 3v1a7 7 0 0 0 7 7h2a7 7 0 0 0 7-7v-3a4 4 0 0 0-4-4h-1a2 2 0 0 1-2-2V3" />,
  baby: <><circle cx="12" cy="8" r="4" /><path d="M6 21c0-3.3 2.7-6 6-6s6 2.7 6 6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  ear: <><path d="M6 9a6 6 0 0 1 12 0c0 3-2 4-3 5.5S14 18 12 19.5a3 3 0 0 1-4.5-1.5" /></>,
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  plus: <path d="M12 5v14M5 12h14" />,
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  doctor: <><circle cx="12" cy="7" r="4" /><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus2: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  money: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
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
  return keys.length ? fe[keys[0]] : (err && err.message) || "Something went wrong.";
};
const str = (v) => (v === null || v === undefined ? "" : String(v));
const money = (n) => "৳" + Number(n || 0).toLocaleString("en-IN");
const sizeText = (kb) => (kb >= 1024 ? `${Math.round(kb / 1024)} MB` : `${kb} KB`);

const readImageSize = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { resolve({ width: 0, height: 0 }); URL.revokeObjectURL(url); };
    img.src = url;
  });

const checkImage = async (file, rules) => {
  if (!/^image\/(jpe?g|pjpeg|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP photo.";
  if (file.size > rules.maxKb * 1024) return `The photo must be ${sizeText(rules.maxKb)} or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < rules.minW || height < rules.minH) return `This photo is ${width} x ${height} px. Use at least ${rules.minW} x ${rules.minH} px.`;
  return "";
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

/* =====================================================
   PAGE
   ===================================================== */
const PlanTreatmentAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [countries, setCountries] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = (text, type = "success") => setToast({ text, type, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await contentApi.get();
      const data = (res && res.data) || {};
      setSettings(data.settings || {});
      setDepartments(Array.isArray(data.departments) ? data.departments : []);
      setCountries(Array.isArray(data.countries) ? data.countries : []);
      setHospitals(Array.isArray(data.hospitals) ? data.hospitals : []);
      setDoctors(Array.isArray(data.doctors) ? data.doctors : []);
    } catch (err) {
      if (err && err.status === 401) setLoadError("Session shesh. Abar login koro.");
      else setLoadError(err && err.status === 404 ? "Treatment Plan content API ready na (/api/admin/treatment-plan)." : errorText(err));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* dropdown options (current state theke) */
  const countryOptions = useMemo(() => countries.map((c) => ({ slug: c.slug, name: c.name })), [countries]);
  const deptOptions = useMemo(() => departments.map((d) => ({ slug: d.slug, name: d.name })), [departments]);
  const hospitalOptions = useMemo(() => hospitals.map((h) => ({ slug: h.slug, name: h.name, country_slug: h.country_slug, depts: h.depts || [] })), [hospitals]);
  const deptName = (slug) => { const d = departments.find((x) => x.slug === slug); return d ? d.name : slug; };
  const countryName = (slug) => { const c = countries.find((x) => x.slug === slug); return c ? c.name : slug; };
  const hospitalName = (slug) => { const h = hospitals.find((x) => x.slug === slug); return h ? h.name : slug; };

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Treatment Plan...
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="bna-banner bna-banner--error" role="alert">
        <Icon name="alert" />
        <span>{loadError}</span>
        <button type="button" onClick={load}>Try again</button>
      </div>
    );
  }

  return (
    <div className="bna ofa aba mca tca">
      <SettingsCard settings={settings} onSaved={setSettings} notify={notify} />

      {/* ---------- DEPARTMENTS ---------- */}
      <ListCard
        title="Departments"
        subtitle={`${departments.length} total · treatment categories patient prothom step e dekhe.`}
        icon="heart" red
        addLabel="Add department"
        emptyTitle="Add the first department"
        emptyText='Like "Cardiology".'
        items={departments} setItems={setDepartments} api={contentApi.departments}
        nameOf={(x) => `"${x.name}"`} layout="list" notify={notify}
        renderItem={(x) => (
          <div className="mca-item">
            <span className="ofa-icon"><Icon name={x.icon || "plus"} size={18} /></span>
            <div>
              <strong>{x.name} <small className="tca-muted">· {x.sub}</small></strong>
              <p>{money(x.cost_min)} – {money(x.cost_max)}{(x.examples || []).length ? ` · ${x.examples.join(", ")}` : ""}</p>
            </div>
          </div>
        )}
        renderForm={(props) => <DepartmentForm {...props} />}
      />

      {/* ---------- COUNTRIES ---------- */}
      <ListCard
        title="Countries"
        subtitle={`${countries.length} total · patient 2nd step e kon desh bachbe.`}
        icon="globe"
        addLabel="Add country"
        emptyTitle="Add the first country"
        emptyText='Like "India".'
        items={countries} setItems={setCountries} api={contentApi.countries}
        nameOf={(x) => `"${x.name}"`} layout="list" notify={notify}
        renderItem={(x) => (
          <div className="mca-item">
            <span className="ofa-icon">{x.flag || <Icon name="globe" size={18} />}</span>
            <div>
              <strong>{x.name} <small className="tca-muted">· cost x{x.factor}</small></strong>
              <p>{x.note || ""}{x.flight ? ` · ${x.flight}` : ""}{x.visa ? ` · visa ${x.visa}` : ""}</p>
            </div>
          </div>
        )}
        renderForm={(props) => <CountryForm {...props} />}
      />

      {/* ---------- HOSPITALS ---------- */}
      <ListCard
        title="Hospitals"
        subtitle={`${hospitals.length} total · kon department gula ei hospital e ache, oita bachte hobe.`}
        icon="hospital"
        addLabel="Add hospital"
        emptyTitle="Add the first hospital"
        emptyText='Like "Apollo Hospitals".'
        items={hospitals} setItems={setHospitals} api={contentApi.hospitals}
        nameOf={(x) => `"${x.name}"`} layout="list" notify={notify}
        renderItem={(x) => (
          <div className="tca-step">
            <span className="tca-step-pic">{x.image_url ? <img src={x.image_url} alt="" /> : <Icon name="hospital" size={22} />}</span>
            <div className="mca-faq">
              <strong>{x.name}</strong>
              <p>{x.city ? `${x.city}, ` : ""}{countryName(x.country_slug)} · ⭐ {x.rating} · {x.beds} beds · cost x{x.factor}</p>
              <small className="tca-muted">{(x.depts || []).map(deptName).join(", ") || "No department selected!"}</small>
            </div>
          </div>
        )}
        renderForm={(props) => <HospitalForm {...props} countryOptions={countryOptions} deptOptions={deptOptions} />}
      />

      {/* ---------- DOCTORS ---------- */}
      <ListCard
        title="Doctors"
        subtitle={`${doctors.length} total · kon hospital + department e ache seta bachte hobe.`}
        icon="doctor"
        addLabel="Add doctor"
        emptyTitle="Add the first doctor"
        emptyText='Like "Dr. Balbir Singh".'
        items={doctors} setItems={setDoctors} api={contentApi.doctors}
        nameOf={(x) => `"${x.name}"`} layout="list" notify={notify}
        renderItem={(x) => (
          <div className="mca-faq">
            <strong>{x.name} <small className="tca-muted">· {money(x.fee)}</small></strong>
            <p>{x.title}</p>
            <small className="tca-muted">{hospitalName(x.hospital_slug)} · {deptName(x.dept_slug)} · {x.experience}+ yrs · {(x.languages || []).join(", ")}</small>
          </div>
        )}
        renderForm={(props) => <DoctorForm {...props} hospitalOptions={hospitalOptions} deptOptions={deptOptions} />}
      />

      {toast && (
        <div key={toast.id} className={`bna-toast bna-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} /> {toast.text}
        </div>
      )}
    </div>
  );
};

/* =====================================================
   SETTINGS (page text + trust + contact)
   ===================================================== */
const TEXT_KEYS = ["hero_eyebrow", "hero_title", "hero_highlight", "hero_text", "contact_phone", "contact_phone_link", "contact_whatsapp", "notice_title", "notice_text"];

const SettingsCard = ({ settings, onSaved, notify }) => {
  const build = (s) => {
    const o = {};
    TEXT_KEYS.forEach((k) => { o[k] = str(s[k]); });
    o.hero_points = Array.isArray(s.hero_points) ? s.hero_points.map(str) : [];
    o.trust = Array.isArray(s.trust) ? s.trust.map((t) => ({ icon: t.icon || "shield", title: str(t.title), text: str(t.text) })) : [];
    return o;
  };
  const [form, setForm] = useState(() => build(settings || {}));
  const [saved, setSaved] = useState(() => build(settings || {}));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const discard = () => { setForm(saved); setErrors({}); };

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.hero_title.trim()) { setErrors({ hero_title: "Write the main heading." }); notify("Please fix the marked fields.", "error"); return; }
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    TEXT_KEYS.forEach((k) => fd.append(k, form[k].trim()));
    fd.append("hero_points", JSON.stringify(form.hero_points.map((x) => x.trim()).filter(Boolean)));
    fd.append("trust", JSON.stringify(form.trust.filter((t) => t.title.trim())));
    try {
      const res = await contentApi.saveSettings(fd);
      const next = build(res.data);
      setForm(next);
      setSaved(next);
      onSaved(res.data);
      notify("Page text saved.");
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
        {o.textarea
          ? <textarea rows={o.rows || 3} value={form[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />
          : <input value={form[key]} maxLength={o.max} onChange={(e) => set(key, e.target.value)} placeholder={o.placeholder} />}
      </Field>
    );
  };

  /* trust editor */
  const setTrust = (i, key, value) => setForm((f) => ({ ...f, trust: f.trust.map((t, j) => (j === i ? { ...t, [key]: value } : t)) }));
  const addTrust = () => setForm((f) => (f.trust.length >= 6 ? f : { ...f, trust: f.trust.concat({ icon: "shield", title: "", text: "" }) }));
  const removeTrust = (i) => setForm((f) => ({ ...f, trust: f.trust.filter((_, j) => j !== i) }));

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon"><Icon name="text" size={22} /></span>
        <div className="bna-card-title">
          <h3>Page text & contact</h3>
          <p>Top of the page, contact number, the cost notice, and the trust boxes at the bottom.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        <section className="aba-group">
          <h4>Top of the page</h4>
          {input("hero_eyebrow", "Small line above heading", { max: 150, placeholder: "Free treatment planning" })}
          <div className="bna-row">
            {input("hero_title", "Heading", { max: 150, placeholder: "Plan your treatment", optional: false })}
            {input("hero_highlight", "Coloured words", { max: 80, placeholder: "in 4 easy steps" })}
          </div>
          {input("hero_text", "Short text", { max: 600, textarea: true, rows: 3, placeholder: "Choose your treatment, country, hospital..." })}
          <Field label="Check points" optional hint="Small ticks under the text. Up to 5. Press Enter to add.">
            <ChipList items={form.hero_points} onChange={(v) => set("hero_points", v)} max={5} maxLength={60} placeholder="e.g. No fees for planning" />
          </Field>
        </section>

        <section className="aba-group">
          <h4>Contact (help box)</h4>
          <div className="bna-row">
            {input("contact_phone", "Phone (shown)", { max: 40, placeholder: "+880 1XXX-XXXXXX" })}
            {input("contact_phone_link", "Phone link", { max: 60, placeholder: "tel:+8801XXXXXXXXX" })}
          </div>
          {input("contact_whatsapp", "WhatsApp link", { max: 120, placeholder: "https://wa.me/8801XXXXXXXXX" })}
        </section>

        <section className="aba-group">
          <h4>Cost notice message</h4>
          <p className="mca-group-hint">Estimate er niche ar form submit korar por ei message dekhabe.</p>
          {input("notice_title", "Title", { max: 120, placeholder: "This is an estimated cost only" })}
          {input("notice_text", "Text", { max: 800, textarea: true, rows: 3, placeholder: "The final cost can go up or down..." })}
        </section>

        <section className="aba-group">
          <h4>Trust boxes (bottom of page)</h4>
          <p className="mca-group-hint">Niche 4 ta choto box. Up to 6.</p>
          <div className="aba-items aba-items--list">
            {form.trust.map((t, i) => (
              <div className="aba-item" key={i}>
                <div className="aba-item-main" style={{ gap: 12, flexWrap: "wrap" }}>
                  <select value={t.icon} onChange={(e) => setTrust(i, "icon", e.target.value)} aria-label="Icon" style={{ maxWidth: 120 }}>
                    {TRUST_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <input value={t.title} maxLength={40} onChange={(e) => setTrust(i, "title", e.target.value)} placeholder="Title (e.g. Trusted hospitals)" style={{ flex: 1, minWidth: 160 }} />
                  <input value={t.text} maxLength={60} onChange={(e) => setTrust(i, "text", e.target.value)} placeholder="Short text" style={{ flex: 1, minWidth: 160 }} />
                </div>
                <div className="aba-tools">
                  <div className="bna-tools">
                    <button type="button" className="is-danger" onClick={() => removeTrust(i)} aria-label="Remove"><Icon name="trash" size={16} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {form.trust.length < 6 && (
            <button type="button" className="bna-btn bna-btn--ghost" onClick={addTrust} style={{ marginTop: 10 }}>
              <Icon name="plus2" /> Add trust box
            </button>
          )}
        </section>
      </div>

      <div className={`bna-savebar ${dirty ? "is-dirty" : ""}`}>
        <span>{dirty ? <><i className="bna-dot" aria-hidden="true" /> You have unsaved changes</> : <><Icon name="check" size={16} /> All changes saved</>}</span>
        <div>
          <button type="button" className="bna-btn bna-btn--ghost" onClick={discard} disabled={!dirty || saving}>Discard</button>
          <button type="submit" className="bna-btn" disabled={!dirty || saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />} Save page
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   LIST CARD (generic — toggle, reorder, edit, delete)
   ===================================================== */
const ListCard = ({ title, subtitle, icon, red, addLabel, emptyTitle, emptyText, items, setItems, api, nameOf, layout, notify, renderItem, renderForm }) => {
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await api.update(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `${nameOf(item)} is now shown.` : `${nameOf(item)} is now hidden.`);
    } catch (err) { notify(errorText(err), "error"); }
    setBusyId(null);
  };

  const reorder = async (next) => {
    const before = items;
    setItems(next);
    try {
      const res = await api.reorder(idsForm(next));
      if (res && Array.isArray(res.data)) setItems(res.data);
    } catch (err) { setItems(before); notify(errorText(err), "error"); }
  };
  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    reorder(moveItem(items, index, to));
  };
  const dropOn = (targetId) => {
    if (!dragId || dragId === targetId) { setDragId(null); return; }
    const from = items.findIndex((x) => x.id === dragId);
    const to = items.findIndex((x) => x.id === targetId);
    setDragId(null);
    reorder(moveItem(items, from, to));
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await api.remove(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify(`${nameOf(item)} deleted.`);
    } catch (err) { notify(errorText(err), "error"); }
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
        <span className={`bna-card-icon ${red ? "bna-card-icon--red" : ""}`}><Icon name={icon} size={22} /></span>
        <div className="bna-card-title">
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setForm("new")}>
          <Icon name="plus2" /> {addLabel}
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 1 && (
          <p className="bna-hint aba-hint"><Icon name="grip" size={16} /> Drag or use the arrows to change the order.</p>
        )}
        {items.length === 0 && (
          <button type="button" className="bna-drop aba-empty" onClick={() => setForm("new")}>
            <span><Icon name="plus2" size={26} /></span>
            <strong>{emptyTitle}</strong>
            <small>{emptyText}</small>
          </button>
        )}

        <div className={`aba-items aba-items--${layout}`}>
          {items.map((x, i) => (
            <article key={x.id} className={`aba-item ${x.is_active ? "" : "is-off"} ${dragId === x.id ? "is-dragging" : ""}`}
              draggable onDragStart={() => setDragId(x.id)} onDragEnd={() => setDragId(null)}
              onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(x.id)}>
              <div className="aba-item-main">
                <span className="aba-no">{i + 1}</span>
                {renderItem(x)}
                {busyId === x.id && <span className="aba-busy"><span className="bna-spinner" aria-hidden="true" /></span>}
              </div>
              <div className="aba-tools">
                <label className="bna-switch" title={x.is_active ? "Hide" : "Show"}>
                  <input type="checkbox" checked={x.is_active} disabled={busyId === x.id} onChange={() => toggle(x)} />
                  <span aria-hidden="true" />
                </label>
                <div className="bna-tools">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><Icon name="up" size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><Icon name="down" size={16} /></button>
                  <button type="button" onClick={() => setForm(x)} aria-label="Edit"><Icon name="edit" size={16} /></button>
                  <button type="button" className="is-danger" onClick={() => setDeleting(x)} aria-label="Delete"><Icon name="trash" size={16} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {form && renderForm({ item: form === "new" ? null : form, api, onClose: () => setForm(null), onSaved })}

      {deleting && (
        <Modal title="Delete this item?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p><strong>{nameOf(deleting)}</strong> will be removed. This cannot be undone. To hide it for now, turn its switch off instead.</p>
            <div className="bna-modal-foot">
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="bna-btn bna-btn--red" onClick={confirmDelete} disabled={busyId === deleting.id}>
                {busyId === deleting.id ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="trash" />} Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
};

/* shared form logic */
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
    if (Object.keys(local).length) { setErrors(local); return; }
    setSaving(true);
    setErrors({});
    const fd = toForm(form);
    fd.append("is_active", form.is_active ? "1" : "0");
    try {
      const res = isNew ? await api.add(fd) : await api.update(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: errorText(er) });
    }
    setSaving(false);
  };

  return { isNew, form, set, errors, saving, submit };
};

const FormShell = ({ title, f, onClose, submitLabel, children }) => (
  <Modal title={title} onClose={f.saving ? () => {} : onClose} wide>
    <form className="ofa-form" onSubmit={f.submit} noValidate>
      {f.errors.form && <div className="bna-banner bna-banner--error" role="alert"><Icon name="alert" /> <span>{f.errors.form}</span></div>}
      {children}
      <label className="ofa-active">
        <span className="bna-switch">
          <input type="checkbox" checked={f.form.is_active} onChange={(e) => f.set("is_active", e.target.checked)} />
          <span aria-hidden="true" />
        </span>
        Show on the website
      </label>
      <div className="bna-modal-foot">
        <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={f.saving}>Cancel</button>
        <button type="submit" className="bna-btn" disabled={f.saving}>
          {f.saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />} {f.isNew ? submitLabel : "Save changes"}
        </button>
      </div>
    </form>
  </Modal>
);

/* ---------- Department form ---------- */
const DepartmentForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item, api, onSaved,
    initial: item
      ? { name: item.name, sub: str(item.sub), icon: item.icon || "plus", examples: item.examples || [], cost_min: str(item.cost_min), cost_max: str(item.cost_max), is_active: item.is_active }
      : { name: "", sub: "", icon: "heart", examples: [], cost_min: "", cost_max: "", is_active: true },
    check: (v) => { const o = {}; if (!v.name.trim()) o.name = "Write a name, like Cardiology."; return o; },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      fd.append("sub", v.sub.trim());
      fd.append("icon", v.icon);
      fd.append("examples", JSON.stringify(v.examples));
      fd.append("cost_min", v.cost_min || 0);
      fd.append("cost_max", v.cost_max || 0);
      return fd;
    },
  });
  return (
    <FormShell title={f.isNew ? "Add a department" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add department">
      <div className="bna-row">
        <Field label="Name" error={f.errors.name}>
          <input value={f.form.name} maxLength={120} onChange={(e) => f.set("name", e.target.value)} placeholder="Cardiology" autoFocus />
        </Field>
        <Field label="Sub-title" optional error={f.errors.sub}>
          <input value={f.form.sub} maxLength={120} onChange={(e) => f.set("sub", e.target.value)} placeholder="Heart care" />
        </Field>
      </div>
      <div className="bna-row">
        <Field label="Cost min (BDT)" optional error={f.errors.cost_min}>
          <input type="number" min="0" value={f.form.cost_min} onChange={(e) => f.set("cost_min", e.target.value)} placeholder="400000" />
        </Field>
        <Field label="Cost max (BDT)" optional error={f.errors.cost_max}>
          <input type="number" min="0" value={f.form.cost_max} onChange={(e) => f.set("cost_max", e.target.value)} placeholder="1500000" />
        </Field>
      </div>
      <Field label="Example treatments" optional hint="Press Enter to add.">
        <ChipList items={f.form.examples} onChange={(v) => f.set("examples", v)} max={8} maxLength={60} placeholder="e.g. Angioplasty" />
      </Field>
      <IconPicker icons={DEPT_ICONS} value={f.form.icon} onChange={(v) => f.set("icon", v)} />
    </FormShell>
  );
};

/* ---------- Country form ---------- */
const CountryForm = ({ item, api, onClose, onSaved }) => {
  const f = useItemForm({
    item, api, onSaved,
    initial: item
      ? { name: item.name, code: str(item.code), flag: str(item.flag), note: str(item.note), flight: str(item.flight), visa: str(item.visa), factor: str(item.factor), is_active: item.is_active }
      : { name: "", code: "", flag: "", note: "", flight: "", visa: "", factor: "1", is_active: true },
    check: (v) => { const o = {}; if (!v.name.trim()) o.name = "Write a country name."; return o; },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      fd.append("code", v.code.trim().toLowerCase());
      fd.append("flag", v.flag.trim());
      fd.append("note", v.note.trim());
      fd.append("flight", v.flight.trim());
      fd.append("visa", v.visa.trim());
      fd.append("factor", v.factor || 1);
      return fd;
    },
  });
  return (
    <FormShell title={f.isNew ? "Add a country" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add country">
      <div className="bna-row">
        <Field label="Name" error={f.errors.name}>
          <input value={f.form.name} maxLength={120} onChange={(e) => f.set("name", e.target.value)} placeholder="India" autoFocus />
        </Field>
        <Field label="Flag code" optional hint="2 letters: in, th, my, sg" error={f.errors.code}>
          <input value={f.form.code} maxLength={8} onChange={(e) => f.set("code", e.target.value)} placeholder="in" />
        </Field>
      </div>
      <div className="bna-row">
        <Field label="Flag emoji" optional error={f.errors.flag}>
          <input value={f.form.flag} maxLength={16} onChange={(e) => f.set("flag", e.target.value)} placeholder="🇮🇳" />
        </Field>
        <Field label="Cost factor" optional hint="India = 1, beshi hole beshi dam" error={f.errors.factor}>
          <input type="number" step="0.05" min="0" value={f.form.factor} onChange={(e) => f.set("factor", e.target.value)} placeholder="1" />
        </Field>
      </div>
      <Field label="Note" optional error={f.errors.note}>
        <input value={f.form.note} maxLength={150} onChange={(e) => f.set("note", e.target.value)} placeholder="Most popular for Bangladeshi patients" />
      </Field>
      <div className="bna-row">
        <Field label="Flight" optional error={f.errors.flight}>
          <input value={f.form.flight} maxLength={60} onChange={(e) => f.set("flight", e.target.value)} placeholder="1–3 hrs flight" />
        </Field>
        <Field label="Visa" optional error={f.errors.visa}>
          <input value={f.form.visa} maxLength={60} onChange={(e) => f.set("visa", e.target.value)} placeholder="in 3–7 days" />
        </Field>
      </div>
    </FormShell>
  );
};

/* ---------- Hospital form ---------- */
const HospitalForm = ({ item, api, onClose, onSaved, countryOptions, deptOptions }) => {
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [imgError, setImgError] = useState("");

  const f = useItemForm({
    item, api, onSaved,
    initial: item
      ? { name: item.name, city: str(item.city), country_slug: str(item.country_slug), depts: item.depts || [], rating: str(item.rating), beds: str(item.beds), factor: str(item.factor), is_active: item.is_active }
      : { name: "", city: "", country_slug: (countryOptions[0] && countryOptions[0].slug) || "", depts: [], rating: "", beds: "", factor: "1", is_active: true },
    check: (v) => {
      const o = {};
      if (!v.name.trim()) o.name = "Write the hospital name.";
      if (!v.country_slug) o.country_slug = "Choose a country.";
      if (!v.depts.length) o.depts = "Choose at least one department.";
      return o;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      fd.append("city", v.city.trim());
      fd.append("country_slug", v.country_slug);
      fd.append("depts", JSON.stringify(v.depts));
      fd.append("rating", v.rating || 0);
      fd.append("beds", v.beds || 0);
      fd.append("factor", v.factor || 1);
      if (file) fd.append("image", file);
      else if (removed) fd.append("remove_image", "1");
      return fd;
    },
  });

  const toggleDept = (slug) => {
    const has = f.form.depts.includes(slug);
    f.set("depts", has ? f.form.depts.filter((x) => x !== slug) : f.form.depts.concat(slug));
  };

  const pick = async (picked) => {
    if (!picked) return;
    const problem = await checkImage(picked, { maxKb: IMAGE_MAX_KB, minW: HOSPITAL_IMG.min_width, minH: HOSPITAL_IMG.min_height });
    setImgError(problem);
    if (!problem) { setFile(picked); setRemoved(false); }
  };

  return (
    <FormShell title={f.isNew ? "Add a hospital" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add hospital">
      <Field label="Name" error={f.errors.name}>
        <input value={f.form.name} maxLength={160} onChange={(e) => f.set("name", e.target.value)} placeholder="Apollo Hospitals" autoFocus />
      </Field>
      <div className="bna-row">
        <Field label="City" optional error={f.errors.city}>
          <input value={f.form.city} maxLength={120} onChange={(e) => f.set("city", e.target.value)} placeholder="Chennai" />
        </Field>
        <Field label="Country" error={f.errors.country_slug}>
          <select value={f.form.country_slug} onChange={(e) => f.set("country_slug", e.target.value)}>
            <option value="">Select country</option>
            {countryOptions.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Departments (ei hospital e ja ache)" error={f.errors.depts} hint="Patient jei department bachbe, shei hospital-i dekhabe.">
        <div className="ofa-icons" role="group" aria-label="Departments">
          {deptOptions.map((d) => (
            <button key={d.slug} type="button" className={f.form.depts.includes(d.slug) ? "is-active" : ""} onClick={() => toggleDept(d.slug)}>
              <Icon name="check" size={14} />
              <small>{d.name}</small>
            </button>
          ))}
        </div>
      </Field>
      <div className="bna-row">
        <Field label="Rating (0-5)" optional error={f.errors.rating}>
          <input type="number" step="0.1" min="0" max="5" value={f.form.rating} onChange={(e) => f.set("rating", e.target.value)} placeholder="4.8" />
        </Field>
        <Field label="Beds" optional error={f.errors.beds}>
          <input type="number" min="0" value={f.form.beds} onChange={(e) => f.set("beds", e.target.value)} placeholder="500" />
        </Field>
        <Field label="Cost factor" optional error={f.errors.factor}>
          <input type="number" step="0.05" min="0" value={f.form.factor} onChange={(e) => f.set("factor", e.target.value)} placeholder="1" />
        </Field>
      </div>
      <ImageField
        label="Photo" emptyText="Without a photo, the website shows its own picture." wide
        url={item ? str(item.image_url) : ""} file={file} removed={removed} error={imgError || f.errors.image}
        hint={`JPG, PNG or WEBP · at least ${HOSPITAL_IMG.min_width} x ${HOSPITAL_IMG.min_height} px · up to ${sizeText(IMAGE_MAX_KB)}`}
        onPick={pick} onUndo={() => setFile(null)} onRemove={(v) => setRemoved(v)}
      />
    </FormShell>
  );
};

/* ---------- Doctor form ---------- */
const DoctorForm = ({ item, api, onClose, onSaved, hospitalOptions, deptOptions }) => {
  const f = useItemForm({
    item, api, onSaved,
    initial: item
      ? { name: item.name, title: str(item.title), hospital_slug: str(item.hospital_slug), dept_slug: str(item.dept_slug), experience: str(item.experience), languages: item.languages || [], fee: str(item.fee), is_active: item.is_active }
      : { name: "", title: "", hospital_slug: (hospitalOptions[0] && hospitalOptions[0].slug) || "", dept_slug: "", experience: "", languages: [], fee: "", is_active: true },
    check: (v) => {
      const o = {};
      if (!v.name.trim()) o.name = "Write the doctor's name.";
      if (!v.hospital_slug) o.hospital_slug = "Choose a hospital.";
      if (!v.dept_slug) o.dept_slug = "Choose a department.";
      return o;
    },
    toForm: (v) => {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      fd.append("title", v.title.trim());
      fd.append("hospital_slug", v.hospital_slug);
      fd.append("dept_slug", v.dept_slug);
      fd.append("experience", v.experience || 0);
      fd.append("languages", JSON.stringify(v.languages));
      fd.append("fee", v.fee || 0);
      return fd;
    },
  });

  // Selected hospital er department gula (dept dropdown filter)
  const selHospital = hospitalOptions.find((h) => h.slug === f.form.hospital_slug);
  const allowedDepts = selHospital && selHospital.depts.length ? deptOptions.filter((d) => selHospital.depts.includes(d.slug)) : deptOptions;

  return (
    <FormShell title={f.isNew ? "Add a doctor" : `Edit "${item.name}"`} f={f} onClose={onClose} submitLabel="Add doctor">
      <Field label="Name" error={f.errors.name}>
        <input value={f.form.name} maxLength={160} onChange={(e) => f.set("name", e.target.value)} placeholder="Dr. Balbir Singh" autoFocus />
      </Field>
      <Field label="Title / designation" optional error={f.errors.title}>
        <input value={f.form.title} maxLength={200} onChange={(e) => f.set("title", e.target.value)} placeholder="Chief of Interventional Cardiology" />
      </Field>
      <div className="bna-row">
        <Field label="Hospital" error={f.errors.hospital_slug}>
          <select value={f.form.hospital_slug} onChange={(e) => { f.set("hospital_slug", e.target.value); f.set("dept_slug", ""); }}>
            <option value="">Select hospital</option>
            {hospitalOptions.map((h) => <option key={h.slug} value={h.slug}>{h.name}</option>)}
          </select>
        </Field>
        <Field label="Department" error={f.errors.dept_slug} hint={selHospital ? "" : "Age hospital bacho."}>
          <select value={f.form.dept_slug} onChange={(e) => f.set("dept_slug", e.target.value)}>
            <option value="">Select department</option>
            {allowedDepts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="bna-row">
        <Field label="Experience (years)" optional error={f.errors.experience}>
          <input type="number" min="0" max="80" value={f.form.experience} onChange={(e) => f.set("experience", e.target.value)} placeholder="25" />
        </Field>
        <Field label="Consultation fee (BDT)" optional error={f.errors.fee}>
          <input type="number" min="0" value={f.form.fee} onChange={(e) => f.set("fee", e.target.value)} placeholder="2500" />
        </Field>
      </div>
      <Field label="Languages" optional hint="Press Enter to add.">
        <ChipList items={f.form.languages} onChange={(v) => f.set("languages", v)} max={6} maxLength={30} placeholder="e.g. English" />
      </Field>
    </FormShell>
  );
};

/* ---------------------------- SMALL PARTS ---------------------------- */
const Field = ({ label, optional, hint, error, children }) => (
  <label className={`bna-field ${error ? "has-error" : ""}`}>
    <span className="bna-label">{label} {optional && <span className="bna-optional">(optional)</span>}</span>
    {children}
    {hint && !error && <small className="bna-field-hint">{hint}</small>}
    {error && <em>{error}</em>}
  </label>
);

const IconPicker = ({ icons, value, onChange }) => (
  <div className="bna-field">
    <span className="bna-label">Icon</span>
    <div className="ofa-icons" role="radiogroup" aria-label="Icon">
      {icons.map((name) => (
        <button key={name} type="button" role="radio" aria-checked={value === name} className={value === name ? "is-active" : ""} onClick={() => onChange(name)} title={name}>
          <Icon name={name} size={20} />
          <small>{name}</small>
        </button>
      ))}
    </div>
  </div>
);

const ChipList = ({ items, onChange, max, maxLength, placeholder }) => {
  const [value, setValue] = useState("");
  const add = () => {
    const v = value.trim().replace(/\s+/g, " ");
    if (!v || items.length >= max) return;
    if (items.some((x) => x.toLowerCase() === v.toLowerCase())) { setValue(""); return; }
    onChange(items.concat(v));
    setValue("");
  };
  return (
    <div className="bna-chips">
      {items.map((t, i) => (
        <span key={`${t}-${i}`} className="bna-chip">
          {t}
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${t}`}><Icon name="close" size={12} /></button>
        </span>
      ))}
      {items.length < max && (
        <span className="bna-chip-add">
          <input value={value} maxLength={maxLength} onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
            onBlur={add} placeholder={placeholder} aria-label={placeholder} />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={add} disabled={!value.trim()} aria-label="Add"><Icon name="plus2" size={14} /></button>
        </span>
      )}
      <small className="bna-count">{items.length}/{max}</small>
    </div>
  );
};

const ImageField = ({ label, emptyText, hint, wide, url, file, removed, error, onPick, onUndo, onRemove }) => {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file) { setPreview(""); return undefined; }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  const shown = preview || (removed ? "" : url);
  return (
    <div className={`bna-field aba-image ${wide ? "aba-image--wide" : ""} ${error ? "has-error" : ""}`}>
      <span className="bna-label">{label} <span className="bna-optional">(optional)</span></span>
      <button type="button" className="aba-image-box" onClick={() => fileRef.current && fileRef.current.click()}>
        {shown ? <img src={shown} alt="" /> : (
          <span className="aba-image-empty">
            <Icon name="image" size={wide ? 30 : 24} />
            <strong>Add a photo</strong>
            <small>{emptyText}</small>
          </span>
        )}
        <span className="aba-image-cam"><Icon name="upload" size={15} /></span>
      </button>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden
        onChange={(e) => { const fl = e.target.files && e.target.files[0]; e.target.value = ""; onPick(fl); }} />
      <small className="bna-field-hint">{hint}</small>
      <div className="aba-image-actions">
        {file && <button type="button" className="aba-link-btn" onClick={onUndo}>Undo new photo</button>}
        {!file && url && !removed && <button type="button" className="aba-link-btn" onClick={() => onRemove(true)}><Icon name="trash" size={14} /> Remove photo</button>}
        {removed && <button type="button" className="aba-link-btn" onClick={() => onRemove(false)}>Keep the old photo</button>}
      </div>
      {error && <em>{error}</em>}
    </div>
  );
};

const Modal = ({ title, onClose, children, wide }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="bna-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`bna-modal ${wide ? "ofa-modal aba-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="bna-modal-head">
          <h3>{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default PlanTreatmentAdmin;
