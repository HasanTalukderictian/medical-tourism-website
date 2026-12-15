import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/ContactAdmin.css";
import "../Backend/Css/CareerAdmin.css";
import { apiRequest, API_URL, getToken } from "../../components/api";

/* =====================================================
   ADMIN > CAREER / JOBS   (/admin/career)
   Rakhbe: tomar CareerAdmin placeholder file er jaygay
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-", Consultation er "mca-",
           Contact er "cta-" ar nijer "cra-" class

   Laravel API (/api/admin/career ...):
   GET    /                                  page er lekha + shob job + notun application koyta + limits
   PUT    /settings                          page er lekha + HR email + common benefit
   POST/PUT/DELETE /jobs ...  /jobs/reorder  job post
   GET    /applications?status=&q=&job=&page=
   GET    /applications/export?status=&q=&job=
   GET    /applications/{id}/cv              CV download (login token lage)
   PUT/DELETE /applications/{id}
   ===================================================== */

const BASE = "/admin/career";

const careerApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  jobs: {
    add: (fd) => apiRequest(`${BASE}/jobs`, { method: "POST", body: fd }),
    update: (id, fd) => apiRequest(`${BASE}/jobs/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/jobs/${id}`, { method: "DELETE" }),
    reorder: (fd) => apiRequest(`${BASE}/jobs/reorder`, { method: "POST", body: fd }),
  },
  apps: {
    list: (params) => apiRequest(`${BASE}/applications?${params}`),
    exportAll: (params) => apiRequest(`${BASE}/applications/export?${params}`),
    update: (id, fd) => apiRequest(`${BASE}/applications/${id}`, { method: "PUT", body: fd }),
    remove: (id) => apiRequest(`${BASE}/applications/${id}`, { method: "DELETE" }),
  },
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  jobs: 50,
  types: ["Full-time", "Part-time", "Remote", "Contract", "Internship"],
  lists: {
    responsibilities: { max: 12, length: 200 },
    requirements: { max: 12, length: 200 },
    benefits: { max: 10, length: 150 },
  },
  benefits: { max: 10, length: 150 },
};

const TEXT_KEYS = ["hero_eyebrow", "hero_title", "hero_text", "cta_title", "cta_text", "hr_email"];

const EMPTY_SETTINGS = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: "" }), { benefits: [] });

const EMAIL_RE = /^\S+@\S+\.\S+$/;

const STATUSES = [
  { key: "new", label: "New" },
  { key: "shortlisted", label: "Shortlisted" },
  { key: "interview", label: "Interview" },
  { key: "hired", label: "Hired" },
  { key: "rejected", label: "Rejected" },
];

/* Website er Apply form er motoi */
const EXPERIENCE = {
  entry: "Fresher / Entry level",
  "1-2": "1–2 years",
  "3-5": "3–5 years",
  "5-10": "5–10 years",
  "10+": "10+ years",
};

const NOTICE = {
  immediate: "Immediate",
  "15-days": "15 days",
  "30-days": "30 days",
  "45-days": "45 days",
  "60-days": "60 days",
  "90-days": "90 days",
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
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></>,
  building: <><path d="M4 21V5l8-2v18M12 8h8v13M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01M2 21h20" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  download: <><path d="M12 4v11M7 10l5 5 5-5" /><path d="M5 20h14" /></>,
  flame: <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" />,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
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

/* "benefits.1" er moto error -> list er error */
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
  out.benefits = strList(src.benefits);
  return out;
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

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad2 = (n) => String(n).padStart(2, "0");

/* ISO time -> "13 Dec, 2:15 PM" */
const niceTime = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  let h = d.getHours();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${h}:${pad2(d.getMinutes())} ${ap}`;
};

/* Aj er tarikh "2026-12-15" (computer er shomoy) */
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

/* "2026-12-31" -> "31 Dec 2026" */
const niceDate = (ymd) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str(ymd));
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : "";
};

/* Deadline par hoye geche = website e dekhay na */
const isExpired = (job) => !!job.deadline && job.deadline < todayStr();

const statusLabel = (key) => {
  const s = STATUSES.find((x) => x.key === key);
  return s ? s.label : key;
};

const fileSize = (bytes) => {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
};

/* ---------- CV download (login token shoho, tai fetch + blob) ---------- */
const saveBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const downloadCv = async (item) => {
  const headers = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${BASE}/applications/${item.id}/cv`, { headers });
  } catch {
    throw new Error("Cannot reach the server. Please check your connection and try again.");
  }
  if (!res.ok) {
    let msg = res.status === 404 ? "The CV file was not found on the server." : "Could not download the CV. Please try again.";
    try {
      const data = await res.json();
      if (data && data.message) msg = data.message;
    } catch {
      /* file na, json o na */
    }
    throw new Error(msg);
  }
  const blob = await res.blob();
  saveBlob(blob, `${item.ref_code}-${item.cv_name || "cv"}`);
};

/* ---------- Excel (CSV) download ---------- */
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

const EXCEL_HEAD = [
  "#", "Ref", "Job", "Name", "Phone", "Email", "Experience", "Company", "Designation",
  "Notice period", "Cover letter", "CV file", "Status", "Note", "Last changed by", "Applied at",
];

const buildCsv = (rows) => {
  const lines = [EXCEL_HEAD.map(csvCell).join(",")];
  rows.forEach((x, i) => {
    lines.push(
      [
        csvCell(i + 1),
        csvCell(x.ref_code),
        csvCell(x.job_title || "General CV"),
        csvCell(x.full_name),
        csvPhone(x.phone),
        csvCell(x.email),
        csvCell(EXPERIENCE[x.experience] || x.experience),
        csvCell(x.current_company),
        csvCell(x.designation),
        csvCell(NOTICE[x.notice_period] || x.notice_period),
        csvCell(x.cover_letter),
        csvCell(x.cv_name),
        csvCell(statusLabel(x.status)),
        csvCell(x.admin_note),
        csvCell(x.handled_by),
        csvCell(excelTime(x.created_at)),
      ].join(",")
    );
  });
  // ﻿: Excel jeno Bangla / onno bhashar lekha thik dekhay
  return `﻿${lines.join("\r\n")}`;
};

const downloadCsv = (text, fileName) => saveBlob(new Blob([text], { type: "text/csv;charset=utf-8" }), fileName);

/* =====================================================
   PAGE
   ===================================================== */
const CareerAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [jobs, setJobs] = useState([]);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [newCount, setNewCount] = useState(0);
  const [showApps, setShowApps] = useState(false); // shuru te lukano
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
      const res = await careerApi.get();
      const data = (res && res.data) || {};
      applySettings(data.settings);
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      setNewCount(Number(data.new_applications) || 0);
      const l = data.limits || {};
      setLimits({
        jobs: Number(l.jobs) || DEFAULT_LIMITS.jobs,
        types: Array.isArray(l.types) && l.types.length ? l.types : DEFAULT_LIMITS.types,
        lists: { ...DEFAULT_LIMITS.lists, ...(l.lists || {}) },
        benefits: { ...DEFAULT_LIMITS.benefits, ...(l.benefits || {}) },
      });
    } catch (err) {
      setLoadError(err.status === 404 ? "The Career API is not ready on the server yet (/api/admin/career)." : err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  /* Job form er department list (age lekha gula theke) */
  const departments = useMemo(() => {
    const set = new Set();
    jobs.forEach((j) => {
      if (j.department) set.add(j.department);
    });
    return Array.from(set).sort();
  }, [jobs]);

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Career page...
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

  const live = jobs.filter((j) => j.is_active && !isExpired(j)).length;
  const expired = jobs.filter((j) => j.is_active && isExpired(j)).length;

  return (
    <div className="bna ofa aba mca cta cra">
      {/* ---------- Upore choto hishab ---------- */}
      <div className="cra-stats">
        <div className="cra-stat">
          <span className="cra-stat-icon">
            <Icon name="briefcase" size={20} />
          </span>
          <div>
            <strong>{live}</strong>
            <small>Live on website</small>
          </div>
        </div>
        <div className="cra-stat">
          <span className="cra-stat-icon cra-stat-icon--gray">
            <Icon name="eyeOff" size={20} />
          </span>
          <div>
            <strong>{jobs.length - live}</strong>
            <small>Hidden or closed</small>
          </div>
        </div>
        <div className="cra-stat">
          <span className="cra-stat-icon cra-stat-icon--red">
            <Icon name="users" size={20} />
          </span>
          <div>
            <strong>{newCount}</strong>
            <small>New applications</small>
          </div>
        </div>
      </div>

      {expired > 0 && (
        <div className="bna-banner bna-banner--error cta-warn" role="alert">
          <Icon name="calendar" />
          <span>
            {plural(expired, "job is", "jobs are")} past the deadline, so the website hides {expired === 1 ? "it" : "them"}. Change the deadline in "Job posts" to show {expired === 1 ? "it" : "them"} again.
          </span>
        </div>
      )}

      {showApps ? (
        <ApplicationsCard jobs={jobs} newCount={newCount} setNewCount={setNewCount} notify={notify} onHide={() => setShowApps(false)} />
      ) : (
        <section className="bna-card mca-req-closed">
          <header className="bna-card-head">
            <span className="bna-card-icon bna-card-icon--red">
              <Icon name="users" size={22} />
            </span>
            <div className="bna-card-title">
              <h3>
                Job applications {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
              </h3>
              <p>Applications and CVs from the website are hidden. Click the button to see them, download CVs or save them as Excel.</p>
            </div>
            <button type="button" className="bna-btn" onClick={() => setShowApps(true)}>
              <Icon name="eye" size={16} /> Show applications
            </button>
          </header>
        </section>
      )}

      <ListCard
        title="Job posts"
        subtitle={`${jobs.length} of ${limits.jobs} used · ${live} live on the website. A job hides by itself after its deadline.`}
        icon="briefcase"
        addLabel="Add job"
        emptyTitle="Add the first job"
        emptyText='Like "Medical Tourism Coordinator".'
        items={jobs}
        setItems={setJobs}
        max={limits.jobs}
        api={careerApi.jobs}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => <JobRow job={x} />}
        renderForm={(props) => <JobForm {...props} limits={limits} departments={departments} />}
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

/* Job list er ekta line */
const JobRow = ({ job }) => {
  const expired = isExpired(job);
  const count = Number(job.applications_count) || 0;
  return (
    <div className="cra-job">
      <div className="cra-job-top">
        <strong>{job.title}</strong>
        {job.is_urgent && <span className="cra-badge cra-badge--red">Urgent</span>}
        {expired && <span className="cra-badge cra-badge--gray">Closed</span>}
        {!job.is_active && <span className="cra-badge cra-badge--gray">Hidden</span>}
      </div>
      <div className="cra-job-meta">
        <span className="cra-pill">{job.department}</span>
        <span>
          <Icon name="clock" size={14} /> {job.type}
        </span>
        <span>
          <Icon name="pin" size={14} /> {job.location}
        </span>
        <span className={expired ? "cra-late" : ""}>
          <Icon name="calendar" size={14} /> {job.deadline ? `Apply by ${niceDate(job.deadline)}` : "No deadline"}
        </span>
        <span className="cra-apps">
          <Icon name="users" size={14} /> {plural(count, "application", "applications")}
        </span>
      </div>
    </div>
  );
};

/* =====================================================
   WEBSITE THEKE ASHA APPLICATION
   ===================================================== */
const ApplicationsCard = ({ jobs, newCount, setNewCount, notify, onHide }) => {
  const [tab, setTab] = useState("all");
  const [jobFilter, setJobFilter] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [cvId, setCvId] = useState(null);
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
    if (jobFilter) params.set("job", jobFilter);
    return params;
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const params = filterParams();
    params.set("page", String(page));
    careerApi.apps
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
  }, [tab, query, jobFilter, page, reloadKey]);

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
      const res = await careerApi.apps.update(item.id, fd);
      applyCounts(res.counts);
      const next = res.data;
      // Onno status er tab e thakle list theke shoray
      if (tab !== "all" && next.status !== tab) setItems((l) => l.filter((x) => x.id !== item.id));
      else setItems((l) => l.map((x) => (x.id === item.id ? next : x)));
      notify(message || "Application updated.");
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
      const res = await careerApi.apps.remove(item.id);
      applyCounts(res.counts);
      setItems((l) => l.filter((x) => x.id !== item.id));
      setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
      notify(`Application ${item.ref_code} deleted.`);
      if (items.length === 1) setReloadKey((k) => k + 1);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const getCv = async (item) => {
    if (cvId) return;
    setCvId(item.id);
    try {
      await downloadCv(item);
    } catch (err) {
      notify(err.message, "error");
    }
    setCvId(null);
  };

  const countOf = (key) => (counts ? Number(counts[key]) || 0 : null);

  /* Ekhon je tab + job + search ache, oi application gula Excel e */
  const exportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await careerApi.apps.exportAll(filterParams().toString());
      const data = (res && res.data) || {};
      const rows = Array.isArray(data.items) ? data.items : [];
      if (!rows.length) {
        notify("There is no application to download.", "error");
      } else {
        downloadCsv(buildCsv(rows), `job-applications-${tab}-${todayStr()}.csv`);
        const total = Number(data.total) || rows.length;
        notify(total > rows.length ? `Downloaded the newest ${rows.length} of ${total} applications.` : `Downloaded ${plural(rows.length, "application", "applications")}.`);
      }
    } catch (err) {
      notify(errorText(err), "error");
    }
    setExporting(false);
  };

  const from = meta.total ? (meta.current_page - 1) * meta.per_page + 1 : 0;
  const to = Math.min(meta.total, from + items.length - 1);
  const filtered = !!query || tab !== "all" || !!jobFilter;

  return (
    <section className="bna-card mca-requests">
      <header className="bna-card-head">
        <span className="bna-card-icon bna-card-icon--red">
          <Icon name="users" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>
            Job applications {newCount > 0 && <span className="mca-new-badge">{newCount} new</span>}
          </h3>
          <p>Sent from the "Apply Now" form on the website. Download the CV, call the person, then change the status. "Download Excel" saves the open tab.</p>
        </div>
        <div className="mca-head-actions">
          <button type="button" className="bna-btn mca-excel-btn" onClick={exportExcel} disabled={exporting || (counts !== null && countOf("all") === 0)} title="Download the applications in this tab as an Excel file">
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
        </div>

        <div className="cra-filters">
          <div className="ofa-search cta-search">
            <Icon name="search" size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, email, ref, company" aria-label="Search applications" />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
          <select
            className="cra-job-filter"
            value={jobFilter}
            onChange={(e) => {
              setJobFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by job"
          >
            <option value="">All jobs</option>
            <option value="general">General CV (no job)</option>
            {jobs.map((j) => (
              <option key={j.id} value={String(j.id)}>
                {j.title}
              </option>
            ))}
          </select>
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
            <span className="bna-spinner" aria-hidden="true" /> Loading applications...
          </div>
        )}

        {!error && !loading && items.length === 0 && (
          <div className="mca-req-empty">
            <span>
              <Icon name="users" size={26} />
            </span>
            <strong>{query ? "No application matches your search" : filtered ? "No application here" : "No applications yet"}</strong>
            <small>{filtered ? "Try another word, tab or job." : 'When someone sends the "Apply Now" form on the website, it shows up here.'}</small>
          </div>
        )}

        {items.length > 0 && (
          <div className={`mca-req-list ${loading ? "is-loading" : ""}`}>
            {items.map((x) => (
              <article key={x.id} className={`mca-req mca-req--${x.status}`}>
                <div className="mca-req-main">
                  <div className="mca-req-who">
                    <span className="cta-ref">{x.ref_code}</span>
                    <strong>{x.full_name}</strong>
                    <a href={`tel:${str(x.phone).replace(/[\s-]/g, "")}`} className="mca-req-phone">
                      <Icon name="phone" size={14} /> {x.phone}
                    </a>
                  </div>
                  <div className="mca-req-facts">
                    <span className={`cra-for ${x.job_title ? "" : "is-general"}`}>
                      <Icon name="briefcase" size={14} /> {x.job_title || "General CV"}
                    </span>
                    <a href={`mailto:${x.email}`}>
                      <Icon name="mail" size={14} /> {x.email}
                    </a>
                    <span>
                      <Icon name="star" size={14} /> {EXPERIENCE[x.experience] || x.experience}
                    </span>
                    {(x.designation || x.current_company) && (
                      <span>
                        <Icon name="building" size={14} /> {[x.designation, x.current_company].filter(Boolean).join(" at ")}
                      </span>
                    )}
                    {x.notice_period && (
                      <span>
                        <Icon name="clock" size={14} /> Notice: {NOTICE[x.notice_period] || x.notice_period}
                      </span>
                    )}
                  </div>
                  {x.cover_letter && <p className="cta-message cra-cover">{x.cover_letter}</p>}
                  <button type="button" className="cra-cv" onClick={() => getCv(x)} disabled={cvId === x.id} title="Download CV">
                    {cvId === x.id ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="file" size={16} />}
                    <span className="cra-cv-name">{x.cv_name || "CV"}</span>
                    {x.cv_size > 0 && <small>{fileSize(x.cv_size)}</small>}
                    <Icon name="download" size={15} />
                  </button>
                  {x.admin_note && (
                    <p className="mca-req-admin">
                      <Icon name="note" size={14} /> {x.admin_note}
                    </p>
                  )}
                  <small className="mca-req-time">
                    Applied {niceTime(x.created_at)}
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

      {editing && <ApplicationNoteForm item={editing} onClose={() => setEditing(null)} onSave={update} busy={busyId === editing.id} />}

      {deleting && (
        <Modal title="Delete this application?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              The application <strong>{deleting.ref_code}</strong> from <strong>{deleting.full_name}</strong> and the CV file will be deleted. This cannot be undone. To keep it, mark it as "Rejected" instead.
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

/* ---------- Application er status + note ---------- */
const ApplicationNoteForm = ({ item, onClose, onSave, busy }) => {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(str(item.admin_note));
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    const ok = await onSave(item, { status, admin_note: note.trim() }, "Application saved.");
    if (ok === true) onClose();
    else setError(errorText(ok));
  };

  return (
    <Modal title={`${item.ref_code} · ${item.full_name}`} onClose={busy ? () => {} : onClose} wide>
      <form className="ofa-form" onSubmit={submit} noValidate>
        <div className="mca-req-summary">
          <span>
            <Icon name="briefcase" size={14} /> {item.job_title || "General CV"}
          </span>
          <span>
            <Icon name="phone" size={14} /> {item.phone}
          </span>
        </div>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note for your team" optional error={error} hint="Only admins see this. Like the interview date or salary talk.">
          <textarea rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Interview on Sunday 11 AM. Asked salary 40k." autoFocus />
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
   PAGE ER LEKHA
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
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    const email = settings.hr_email.trim();
    if (email && !EMAIL_RE.test(email)) out.hr_email = "Write a valid email address.";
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
    fd.append("benefits", JSON.stringify(settings.benefits));
    try {
      const res = await careerApi.saveSettings(fd);
      onSaved(res.data);
      notify("Career page saved.");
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

  const b = limits.benefits;

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>The top of the Career page, the "Send Your CV" box, the HR email and the benefits shown on every job.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        <section className="aba-group">
          <h4>Top of the page</h4>
          <div className="bna-row">
            {input("hero_eyebrow", "Small label above the heading", { max: 60, placeholder: "Careers at Akashbari Medical" })}
            {input("hero_title", "Heading", { max: 100, placeholder: "Join Our Team", optional: false })}
          </div>
          {input("hero_text", "Short text", { max: 400, textarea: true, rows: 2, placeholder: "Be part of a caring team that helps patients..." })}
        </section>

        <section className="aba-group">
          <h4>"Send Your CV" box</h4>
          <p className="mca-group-hint">The box under the job list, for people who don't see the right job.</p>
          <div className="bna-row">
            {input("cta_title", "Heading", { max: 100, placeholder: "Don't see the right role?" })}
            {input("cta_text", "Short text", { max: 300, placeholder: "We are always looking for caring people..." })}
          </div>
        </section>

        <section className="aba-group">
          <h4>Job details page</h4>
          {input("hr_email", "HR email", { max: 120, placeholder: "hr@yourdomain.com", icon: "mail", inputMode: "email", hint: 'Shown as "Or email your CV to ..." under the Apply button. Empty = hidden.' })}
          <Field label="Benefits & perks" optional hint={`Shown on every job that has no benefits of its own. Up to ${b.max}. Press Enter to add.`} error={listError(errors, "benefits")}>
            <div className="cra-lines">
              <ChipList items={settings.benefits} onChange={(v) => set("benefits", v)} max={b.max} maxLength={b.length} placeholder="e.g. Two festival bonuses a year" icon="star" />
            </div>
          </Field>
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
   JOB FORM (notun / edit)
   ===================================================== */
const JOB_TEXT = ["title", "department", "location", "type", "experience", "salary", "vacancy", "start_time", "end_time", "deadline", "summary", "overview"];
const JOB_LISTS = ["responsibilities", "requirements", "benefits"];

const JobForm = ({ item, api, onClose, onSaved, limits, departments }) => {
  const src = item || {};
  const initial = JOB_TEXT.reduce((o, k) => ({ ...o, [k]: str(src[k]) }), {});
  JOB_LISTS.forEach((k) => {
    initial[k] = strList(src[k]);
  });
  if (!initial.type) initial.type = limits.types[0];
  initial.is_urgent = !!src.is_urgent;
  initial.is_active = item ? !!item.is_active : true;

  const f = useItemForm({
    item,
    api,
    onSaved,
    initial,
    check: (form) => {
      const er = {};
      if (!form.title.trim()) er.title = "Write the job title.";
      if (!form.department.trim()) er.department = "Write the department.";
      if (!form.location.trim()) er.location = "Write the location.";
      const v = form.vacancy.trim();
      if (v && (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > 999)) er.vacancy = "Write a number from 1 to 999.";
      return er;
    },
    toForm: (form) => {
      const fd = new FormData();
      JOB_TEXT.forEach((k) => fd.append(k, form[k].trim()));
      JOB_LISTS.forEach((k) => fd.append(k, JSON.stringify(form[k])));
      fd.append("is_urgent", form.is_urgent ? "1" : "0");
      return fd;
    },
  });

  const e = f.errors;
  const text = (key, label, opts) => {
    const o = opts || {};
    return (
      <Field label={label} optional={!o.required} hint={o.hint} error={e[key]}>
        <input type={o.type || "text"} value={f.form[key]} maxLength={o.max} min={o.min} onChange={(ev) => f.set(key, ev.target.value)} placeholder={o.placeholder} list={o.list} inputMode={o.inputMode} autoFocus={o.autoFocus} />
      </Field>
    );
  };
  const lines = (key, label, hint, placeholder, icon) => {
    const l = limits.lists[key] || DEFAULT_LIMITS.lists[key];
    return (
      <Field label={label} optional hint={`${hint} Up to ${l.max}. Press Enter to add.`} error={listError(e, key)}>
        <div className="cra-lines">
          <ChipList items={f.form[key]} onChange={(v) => f.set(key, v)} max={l.max} maxLength={l.length} placeholder={placeholder} icon={icon} />
        </div>
      </Field>
    );
  };

  const expired = !!f.form.deadline && f.form.deadline < todayStr();

  return (
    <FormShell title={f.isNew ? "Add a job" : `Edit "${src.title}"`} f={f} onClose={onClose} submitLabel="Add job">
      <section className="cra-form-group">
        <h4>Basic info</h4>
        {text("title", "Job title", { max: 120, required: true, placeholder: "Medical Tourism Coordinator", autoFocus: true })}
        <div className="bna-row">
          {text("department", "Department", { max: 60, required: true, placeholder: "Operations", list: "cra-departments", hint: "Pick one or write a new one. The website filters by it." })}
          {text("location", "Location", { max: 80, required: true, placeholder: "Dhaka, Bangladesh" })}
        </div>
        <datalist id="cra-departments">
          {departments.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
        <div className="bna-row">
          <Field label="Job type" error={e.type}>
            <select value={f.form.type} onChange={(ev) => f.set("type", ev.target.value)}>
              {limits.types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          {text("experience", "Experience", { max: 40, placeholder: "2-4 years" })}
        </div>
        <div className="bna-row">
          {text("salary", "Salary", { max: 60, placeholder: "BDT 35,000 - 50,000 or Negotiable" })}
          {text("vacancy", "Vacancy", { max: 3, placeholder: "2", inputMode: "numeric" })}
        </div>
        <div className="bna-row">
          {text("start_time", "Office starts", { max: 20, placeholder: "9:00 AM" })}
          {text("end_time", "Office ends", { max: 20, placeholder: "6:00 PM" })}
        </div>
        <Field label="Apply before (deadline)" optional error={e.deadline} hint={expired ? "This date has passed, so the website hides this job." : "The job hides from the website after this day. Empty = always open."}>
          <div className="cra-date">
            <input type="date" value={f.form.deadline} onChange={(ev) => f.set("deadline", ev.target.value)} />
            {f.form.deadline && (
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => f.set("deadline", "")}>
                <Icon name="close" size={14} /> Clear
              </button>
            )}
          </div>
        </Field>
        <label className="ofa-active cra-urgent">
          <span className="bna-switch">
            <input type="checkbox" checked={f.form.is_urgent} onChange={(ev) => f.set("is_urgent", ev.target.checked)} />
            <span aria-hidden="true" />
          </span>
          Show the red "Urgent" tag
        </label>
      </section>

      <section className="cra-form-group">
        <h4>Details</h4>
        <Field label="Short text on the card" optional error={e.summary} hint="1-2 lines on the job list.">
          <textarea rows={2} maxLength={300} value={f.form.summary} onChange={(ev) => f.set("summary", ev.target.value)} placeholder="Plan and manage the full treatment journey of patients..." />
          <small className="bna-count">{f.form.summary.length}/300</small>
        </Field>
        <Field label="Job overview" optional error={e.overview} hint="The first part of the details page.">
          <textarea rows={4} maxLength={3000} value={f.form.overview} onChange={(ev) => f.set("overview", ev.target.value)} placeholder="As a Medical Tourism Coordinator you will..." />
          <small className="bna-count">{f.form.overview.length}/3000</small>
        </Field>
        {lines("responsibilities", "Key responsibilities", "One line each.", "e.g. Collect patient reports", "right")}
        {lines("requirements", "Requirements", "One line each.", "e.g. Bachelor's degree in any subject", "check")}
        {lines("benefits", "Benefits & perks", 'Empty = the common benefits from "Page text".', "e.g. Medical support for family", "star")}
      </section>
    </FormShell>
  );
};

/* =====================================================
   NICHER GULA Contact admin er motoi (shared parts)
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

/* =====================================================
   LIST CARD (perk card) - on/off, order, edit, delete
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


export default CareerAdmin;
