import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/TeamAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > COMPANY > TEAM
   Rakhbe: src/assets/Backend/AdminTeam.jsx (tomar purono AdminTeam.jsx er jaygay)
   Design: Banner er "bna-", Offer er "ofa-" ar nijer "tma-" class

   Laravel API (/api/admin/team ...):
   GET    /                      lekha + leader + member + department + value + limits
   PUT    /settings              page er lekha
   POST   /members               notun leader / member (photo optional)
   PUT    /members/{id}          bodlano
   DELETE /members/{id}
   POST   /members/reorder       ids[] + type
   POST/PUT/DELETE /departments ... , /departments/reorder
   POST/PUT/DELETE /values ... ,      /values/reorder
   ===================================================== */

const teamApi = {
  get: () => apiRequest("/admin/team"),
  saveSettings: (fd) => apiRequest("/admin/team/settings", { method: "PUT", body: fd }),

  addMember: (fd) => apiRequest("/admin/team/members", { method: "POST", body: fd }),
  updateMember: (id, fd) => apiRequest(`/admin/team/members/${id}`, { method: "PUT", body: fd }),
  removeMember: (id) => apiRequest(`/admin/team/members/${id}`, { method: "DELETE" }),
  reorderMembers: (fd) => apiRequest("/admin/team/members/reorder", { method: "POST", body: fd }),

  addDept: (fd) => apiRequest("/admin/team/departments", { method: "POST", body: fd }),
  updateDept: (id, fd) => apiRequest(`/admin/team/departments/${id}`, { method: "PUT", body: fd }),
  removeDept: (id) => apiRequest(`/admin/team/departments/${id}`, { method: "DELETE" }),
  reorderDepts: (fd) => apiRequest("/admin/team/departments/reorder", { method: "POST", body: fd }),

  addValue: (fd) => apiRequest("/admin/team/values", { method: "POST", body: fd }),
  updateValue: (id, fd) => apiRequest(`/admin/team/values/${id}`, { method: "PUT", body: fd }),
  removeValue: (id) => apiRequest(`/admin/team/values/${id}`, { method: "DELETE" }),
  reorderValues: (fd) => apiRequest("/admin/team/values/reorder", { method: "POST", body: fd }),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  max_leaders: 6,
  max_members: 60,
  max_departments: 10,
  max_values: 6,
  max_languages: 6,
  max_image_kb: 2048,
  min_image_size: 200,
};

const SETTING_KEYS = [
  "hero_chip", "hero_title", "hero_highlight", "hero_title_end", "hero_text",
  "members_label", "offices_value", "offices_label", "support_value", "support_label", "mosaic_badge",
  "leaders_label", "leaders_title",
  "people_label", "people_title", "people_text",
  "values_label", "values_title", "values_text",
];

const EMPTY_SETTINGS = SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), {});

const VALUE_ICON_LABELS = {
  heart: "Heart",
  shield: "Shield",
  clock: "Clock",
  globe: "Globe",
  users: "People",
  briefcase: "Work",
  building: "Office",
  check: "Check",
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
  /* website er Team.jsx er icon (value card) */
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,

  /* kaj er icon */
  crown: <><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" /><path d="M5 19h14" /></>,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  text: <><path d="M4 6V4h16v2M12 4v16M9 20h6" /></>,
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
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
  language: <><path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 7-6 8" /><path d="M13 21l4-9 4 9M14.5 18h5" /></>,
  quote: <path d="M4 18v-5.5C4 8.4 6.2 6 10 5.5V8c-2 .5-3 1.7-3 4h3v6zm10 0v-5.5c0-4.1 2.2-6.5 6-7V8c-2 .5-3 1.7-3 4h3v6z" fill="currentColor" stroke="none" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* Naam er prothom 2 akkhor ("Dr." / "Md." bad diye) */
const initials = (name) =>
  String(name || "")
    .replace(/^(Dr\.|Md\.)\s*/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

const Avatar = ({ src, name, size = 48 }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <span className="tma-avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.34) }}>
      {src && !failed ? <img src={src} alt="" onError={() => setFailed(true)} /> : <b>{initials(name)}</b>}
    </span>
  );
};

/* ---------------------------- HELPERS ---------------------------- */

/* Laravel 422: { errors: { name: ["..."] } } -> { name: "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      // languages.2 -> languages
      const key = k.indexOf("languages.") === 0 ? "languages" : k;
      if (!out[key]) out[key] = err.data.errors[k][0];
    });
  }
  return out;
};

const normalizeSettings = (s) => {
  const src = s || {};
  return SETTING_KEYS.reduce((o, k) => ({ ...o, [k]: src[k] === null || src[k] === undefined ? "" : String(src[k]) }), {});
};

const readImageSize = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

/* Upload er age chobi check (server o abar check kore) */
const checkImage = async (file, limits) => {
  if (!/^image\/(jpe?g|pjpeg|png|webp)$/.test(file.type)) return "Use a JPG, PNG or WEBP photo.";
  if (file.size > limits.max_image_kb * 1024) return `The photo must be ${Math.round(limits.max_image_kb / 1024)} MB or smaller.`;
  const { width, height } = await readImageSize(file);
  if (width < limits.min_image_size || height < limits.min_image_size) {
    return `This photo is ${width} x ${height} px. Use at least ${limits.min_image_size} x ${limits.min_image_size} px.`;
  }
  return "";
};

/* "Bangla, English, bangla" -> ["Bangla", "English"] */
const splitLangs = (v) => {
  const out = [];
  String(v || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .forEach((x) => {
      if (!out.some((y) => y.toLowerCase() === x.toLowerCase())) out.push(x);
    });
  return out;
};

const moveItem = (list, from, to) => {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

/* Order save: age screen e bodlay, server fail korle ager order e ferot */
const saveOrder = async ({ next, before, setList, request, notify }) => {
  setList(next);
  try {
    const res = await request(next);
    if (res && Array.isArray(res.data)) setList(res.data);
  } catch (err) {
    setList(before);
    notify(err.message, "error");
  }
};

const idsForm = (list, extra) => {
  const fd = new FormData();
  list.forEach((x) => fd.append("ids[]", x.id));
  if (extra) Object.keys(extra).forEach((k) => fd.append(k, extra[k]));
  return fd;
};

/* =====================================================
   PAGE
   ===================================================== */
const AdminTeam = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [leaders, setLeaders] = useState([]);
  const [members, setMembers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [values, setValues] = useState([]);
  const [icons, setIcons] = useState(Object.keys(VALUE_ICON_LABELS));
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [editing, setEditing] = useState(null); // { item, type } | null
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
      const res = await teamApi.get();
      const data = (res && res.data) || {};
      const s = normalizeSettings(data.settings);
      setSettings(s);
      setSaved(s);
      setLeaders(Array.isArray(data.leaders) ? data.leaders : []);
      setMembers(Array.isArray(data.members) ? data.members : []);
      setDepartments(Array.isArray(data.departments) ? data.departments : []);
      setValues(Array.isArray(data.values) ? data.values : []);
      if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
      setLimits({ ...DEFAULT_LIMITS, ...(data.limits || {}) });
    } catch (err) {
      setLoadError(err.status === 404 ? "The team API is not ready on the server yet (/api/admin/team)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  /* Leader / member save hole thik list e boshay (type bodlale list o bodlay) */
  const onPersonSaved = (item, isNew) => {
    const wasLeader = leaders.some((x) => x.id === item.id);
    const wasMember = members.some((x) => x.id === item.id);
    const place = (list, setList, type) => {
      const inList = list.some((x) => x.id === item.id);
      if (item.type === type) {
        setList(inList ? list.map((x) => (x.id === item.id ? item : x)) : list.concat(item));
      } else if (inList) {
        setList(list.filter((x) => x.id !== item.id));
      }
    };
    place(leaders, setLeaders, "leader");
    place(members, setMembers, "member");
    setEditing(null);

    const moved = (wasLeader && item.type === "member") || (wasMember && item.type === "leader");
    if (isNew) notify(item.type === "leader" ? "Leader added." : "Team member added.");
    else if (moved) notify(item.type === "leader" ? `${item.name} moved to Leadership.` : `${item.name} moved to the team list.`);
    else notify("Saved.");
  };

  /* Department muchle member der department faka */
  const onDeptRemoved = (id) => {
    setMembers((l) => l.map((x) => (x.department_id === id ? { ...x, department_id: null, department: null } : x)));
  };

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading team...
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
    <div className="bna ofa tma">
      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} setSaved={setSaved} people={leaders.concat(members)} notify={notify} />

      <LeadersCard items={leaders} setItems={setLeaders} limits={limits} notify={notify} onEdit={(item) => setEditing({ item, type: "leader" })} />

      <DepartmentsCard items={departments} setItems={setDepartments} members={members} limits={limits} notify={notify} onRemoved={onDeptRemoved} />

      <MembersCard
        items={members}
        setItems={setMembers}
        departments={departments}
        limits={limits}
        notify={notify}
        onEdit={(item) => setEditing({ item, type: "member" })}
      />

      <ValuesCard items={values} setItems={setValues} icons={icons} limits={limits} notify={notify} />

      {editing && (
        <PersonForm
          item={editing.item}
          type={editing.type}
          departments={departments}
          limits={limits}
          leaderCount={leaders.length}
          memberCount={members.length}
          onClose={() => setEditing(null)}
          onSaved={onPersonSaved}
        />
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

/* =====================================================
   PAGE ER LEKHA (hero + section heading)
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, setSaved, people, notify }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(saved), [settings, saved]);
  const shownCount = people.filter((x) => x.is_active).length;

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

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!settings.hero_title.trim()) {
      setErrors({ hero_title: "Write the main heading of the page." });
      notify("Please fix the marked fields.", "error");
      return;
    }
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    SETTING_KEYS.forEach((k) => fd.append(k, settings[k].trim()));
    try {
      const res = await teamApi.saveSettings(fd);
      const s = normalizeSettings(res.data);
      setSettings(s);
      setSaved(s);
      notify("Page text saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(er.message, "error");
    }
    setSaving(false);
  };

  /* Choto input helper */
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

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>Headings and short text for each part of the Team page.</p>
        </div>
      </header>

      <div className="bna-card-body tma-settings">
        {/* ---------- Hero ---------- */}
        <section className="tma-group">
          <h4>Top of the page</h4>

          {/* Choto preview */}
          <div className="tma-hero-preview" aria-label="Top of page preview">
            {settings.hero_chip.trim() && <span className="tma-hero-chip">{settings.hero_chip}</span>}
            <strong>
              {settings.hero_title || "Heading"} {settings.hero_highlight.trim() && <span>{settings.hero_highlight}</span>} {settings.hero_title_end}
            </strong>
            <div className="tma-hero-stats">
              <span>
                <b>{shownCount}+</b>
                {settings.members_label || "Team members"}
              </span>
              <span>
                <b>{settings.offices_value || "-"}</b>
                {settings.offices_label || "Offices"}
              </span>
              <span>
                <b>{settings.support_value || "-"}</b>
                {settings.support_label || "Support"}
              </span>
            </div>
          </div>

          {input("hero_chip", "Small label", { max: 40, placeholder: "Our Team" })}
          <div className="tma-three">
            {input("hero_title", "Heading", { max: 80, placeholder: "The people who", optional: false })}
            {input("hero_highlight", "Coloured words", { max: 60, placeholder: "walk with you" })}
            {input("hero_title_end", "Last words", { max: 60, placeholder: "on every step" })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, placeholder: "Coordinators, doctors, visa experts..." })}

          <div className="tma-three">
            {input("members_label", "Team number label", { max: 40, placeholder: "Team members", hint: "The number is counted for you." })}
            <div className="tma-pair">
              {input("offices_value", "Offices number", { max: 10, placeholder: "5" })}
              {input("offices_label", "Label", { max: 40, placeholder: "Offices & desks" })}
            </div>
            <div className="tma-pair">
              {input("support_value", "Support value", { max: 10, placeholder: "24/7" })}
              {input("support_label", "Label", { max: 40, placeholder: "Support" })}
            </div>
          </div>
          {input("mosaic_badge", "Badge on the photos", { max: 60, placeholder: "Caring for patients like family" })}
        </section>

        {/* ---------- Leadership ---------- */}
        <section className="tma-group">
          <h4>Leadership section</h4>
          <div className="bna-row">
            {input("leaders_label", "Small label", { max: 40, placeholder: "Leadership" })}
            {input("leaders_title", "Heading", { max: 100, placeholder: "Meet the people leading the way" })}
          </div>
        </section>

        {/* ---------- Team grid ---------- */}
        <section className="tma-group">
          <h4>Team list section</h4>
          <div className="bna-row">
            {input("people_label", "Small label", { max: 40, placeholder: "Our People" })}
            {input("people_title", "Heading", { max: 100, placeholder: "The team behind every journey" })}
          </div>
          {input("people_text", "Short text", { max: 200, placeholder: "Hover or focus a card to see languages and contact details." })}
        </section>

        {/* ---------- Values ---------- */}
        <section className="tma-group">
          <h4>Promises section</h4>
          <div className="bna-row">
            {input("values_label", "Small label", { max: 40, placeholder: "How We Work" })}
            {input("values_title", "Heading", { max: 100, placeholder: "What every team member promises" })}
          </div>
          {input("values_text", "Short text", { max: 200, placeholder: "Different roles, one shared promise: patients first, always." })}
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
          <button
            type="button"
            className="bna-btn bna-btn--ghost"
            onClick={() => {
              setSettings(saved);
              setErrors({});
            }}
            disabled={!dirty || saving}
          >
            Discard
          </button>
          <button type="submit" className="bna-btn" disabled={!dirty || saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save text
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   SHARED: on/off, delete, order (leader + member)
   ===================================================== */
const usePeopleActions = ({ items, setItems, type, notify }) => {
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await teamApi.updateMember(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `${item.name} is now shown on the website.` : `${item.name} is now hidden.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await teamApi.removeMember(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify(`${item.name} deleted.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const reorder = (next) =>
    saveOrder({
      next,
      before: items,
      setList: setItems,
      request: (list) => teamApi.reorderMembers(idsForm(list, { type })),
      notify,
    });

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
  };

  const dragProps = (id, enabled) =>
    enabled
      ? {
          draggable: true,
          onDragStart: () => setDragId(id),
          onDragEnd: () => setDragId(null),
          onDragOver: (e) => e.preventDefault(),
          onDrop: () => dropOn(id),
        }
      : {};

  return { busyId, deleting, setDeleting, dragId, toggle, confirmDelete, move, dragProps };
};

const ConfirmDelete = ({ title, children, busy, onCancel, onConfirm }) => (
  <Modal title={title} onClose={onCancel}>
    <div className="bna-confirm">
      <p>{children}</p>
      <div className="bna-modal-foot">
        <button type="button" className="bna-btn bna-btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="bna-btn bna-btn--red" onClick={onConfirm} disabled={busy}>
          {busy ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="trash" />}
          Delete
        </button>
      </div>
    </div>
  </Modal>
);

const RowTools = ({ item, index, count, busy, onToggle, onMove, onEdit, onDelete, vertical, canMove = true }) => (
  <div className="tma-tools">
    <label className="bna-switch" title={item.is_active ? "Hide" : "Show"}>
      <input type="checkbox" checked={item.is_active} disabled={busy} onChange={onToggle} />
      <span aria-hidden="true" />
    </label>
    <div className="bna-tools">
      {canMove && (
        <>
          <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Move up" title={vertical ? "Move up" : "Move left"}>
            <Icon name={vertical ? "up" : "left"} size={16} />
          </button>
          <button type="button" onClick={() => onMove(index, 1)} disabled={index === count - 1} aria-label="Move down" title={vertical ? "Move down" : "Move right"}>
            <Icon name={vertical ? "down" : "right"} size={16} />
          </button>
        </>
      )}
      <button type="button" onClick={onEdit} aria-label="Edit" title="Edit">
        <Icon name="edit" size={16} />
      </button>
      <button type="button" className="is-danger" onClick={onDelete} aria-label="Delete" title="Delete">
        <Icon name="trash" size={16} />
      </button>
    </div>
  </div>
);

/* =====================================================
   LEADERSHIP
   ===================================================== */
const LeadersCard = ({ items, setItems, limits, notify, onEdit }) => {
  const a = usePeopleActions({ items, setItems, type: "leader", notify });
  const full = items.length >= limits.max_leaders;

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="crown" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Leadership</h3>
          <p>
            {items.length} of {limits.max_leaders} used · {items.filter((x) => x.is_active).length} shown. Shown as tabs with a big photo and quote.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => onEdit(null)} disabled={full}>
          <Icon name="plus" /> Add leader
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 1 && (
          <p className="bna-hint tma-hint">
            <Icon name="grip" size={16} /> Drag a leader or use the arrows to change the order.
          </p>
        )}
        {items.length === 0 && (
          <button type="button" className="bna-drop tma-empty" onClick={() => onEdit(null)}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>Add the first leader</strong>
            <small>The Leadership section is hidden on the website until a leader is shown.</small>
          </button>
        )}

        <div className="tma-list">
          {items.map((x, i) => (
            <article key={x.id} className={`tma-row ${x.is_active ? "" : "is-off"} ${a.dragId === x.id ? "is-dragging" : ""}`} {...a.dragProps(x.id, true)}>
              <span className="tma-no">{i + 1}</span>
              <div className="tma-row-main">
                <Avatar src={x.photo_url} name={x.name} size={60} />
                <div className="tma-row-info">
                  <strong>{x.name}</strong>
                  <span className="tma-role">{x.role}</span>
                  {x.quote && <p>“{x.quote}”</p>}
                  <Contacts p={x} />
                </div>
                {a.busyId === x.id && (
                  <span className="tma-busy">
                    <span className="bna-spinner" aria-hidden="true" />
                  </span>
                )}
              </div>
              <RowTools
                item={x}
                index={i}
                count={items.length}
                busy={a.busyId === x.id}
                vertical
                onToggle={() => a.toggle(x)}
                onMove={a.move}
                onEdit={() => onEdit(x)}
                onDelete={() => a.setDeleting(x)}
              />
            </article>
          ))}
        </div>
      </div>

      {a.deleting && (
        <ConfirmDelete title="Delete this leader?" busy={a.busyId === a.deleting.id} onCancel={() => a.setDeleting(null)} onConfirm={a.confirmDelete}>
          <strong>{a.deleting.name}</strong> and their photo will be removed from the website. This cannot be undone. To hide them for now, turn the switch
          off instead.
        </ConfirmDelete>
      )}
    </section>
  );
};

/* Email / LinkedIn choto icon */
const Contacts = ({ p }) =>
  p.email || p.linkedin ? (
    <span className="tma-contacts">
      {p.email && (
        <span title={p.email}>
          <Icon name="mail" size={13} /> {p.email}
        </span>
      )}
      {p.linkedin && (
        <span title={p.linkedin}>
          <Icon name="linkedin" size={13} /> LinkedIn
        </span>
      )}
    </span>
  ) : null;

/* =====================================================
   DEPARTMENTS (filter button)
   ===================================================== */
const DepartmentsCard = ({ items, setItems, members, limits, notify, onRemoved }) => {
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);

  const full = items.length >= limits.max_departments;
  const countOf = (id) => members.filter((m) => m.department_id === id).length;

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await teamApi.updateDept(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `"${item.name}" filter is shown.` : `"${item.name}" filter is hidden. Its people stay under "Everyone".`);
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    saveOrder({ next: moveItem(items, index, to), before: items, setList: setItems, request: (list) => teamApi.reorderDepts(idsForm(list)), notify });
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await teamApi.removeDept(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      onRemoved(item.id);
      notify(`"${item.name}" deleted.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const onSaved = (item, isNew) => {
    setItems((l) => (isNew ? l.concat(item) : l.map((x) => (x.id === item.id ? item : x))));
    setForm(null);
    notify(isNew ? "Department added." : "Department renamed.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="tag" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Departments</h3>
          <p>The filter buttons above the team list. "Everyone" is added for you.</p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setForm("new")} disabled={full}>
          <Icon name="plus" /> Add department
        </button>
      </header>

      <div className="bna-card-body">
        <div className="tma-depts">
          <span className="tma-dept tma-dept--fixed">
            <strong>Everyone</strong>
            <small>{members.length} people · always shown</small>
          </span>
          {items.map((d, i) => (
            <div key={d.id} className={`tma-dept ${d.is_active ? "" : "is-off"}`}>
              <div className="tma-dept-text">
                <strong>{d.name}</strong>
                <small>
                  {countOf(d.id)} {countOf(d.id) === 1 ? "person" : "people"}
                  {d.is_active ? "" : " · hidden"}
                </small>
              </div>
              <RowTools
                item={d}
                index={i}
                count={items.length}
                busy={busyId === d.id}
                onToggle={() => toggle(d)}
                onMove={move}
                onEdit={() => setForm(d)}
                onDelete={() => setDeleting(d)}
              />
            </div>
          ))}
        </div>
      </div>

      {form && <DeptForm item={form === "new" ? null : form} onClose={() => setForm(null)} onSaved={onSaved} />}

      {deleting && (
        <ConfirmDelete title="Delete this department?" busy={busyId === deleting.id} onCancel={() => setDeleting(null)} onConfirm={confirmDelete}>
          The <strong>{deleting.name}</strong> filter will be removed. Its {countOf(deleting.id)} people will NOT be deleted. They stay in the team list
          without a department.
        </ConfirmDelete>
      )}
    </section>
  );
};

const DeptForm = ({ item, onClose, onSaved }) => {
  const isNew = !item;
  const [name, setName] = useState(isNew ? "" : item.name);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!name.trim()) return setError('Write the department name, like "Patient Care".');
    setSaving(true);
    setError("");
    const fd = new FormData();
    fd.append("name", name.trim());
    try {
      const res = isNew ? await teamApi.addDept(fd) : await teamApi.updateDept(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setError(fe.name || er.message);
    }
    setSaving(false);
  };

  return (
    <Modal title={isNew ? "Add a department" : `Rename "${item.name}"`} onClose={saving ? () => {} : onClose}>
      <form className="ofa-form" onSubmit={submit} noValidate>
        <Field label="Department name" error={error}>
          <input
            value={name}
            maxLength={40}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            placeholder="Patient Care"
            autoFocus
          />
        </Field>
        <div className="bna-modal-foot">
          <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="bna-btn" disabled={saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            {isNew ? "Add" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* =====================================================
   TEAM MEMBERS (grid)
   ===================================================== */
const MembersCard = ({ items, setItems, departments, limits, notify, onEdit }) => {
  const a = usePeopleActions({ items, setItems, type: "member", notify });
  const [filter, setFilter] = useState("all");
  const full = items.length >= limits.max_members;

  const deptName = (id) => {
    const d = departments.find((x) => x.id === id);
    return d ? d.name : "";
  };

  // Filter thakle order bodlano bondho (shob jon na dekhle bhul order hote pare)
  const filtering = filter !== "all";
  const shown = filtering ? items.filter((m) => (filter === "none" ? !m.department_id : m.department_id === Number(filter))) : items;
  const noDeptCount = items.filter((m) => !m.department_id).length;

  useEffect(() => {
    if (filter === "none" && noDeptCount === 0) setFilter("all");
  }, [filter, noDeptCount]);

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="users" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Team members</h3>
          <p>
            {items.length} of {limits.max_members} used · {items.filter((x) => x.is_active).length} shown on the website.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => onEdit(null)} disabled={full}>
          <Icon name="plus" /> Add member
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 0 && (
          <div className="tma-filter">
            <label className="bna-field">
              <span className="bna-label">Show</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">Everyone ({items.length})</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({items.filter((m) => m.department_id === d.id).length})
                  </option>
                ))}
                {noDeptCount > 0 && <option value="none">No department ({noDeptCount})</option>}
              </select>
            </label>
            <p className="bna-hint">
              <Icon name="grip" size={16} />
              {filtering ? 'Choose "Everyone" to change the order.' : "Drag a card or use the arrows to change the order."}
            </p>
          </div>
        )}

        {items.length === 0 && (
          <button type="button" className="bna-drop tma-empty" onClick={() => onEdit(null)}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>Add the first team member</strong>
            <small>The team list is hidden on the website until a member is shown.</small>
          </button>
        )}

        <div className="tma-grid">
          {shown.map((m) => {
            const i = items.indexOf(m);
            return (
              <article key={m.id} className={`tma-card ${m.is_active ? "" : "is-off"} ${a.dragId === m.id ? "is-dragging" : ""}`} {...a.dragProps(m.id, !filtering)}>
                <div className="tma-card-main">
                  <span className="tma-no">{i + 1}</span>
                  <Avatar src={m.photo_url} name={m.name} size={64} />
                  <strong>{m.name}</strong>
                  <span className="tma-role">{m.role}</span>
                  <div className="tma-meta">
                    {m.department_id ? <span className="tma-tag">{deptName(m.department_id)}</span> : <span className="tma-tag is-empty">No department</span>}
                    {m.city && (
                      <span>
                        <Icon name="pin" size={13} /> {m.city}
                      </span>
                    )}
                  </div>
                  {m.languages && m.languages.length > 0 && (
                    <small className="tma-langs">
                      <Icon name="language" size={13} /> {m.languages.join(" · ")}
                    </small>
                  )}
                  {a.busyId === m.id && (
                    <span className="tma-busy">
                      <span className="bna-spinner" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <RowTools
                  item={m}
                  index={i}
                  count={items.length}
                  busy={a.busyId === m.id}
                  canMove={!filtering}
                  onToggle={() => a.toggle(m)}
                  onMove={a.move}
                  onEdit={() => onEdit(m)}
                  onDelete={() => a.setDeleting(m)}
                />
              </article>
            );
          })}
        </div>
      </div>

      {a.deleting && (
        <ConfirmDelete title="Delete this team member?" busy={a.busyId === a.deleting.id} onCancel={() => a.setDeleting(null)} onConfirm={a.confirmDelete}>
          <strong>{a.deleting.name}</strong> and their photo will be removed from the website. This cannot be undone. To hide them for now, turn the switch
          off instead.
        </ConfirmDelete>
      )}
    </section>
  );
};

/* =====================================================
   ADD / EDIT LEADER OR MEMBER (modal)
   ===================================================== */
const PersonForm = ({ item, type, departments, limits, leaderCount, memberCount, onClose, onSaved }) => {
  const isNew = !item;
  const fileRef = useRef(null);
  const [form, setForm] = useState(() =>
    isNew
      ? { type, name: "", role: "", department_id: "", city: "", bio: "", quote: "", languages: "", email: "", linkedin: "", is_active: true }
      : {
          type: item.type,
          name: item.name,
          role: item.role,
          department_id: item.department_id ? String(item.department_id) : "",
          city: item.city || "",
          bio: item.bio || "",
          quote: item.quote || "",
          languages: (item.languages || []).join(", "),
          email: item.email || "",
          linkedin: item.linkedin || "",
          is_active: item.is_active,
        }
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(isNew ? "" : item.photo_url || "");
  const [removePhoto, setRemovePhoto] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const isLeader = form.type === "leader";
  const langs = splitLangs(form.languages);

  // Onno list e nite jayga ache kina
  const leaderFull = leaderCount >= limits.max_leaders && (isNew || item.type !== "leader");
  const memberFull = memberCount >= limits.max_members && (isNew || item.type !== "member");

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const pickFile = async (f) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!f) return;
    const problem = await checkImage(f, limits);
    if (problem) {
      setErrors((er) => ({ ...er, photo: problem }));
      return;
    }
    setErrors((er) => ({ ...er, photo: undefined }));
    setFile(f);
    setRemovePhoto(false);
  };

  const clearPhoto = () => {
    setFile(null);
    setPreview("");
    if (!isNew && item.photo_url) setRemovePhoto(true);
  };

  const undoRemove = () => {
    setRemovePhoto(false);
    setPreview(item.photo_url || "");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;

    // Chhoto check (server o check kore)
    const local = {};
    if (!form.name.trim()) local.name = "Write the name.";
    if (!form.role.trim()) local.role = 'Write the job title, like "Patient Coordinator".';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) local.email = "Write a correct email, like name@example.com.";
    if (form.linkedin.trim() && !/^https?:\/\/\S+$/i.test(form.linkedin.trim())) local.linkedin = "Paste the full LinkedIn link, starting with https://";
    if (langs.length > limits.max_languages) local.languages = `Add up to ${limits.max_languages} languages.`;
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("type", form.type);
    fd.append("name", form.name.trim());
    fd.append("role", form.role.trim());
    fd.append("city", form.city.trim());
    fd.append("languages", langs.join(", "));
    fd.append("email", form.email.trim());
    fd.append("linkedin", form.linkedin.trim());
    fd.append("is_active", form.is_active ? "1" : "0");
    if (isLeader) {
      fd.append("bio", form.bio.trim());
      fd.append("quote", form.quote.trim());
    } else {
      fd.append("department_id", form.department_id);
    }
    if (file) fd.append("photo", file);
    else if (removePhoto) fd.append("remove_photo", "1");

    try {
      const res = isNew ? await teamApi.addMember(fd) : await teamApi.updateMember(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
  };

  const title = isNew ? (type === "leader" ? "Add a leader" : "Add a team member") : `Edit ${item.name}`;

  return (
    <Modal title={title} onClose={saving ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" /> <span>{errors.form}</span>
          </div>
        )}

        {/* ---------- Leader / member ---------- */}
        <div className="tma-type" role="radiogroup" aria-label="Show in">
          <button
            type="button"
            role="radio"
            aria-checked={isLeader}
            className={isLeader ? "is-on" : ""}
            disabled={leaderFull}
            onClick={() => set("type", "leader")}
            title={leaderFull ? "The leader list is full" : ""}
          >
            <Icon name="crown" size={18} />
            <span>
              <strong>Leadership</strong>
              <small>Big photo, bio and quote</small>
            </span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={!isLeader}
            className={!isLeader ? "is-on" : ""}
            disabled={memberFull}
            onClick={() => set("type", "member")}
            title={memberFull ? "The team list is full" : ""}
          >
            <Icon name="users" size={18} />
            <span>
              <strong>Team member</strong>
              <small>Card in the team list</small>
            </span>
          </button>
        </div>
        {errors.type && <em className="tma-error">{errors.type}</em>}

        <div className="tma-form-top">
          {/* ---------- Photo ---------- */}
          <div className={`bna-field tma-photo ${errors.photo ? "has-error" : ""}`}>
            <span className="bna-label">
              Photo <span className="bna-optional">(optional)</span>
            </span>
            <button
              type="button"
              className="tma-photo-box"
              onClick={() => fileRef.current && fileRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pickFile(e.dataTransfer.files && e.dataTransfer.files[0]);
              }}
              aria-label={preview ? "Change photo" : "Upload photo"}
            >
              {preview ? <img src={preview} alt="" /> : <b>{initials(form.name)}</b>}
              <span className="tma-photo-cam">
                <Icon name="upload" size={15} />
              </span>
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickFile(e.target.files && e.target.files[0])} />
            <small className="bna-field-hint">
              Portrait photo works best · JPG, PNG or WEBP · up to {Math.round(limits.max_image_kb / 1024)} MB
            </small>
            {preview && (
              <button type="button" className="tma-link-btn is-danger" onClick={clearPhoto}>
                <Icon name="trash" size={14} /> Remove photo
              </button>
            )}
            {removePhoto && (
              <small className="bna-field-hint">
                The photo will be removed when you save.{" "}
                <button type="button" className="tma-link-btn" onClick={undoRemove}>
                  Undo
                </button>
              </small>
            )}
            {errors.photo && <em>{errors.photo}</em>}
          </div>

          {/* ---------- Lekha ---------- */}
          <div className="ofa-form-fields">
            <Field label="Full name" error={errors.name}>
              <input value={form.name} maxLength={80} onChange={(e) => set("name", e.target.value)} placeholder="Nusrat Jahan" autoFocus />
            </Field>
            <Field label="Job title" error={errors.role}>
              <input value={form.role} maxLength={100} onChange={(e) => set("role", e.target.value)} placeholder="Senior Patient Coordinator" />
            </Field>
            <div className="bna-row">
              {!isLeader && (
                <Field label="Department" optional error={errors.department_id}>
                  <select value={form.department_id} onChange={(e) => set("department_id", e.target.value)}>
                    <option value="">No department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                        {d.is_active ? "" : " (hidden)"}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <Field label="City" optional error={errors.city}>
                <input value={form.city} maxLength={80} onChange={(e) => set("city", e.target.value)} placeholder="Dhaka" />
              </Field>
            </div>
          </div>
        </div>

        {isLeader && (
          <>
            <Field label="Quote" optional hint="Shown big next to the photo." error={errors.quote}>
              <textarea rows={2} value={form.quote} maxLength={250} onChange={(e) => set("quote", e.target.value)} placeholder="Every patient is family." />
            </Field>
            <Field label="Short bio" optional error={errors.bio}>
              <textarea rows={4} value={form.bio} maxLength={600} onChange={(e) => set("bio", e.target.value)} placeholder="What they do at Akashbari Medical..." />
              <small className="tma-count">{form.bio.length} / 600</small>
            </Field>
          </>
        )}

        <Field label="Languages" optional hint="Separate with commas, like: Bangla, English, Hindi" error={errors.languages}>
          <input value={form.languages} maxLength={200} onChange={(e) => set("languages", e.target.value)} placeholder="Bangla, English" />
          {langs.length > 0 && (
            <span className="tma-chips">
              {langs.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </span>
          )}
        </Field>

        <div className="bna-row">
          <Field label="Email" optional error={errors.email}>
            <div className="bna-icon-input">
              <Icon name="mail" size={16} />
              <input type="email" value={form.email} maxLength={120} onChange={(e) => set("email", e.target.value)} placeholder="name@akashbari.com" />
            </div>
          </Field>
          <Field label="LinkedIn link" optional error={errors.linkedin}>
            <div className="bna-icon-input">
              <Icon name="linkedin" size={16} />
              <input value={form.linkedin} maxLength={255} onChange={(e) => set("linkedin", e.target.value)} placeholder="https://linkedin.com/in/..." />
            </div>
          </Field>
        </div>

        <label className="ofa-active">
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
            {isNew ? "Add" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* =====================================================
   VALUES ("What every team member promises")
   ===================================================== */
const ValuesCard = ({ items, setItems, icons, limits, notify }) => {
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);
  const full = items.length >= limits.max_values;

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await teamApi.updateValue(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `"${item.title}" is now shown.` : `"${item.title}" is now hidden.`);
    } catch (err) {
      notify(err.message, "error");
    }
    setBusyId(null);
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    saveOrder({ next: moveItem(items, index, to), before: items, setList: setItems, request: (list) => teamApi.reorderValues(idsForm(list)), notify });
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await teamApi.removeValue(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify("Promise deleted.");
    } catch (err) {
      notify(err.message, "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const onSaved = (item, isNew) => {
    setItems((l) => (isNew ? l.concat(item) : l.map((x) => (x.id === item.id ? item : x))));
    setForm(null);
    notify(isNew ? "Promise added." : "Promise saved.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="heart" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Team promises</h3>
          <p>
            {items.length} of {limits.max_values} used · the numbered cards at the bottom of the page.
          </p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setForm("new")} disabled={full}>
          <Icon name="plus" /> Add promise
        </button>
      </header>

      <div className="bna-card-body">
        {items.length === 0 && (
          <button type="button" className="bna-drop tma-empty" onClick={() => setForm("new")}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>Add the first promise</strong>
            <small>This part is hidden on the website until a promise is shown.</small>
          </button>
        )}
        <div className="tma-values">
          {items.map((v, i) => (
            <article key={v.id} className={`tma-value ${v.is_active ? "" : "is-off"}`}>
              <div className="tma-value-main">
                <span className="tma-value-no">0{i + 1}</span>
                <span className="tma-value-icon">
                  <Icon name={v.icon} size={22} />
                </span>
                <strong>{v.title}</strong>
                <p>{v.text}</p>
                {busyId === v.id && (
                  <span className="tma-busy">
                    <span className="bna-spinner" aria-hidden="true" />
                  </span>
                )}
              </div>
              <RowTools
                item={v}
                index={i}
                count={items.length}
                busy={busyId === v.id}
                onToggle={() => toggle(v)}
                onMove={move}
                onEdit={() => setForm(v)}
                onDelete={() => setDeleting(v)}
              />
            </article>
          ))}
        </div>
      </div>

      {form && <ValueForm item={form === "new" ? null : form} icons={icons} onClose={() => setForm(null)} onSaved={onSaved} />}

      {deleting && (
        <ConfirmDelete title="Delete this promise?" busy={busyId === deleting.id} onCancel={() => setDeleting(null)} onConfirm={confirmDelete}>
          <strong>{deleting.title}</strong> will be removed from the website. To hide it for now, turn its switch off instead.
        </ConfirmDelete>
      )}
    </section>
  );
};

const ValueForm = ({ item, icons, onClose, onSaved }) => {
  const isNew = !item;
  const [form, setForm] = useState(isNew ? { icon: "heart", title: "", text: "", is_active: true } : { icon: item.icon, title: item.title, text: item.text, is_active: item.is_active });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    const local = {};
    if (!form.title.trim()) local.title = 'Write the promise title, like "Honest advice".';
    if (!form.text.trim()) local.text = "Write one short line about this promise.";
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("icon", form.icon);
    fd.append("title", form.title.trim());
    fd.append("text", form.text.trim());
    fd.append("is_active", form.is_active ? "1" : "0");
    try {
      const res = isNew ? await teamApi.addValue(fd) : await teamApi.updateValue(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
  };

  return (
    <Modal title={isNew ? "Add a promise" : `Edit "${item.title}"`} onClose={saving ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="bna-banner bna-banner--error" role="alert">
            <Icon name="alert" /> <span>{errors.form}</span>
          </div>
        )}
        <div className={`bna-field ${errors.icon ? "has-error" : ""}`}>
          <span className="bna-label">Icon</span>
          <div className="ofa-icons" role="radiogroup" aria-label="Icon">
            {icons.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={form.icon === name}
                className={form.icon === name ? "is-active" : ""}
                onClick={() => set("icon", name)}
                title={VALUE_ICON_LABELS[name] || name}
              >
                <Icon name={name} size={22} />
                <small>{VALUE_ICON_LABELS[name] || name}</small>
              </button>
            ))}
          </div>
          {errors.icon && <em>{errors.icon}</em>}
        </div>
        <Field label="Title" error={errors.title}>
          <input value={form.title} maxLength={60} onChange={(e) => set("title", e.target.value)} placeholder="Honest advice" autoFocus />
        </Field>
        <Field label="Short text" error={errors.text}>
          <textarea rows={3} value={form.text} maxLength={200} onChange={(e) => set("text", e.target.value)} placeholder="Clear costs and real options." />
          <small className="tma-count">{form.text.length} / 200</small>
        </Field>
        <label className="ofa-active">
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
            {isNew ? "Add promise" : "Save changes"}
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
      <div className={`bna-modal ${wide ? "ofa-modal tma-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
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

export default AdminTeam;
