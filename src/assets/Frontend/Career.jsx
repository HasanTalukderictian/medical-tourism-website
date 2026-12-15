import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../Css/Career.css";
import { API_URL } from "../../components/api";

/* =====================================================
   CAREER PAGE ("cr-" class)  — Resort er career er moto design
   /career       -> job list (search + department filter + card)
   /career/:id   -> job details + "Apply Now" form (popup)

   App.jsx e duita route lagbe (same component):
   <Route path="/career" element={<Career />} />
   <Route path="/career/:id" element={<Career />} />

   Data ashe Laravel API theke (admin panel > Career / Jobs):
   GET  /api/career                -> page er lekha + open job gula
   POST /api/career/applications   -> Apply form + CV
   ===================================================== */

/* API ashar age / lekha khali thakle ei lekha */
const DEFAULT_SETTINGS = {
  eyebrow: "Careers at Akashbari Medical",
  title: "Join Our Team",
  text: "Be part of a caring team that helps patients get the right treatment, at home and abroad.",
  ctaTitle: "Don't see the right role?",
  ctaText: "We are always looking for caring people. Send us your CV and we will keep it for future openings.",
  hrEmail: "",
  benefits: [],
};

/* ---------------------------- DATA (API) ---------------------------- */
const str = (v) => (v === null || v === undefined ? "" : String(v));
const list = (v) => (Array.isArray(v) ? v.map(str).filter((x) => x.trim() !== "") : []);

/* API er settings -> page er lekha */
const toSettings = (s) => {
  const x = s || {};
  return {
    eyebrow: str(x.hero_eyebrow),
    title: str(x.hero_title) || DEFAULT_SETTINGS.title,
    text: str(x.hero_text),
    ctaTitle: str(x.cta_title) || DEFAULT_SETTINGS.ctaTitle,
    ctaText: str(x.cta_text),
    hrEmail: str(x.hr_email),
    benefits: list(x.benefits),
  };
};

/* API er job -> card / details er job */
const toJob = (j) => ({
  id: j.id,
  title: str(j.title),
  department: str(j.department),
  location: str(j.location),
  type: str(j.type),
  experience: str(j.experience),
  salary: str(j.salary),
  vacancy: j.vacancy || "",
  startTime: str(j.start_time),
  endTime: str(j.end_time),
  posted: str(j.posted),
  deadline: str(j.deadline_label),
  urgent: !!j.is_urgent,
  summary: str(j.summary),
  overview: str(j.overview),
  responsibilities: list(j.responsibilities),
  requirements: list(j.requirements),
  benefits: list(j.benefits),
});

/* List theke details e gele abar load na kore (1 minute porjonto) */
const CACHE_MS = 60 * 1000;
let cached = null; // { at, data }

const fetchCareer = async () => {
  const res = await fetch(`${API_URL}/career`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const d = (json && json.data) || {};
  return {
    settings: toSettings(d.settings),
    jobs: Array.isArray(d.jobs) ? d.jobs.map(toJob) : [],
  };
};

/* status: "loading" | "ready" | "error" */
const useCareer = () => {
  const [state, setState] = useState(() =>
    cached ? { status: "ready", ...cached.data } : { status: "loading", settings: DEFAULT_SETTINGS, jobs: [] }
  );
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (reload === 0 && cached && Date.now() - cached.at < CACHE_MS) return undefined;
    let alive = true;
    fetchCareer()
      .then((data) => {
        cached = { at: Date.now(), data };
        if (alive) setState({ status: "ready", ...data });
      })
      .catch(() => {
        // Ager data thakle oita-i thake, na thakle error
        if (alive) setState((s) => (cached ? s : { ...s, status: "error" }));
      });
    return () => {
      alive = false;
    };
  }, [reload]);

  const retry = () => {
    setState((s) => ({ ...s, status: "loading" }));
    setReload((r) => r + 1);
  };

  return [state, retry];
};

const ALL = "ALL";

/* ---------------------------- FORM SETTINGS ---------------------------- */
const MAX_MB = 5;
const OK_EXT = [".pdf", ".doc", ".docx"];

const EXPERIENCE = [
  { value: "entry", label: "Fresh Graduate / Entry Level" },
  { value: "1-2", label: "1–2 years" },
  { value: "3-5", label: "3–5 years" },
  { value: "5-10", label: "5–10 years" },
  { value: "10+", label: "10+ years" },
];

const NOTICE = [
  { value: "immediate", label: "Immediate" },
  { value: "15-days", label: "15 days" },
  { value: "30-days", label: "30 days" },
  { value: "45-days", label: "45 days" },
  { value: "60-days", label: "60 days" },
  { value: "90-days", label: "90 days" },
];

/* Server er field naam -> form er field naam */
const SERVER_FIELDS = {
  full_name: "fullName",
  email: "email",
  phone: "phone",
  experience: "experience",
  current_company: "currentCompany",
  designation: "designation",
  notice_period: "noticePeriod",
  cover_letter: "coverLetter",
};

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  experience: "",
  currentCompany: "",
  designation: "",
  noticePeriod: "",
  coverLetter: "",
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
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 13h6M9 17h4" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  money: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 9v.01M18 15v.01" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const codeOf = (id) => `#${String(id).padStart(3, "0")}`;
const typeClass = (t) => String(t || "").toLowerCase().replace(/[^a-z]/g, "");

/* ================================================================
   LIST PAGE  (/career)
   ================================================================ */
const JobCard = ({ job, index }) => (
  <article className="cr-card" style={{ "--i": index }}>
    <div className="cr-card-top">
      <span className="cr-pill">{job.department}</span>
      <span className="cr-code">{codeOf(job.id)}</span>
    </div>

    <div className="cr-card-tags">
      <span className={`cr-type cr-type--${typeClass(job.type)}`}>{job.type}</span>
      {job.urgent && <span className="cr-urgent">Urgent</span>}
    </div>

    <h3 className="cr-title">
      <Link to={`/career/${job.id}`}>{job.title}</Link>
    </h3>
    <p className="cr-desc">{job.summary}</p>

    <ul className="cr-meta">
      <li>
        <Icon name="pin" size={15} /> <span>{job.location}</span>
      </li>
      <li>
        <Icon name="briefcase" size={15} /> <span>{job.experience}</span>
      </li>
      <li>
        <Icon name="calendar" size={15} /> <span>{job.deadline ? `Apply by ${job.deadline}` : "Open until filled"}</span>
      </li>
    </ul>

    <Link to={`/career/${job.id}`} className="cr-btn">
      View Details <Icon name="arrow" size={16} />
    </Link>
  </article>
);

const JobList = ({ jobs, settings, status, onRetry, onGeneral }) => {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState(ALL);

  const departments = useMemo(() => {
    const set = new Set(jobs.map((j) => j.department));
    return [ALL, ...Array.from(set).sort()];
  }, [jobs]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (dept !== ALL && j.department !== dept) return false;
      if (!q) return true;
      return [j.title, j.department, j.location, j.type].some((v) => String(v).toLowerCase().includes(q));
    });
  }, [query, dept, jobs]);

  const countFor = (d) => (d === ALL ? jobs.length : jobs.filter((j) => j.department === d).length);

  const clear = () => {
    setQuery("");
    setDept(ALL);
  };

  return (
    <main className="cr-page">
      {/* ================= HERO ================= */}
      <section className="cr-hero">
        <div className="cr-container">
          {settings.eyebrow && (
            <span className="cr-eyebrow">
              <span className="cr-eyebrow-line" />
              {settings.eyebrow}
              <span className="cr-eyebrow-line" />
            </span>
          )}
          <h1 className="cr-hero-title">{settings.title}</h1>
          {settings.text && <p className="cr-hero-text">{settings.text}</p>}

          {jobs.length > 0 && (
            <div className="cr-stats">
              <div className="cr-stat">
                <strong>{jobs.length}</strong>
                <span>Open Positions</span>
              </div>
              <div className="cr-stat-divider" />
              <div className="cr-stat">
                <strong>{departments.length - 1}</strong>
                <span>Departments</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= JOBS ================= */}
      <section className="cr-body">
        <div className="cr-container">
          {jobs.length > 0 && (
            <div className="cr-toolbar">
              <div className="cr-search">
                <Icon name="search" size={18} />
                <input
                  type="text"
                  placeholder="Search by position, location or department..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search jobs"
                />
                {query && (
                  <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                    <Icon name="x" size={16} />
                  </button>
                )}
              </div>

              <div className="cr-chips" role="group" aria-label="Filter by department">
                {departments.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={dept === d}
                    className={`cr-chip ${dept === d ? "active" : ""}`}
                    onClick={() => setDept(d)}
                  >
                    {d === ALL ? "All" : d}
                    <span>{countFor(d)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {jobs.length > 0 && (
            <p className="cr-count" role="status">
              Showing <strong>{list.length}</strong> of {jobs.length} positions
            </p>
          )}

          {status === "loading" && jobs.length === 0 ? (
            <div className="cr-state cr-state--loading" role="status">
              <span className="cr-spinner" aria-hidden="true" />
              <h3>Loading open positions...</h3>
              <p>Please wait a moment.</p>
            </div>
          ) : status === "error" && jobs.length === 0 ? (
            <div className="cr-state" role="alert">
              <Icon name="alert" size={40} />
              <h3>Could not load the jobs</h3>
              <p>Please check your internet connection and try again.</p>
              <button type="button" className="cr-btn cr-btn-inline cr-btn-outline" onClick={onRetry}>
                Try again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="cr-state">
              <Icon name="briefcase" size={40} />
              <h3>No openings right now</h3>
              <p>Please check back later for new positions.</p>
            </div>
          ) : list.length === 0 ? (
            <div className="cr-state">
              <Icon name="search" size={40} />
              <h3>No matching positions</h3>
              <p>Try a different keyword or department.</p>
              <button type="button" className="cr-btn cr-btn-inline cr-btn-outline" onClick={clear}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="cr-grid">
              {list.map((job, i) => (
                <JobCard key={job.id} job={job} index={i} />
              ))}
            </div>
          )}

          <div className="cr-cta">
            <div>
              <h3>{settings.ctaTitle}</h3>
              {settings.ctaText && <p>{settings.ctaText}</p>}
            </div>
            <button type="button" className="cr-btn cr-btn-inline cr-btn-light" onClick={onGeneral}>
              Send Your CV <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

/* ================================================================
   DETAILS PAGE  (/career/:id)
   ================================================================ */
const DetailSection = ({ title, items, icon, extra = "" }) => {
  if (!items || items.length === 0) return null;
  return (
    <section className="cd-section">
      <h2 className="cd-section-title">{title}</h2>
      <ul className={`cd-list ${extra}`}>
        {items.map((it) => (
          <li key={it} className="cd-list-item">
            <span className="cd-list-icon">{icon}</span>
            {it}
          </li>
        ))}
      </ul>
    </section>
  );
};

const JobDetails = ({ job, jobs, settings, status, onRetry, onApply }) => {
  if (!job && status === "loading") {
    return (
      <main className="cr-page">
        <div className="cd-container">
          <div className="cd-wrapper">
            <div className="cr-state cr-state--loading" role="status">
              <span className="cr-spinner" aria-hidden="true" />
              <h3>Loading job details...</h3>
              <p>Please wait a moment.</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!job && status === "error") {
    return (
      <main className="cr-page">
        <div className="cd-container">
          <div className="cd-wrapper">
            <div className="cd-error" role="alert">
              <span className="cd-error-icon"><Icon name="alert" size={30} /></span>
              <h2>Could not load this job</h2>
              <p>Please check your internet connection and try again.</p>
              <button type="button" className="cr-btn cr-btn-inline cr-btn-outline" onClick={onRetry}>
                Try again
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="cr-page">
        <div className="cd-container">
          <div className="cd-wrapper">
            <div className="cd-error">
              <span className="cd-error-icon"><Icon name="alert" size={30} /></span>
              <h2>Job not found</h2>
              <p>This job may have been removed or closed.</p>
              <Link to="/career" className="cd-back">
                <Icon name="back" size={15} /> Back to Careers
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const meta = [
    { icon: "layers", label: "Job Role", value: job.department },
    { icon: "money", label: "Salary", value: job.salary },
    { icon: "briefcase", label: "Job Type", value: job.type },
    { icon: "sun", label: "Start Time", value: job.startTime },
    { icon: "moon", label: "End Time", value: job.endTime },
    { icon: "pin", label: "Location", value: job.location },
    { icon: "clock", label: "Experience", value: job.experience },
    { icon: "users", label: "Vacancy", value: job.vacancy ? String(job.vacancy) : "" },
  ];

  const others = jobs.filter((j) => j.id !== job.id).slice(0, 3);
  const benefits = job.benefits.length ? job.benefits : settings.benefits;

  return (
    <main className="cr-page">
      <div className="cd-container">
        <div className="cd-wrapper">
          <Link to="/career" className="cd-back">
            <Icon name="back" size={15} /> Back to Careers
          </Link>

          {/* ---- Header ---- */}
          <div className="cd-header">
            <div className="cd-header-top">
              <span className="cd-eyebrow">Job Details · {codeOf(job.id)}</span>
              <div className="cd-header-tags">
                <span className={`cr-type cr-type--${typeClass(job.type)}`}>{job.type}</span>
                {job.urgent && <span className="cr-urgent">Urgent</span>}
              </div>
            </div>

            <h1 className="cd-title">{job.title}</h1>

            <div className="cd-meta-grid">
              {meta.map((m) => (
                <div key={m.label} className="cd-meta-item">
                  <span className="cd-meta-icon"><Icon name={m.icon} size={17} /></span>
                  <div>
                    <span className="cd-meta-label">{m.label}</span>
                    <span className="cd-meta-value">{m.value || "N/A"}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="cd-dates">
              <span>
                <Icon name="calendar" size={15} /> Posted <b>{job.posted}</b>
              </span>
              {job.deadline && (
                <span className="cd-deadline">
                  <Icon name="flag" size={15} /> Apply before <b>{job.deadline}</b>
                </span>
              )}
            </div>
          </div>

          {/* ---- Body ---- */}
          <section className="cd-section">
            <h2 className="cd-section-title">Job Overview</h2>
            <p className="cd-text">{job.overview || job.summary}</p>
          </section>

          <DetailSection title="Key Responsibilities" items={job.responsibilities} icon="▸" />
          <DetailSection title="Requirements" items={job.requirements} icon="✓" />
          <DetailSection title="Benefits & Perks" items={benefits} icon="✦" extra="cd-list--benefits" />

          {/* ---- Apply ---- */}
          <section className="cd-apply">
            <h2 className="cd-apply-title">Apply Now</h2>
            <p className="cd-apply-text">
              Ready to join our team? Submit your application today and start your journey with us!
            </p>
            <button type="button" className="cd-apply-btn" onClick={onApply}>
              Apply Now <Icon name="arrow" size={17} />
            </button>
            {settings.hrEmail && (
              <p className="cd-apply-mail">
                <Icon name="mail" size={15} /> Or email your CV to <a href={`mailto:${settings.hrEmail}`}>{settings.hrEmail}</a>
              </p>
            )}
          </section>
        </div>

        {/* ---- More jobs ---- */}
        {others.length > 0 && (
          <div className="cd-more">
            <div className="cd-more-head">
              <h2>More open positions</h2>
              <Link to="/career" className="cd-more-all">
                View all jobs <Icon name="arrow" size={15} />
              </Link>
            </div>
            <div className="cr-grid">
              {others.map((j, i) => (
                <JobCard key={j.id} job={j} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

/* ================================================================
   APPLY FORM (popup)
   ================================================================ */
const ApplyModal = ({ job, onClose, onDone }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [cv, setCv] = useState(null);
  const [cvError, setCvError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [trap, setTrap] = useState(""); // lukano field: bot puron kore, manush na
  const firstRef = useRef(null);

  const experienced = form.experience !== "" && form.experience !== "entry";
  const title = job ? job.title : "General Application";

  /* Esc chaple bondho (pathano cholle na), pichoner page scroll bondho */
  const closeRef = useRef(onClose);
  const sendingRef = useRef(false);
  closeRef.current = onClose;
  sendingRef.current = sending;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !sendingRef.current) closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (firstRef.current) firstRef.current.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
    };
  }, []);

  const change = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const pickFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const dot = file.name.lastIndexOf(".");
    const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
    if (!OK_EXT.includes(ext)) {
      setCv(null);
      setCvError("Please upload a PDF or Word document (.pdf, .doc, .docx).");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setCv(null);
      setCvError(`File is too large. Max size is ${MAX_MB}MB.`);
      e.target.value = "";
      return;
    }
    setCv(file);
    setCvError("");
  };

  const validate = () => {
    const er = {};
    if (!form.fullName.trim()) er.fullName = "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = "Please enter a valid email.";
    if (!/^\+?[0-9][0-9\s-]{6,24}$/.test(form.phone.trim())) er.phone = "Please enter a valid phone number.";
    if (!form.experience) er.experience = "Please select your experience.";
    if (experienced) {
      if (!form.currentCompany.trim()) er.currentCompany = "Please enter your company name.";
      if (!form.designation.trim()) er.designation = "Please enter your designation.";
      if (!form.noticePeriod) er.noticePeriod = "Please select your notice period.";
    }
    setErrors(er);
    if (!cv) setCvError("Please attach your CV/resume.");
    return Object.keys(er).length === 0 && !!cv;
  };

  const submit = async (e) => {
    e.preventDefault();
    setSendError("");
    if (!validate()) return;

    setSending(true);
    const data = new FormData();
    if (job) data.append("job_id", String(job.id));
    data.append("full_name", form.fullName.trim());
    data.append("email", form.email.trim());
    data.append("phone", form.phone.trim());
    data.append("experience", form.experience);
    if (experienced) {
      data.append("current_company", form.currentCompany.trim());
      data.append("designation", form.designation.trim());
      data.append("notice_period", form.noticePeriod);
    }
    if (form.coverLetter.trim()) data.append("cover_letter", form.coverLetter.trim());
    data.append("resume", cv);
    data.append("cr_trap", trap);

    let res;
    try {
      res = await fetch(`${API_URL}/career/applications`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
    } catch {
      setSendError("Cannot reach the server. Please check your internet connection and try again.");
      setSending(false);
      return;
    }

    let json = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (res.ok && json && json.status !== false) {
      onDone({
        name: form.fullName.trim().split(" ")[0],
        ref: json.data && json.data.ref_code ? json.data.ref_code : "",
      });
      return;
    }

    /* Server er error form e dekhai */
    if (res.status === 422 && json && json.errors) {
      const er = {};
      let other = "";
      Object.keys(json.errors).forEach((k) => {
        const msg = Array.isArray(json.errors[k]) ? json.errors[k][0] : String(json.errors[k]);
        if (k === "resume") setCvError(msg);
        else if (SERVER_FIELDS[k]) er[SERVER_FIELDS[k]] = msg;
        else if (!other) other = msg;
      });
      setErrors(er);
      setSendError(other || "Please fix the marked fields.");
    } else if (res.status === 429) {
      setSendError("Too many tries. Please wait a minute and try again.");
    } else if (res.status === 413) {
      setCvError(`File is too large. Max size is ${MAX_MB}MB.`);
    } else {
      setSendError((json && json.message) || "Failed to submit application. Please try again.");
    }
    setSending(false);
  };

  const err = (k) => (errors[k] ? <span className="ap-error">{errors[k]}</span> : null);

  return (
    <div
      className="ap-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !sending) onClose();
      }}
    >
      <div className="ap-modal" role="dialog" aria-modal="true" aria-labelledby="ap-title">
        <div className="ap-header">
          <div className="ap-eyebrow">Application Form</div>
          <h2 id="ap-title" className="ap-title">Apply for Position</h2>
          <p className="ap-position">
            Position: <b>{title}</b>
          </p>
          <button type="button" className="ap-close" onClick={onClose} disabled={sending} aria-label="Close application form">
            <Icon name="x" size={20} />
          </button>
        </div>

        <form className="ap-body" onSubmit={submit} noValidate>
          <div className="ap-row">
            <div className={`ap-group ${errors.fullName ? "has-error" : ""}`}>
              <label className="ap-label" htmlFor="ap-name">
                Full Name<span className="ap-req">*</span>
              </label>
              <input
                ref={firstRef}
                id="ap-name"
                name="fullName"
                type="text"
                maxLength={80}
                className="ap-input"
                placeholder="Your full name"
                autoComplete="name"
                value={form.fullName}
                onChange={change}
              />
              {err("fullName")}
            </div>
            <div className={`ap-group ${errors.email ? "has-error" : ""}`}>
              <label className="ap-label" htmlFor="ap-email">
                Email Address<span className="ap-req">*</span>
              </label>
              <input
                id="ap-email"
                name="email"
                type="email"
                maxLength={120}
                className="ap-input"
                placeholder="you@example.com"
                autoComplete="email"
                value={form.email}
                onChange={change}
              />
              {err("email")}
            </div>
          </div>

          <div className="ap-row">
            <div className={`ap-group ${errors.phone ? "has-error" : ""}`}>
              <label className="ap-label" htmlFor="ap-phone">
                Phone Number<span className="ap-req">*</span>
              </label>
              <input
                id="ap-phone"
                name="phone"
                type="tel"
                maxLength={30}
                className="ap-input"
                placeholder="+880 1XXX-XXXXXX"
                autoComplete="tel"
                value={form.phone}
                onChange={change}
              />
              {err("phone")}
            </div>
            <div className={`ap-group ${errors.experience ? "has-error" : ""}`}>
              <label className="ap-label" htmlFor="ap-exp">
                Years of Experience<span className="ap-req">*</span>
              </label>
              <select id="ap-exp" name="experience" className="ap-input" value={form.experience} onChange={change}>
                <option value="">Select experience</option>
                {EXPERIENCE.map((x) => (
                  <option key={x.value} value={x.value}>
                    {x.label}
                  </option>
                ))}
              </select>
              {err("experience")}
            </div>
          </div>

          {experienced && (
            <>
              <div className="ap-row">
                <div className={`ap-group ${errors.currentCompany ? "has-error" : ""}`}>
                  <label className="ap-label" htmlFor="ap-company">
                    Current Company Name<span className="ap-req">*</span>
                  </label>
                  <input
                    id="ap-company"
                    name="currentCompany"
                    type="text"
                    maxLength={100}
                    className="ap-input"
                    placeholder="Company name"
                    value={form.currentCompany}
                    onChange={change}
                  />
                  {err("currentCompany")}
                </div>
                <div className={`ap-group ${errors.designation ? "has-error" : ""}`}>
                  <label className="ap-label" htmlFor="ap-designation">
                    Designation<span className="ap-req">*</span>
                  </label>
                  <input
                    id="ap-designation"
                    name="designation"
                    type="text"
                    maxLength={80}
                    className="ap-input"
                    placeholder="Your designation"
                    value={form.designation}
                    onChange={change}
                  />
                  {err("designation")}
                </div>
              </div>
              <div className="ap-row">
                <div className={`ap-group ap-full ${errors.noticePeriod ? "has-error" : ""}`}>
                  <label className="ap-label" htmlFor="ap-notice">
                    Notice Period<span className="ap-req">*</span>
                  </label>
                  <select id="ap-notice" name="noticePeriod" className="ap-input" value={form.noticePeriod} onChange={change}>
                    <option value="">Select notice period</option>
                    {NOTICE.map((x) => (
                      <option key={x.value} value={x.value}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                  {err("noticePeriod")}
                </div>
              </div>
            </>
          )}

          <div className="ap-row">
            <div className={`ap-group ap-full ${cvError ? "has-error" : ""}`}>
              <span className="ap-label">
                CV / Resume<span className="ap-req">*</span>
              </span>
              {cv ? (
                <div className="ap-file">
                  <span className="ap-file-icon"><Icon name="file" size={22} /></span>
                  <div className="ap-file-info">
                    <span className="ap-file-name">{cv.name}</span>
                    <span className="ap-file-size">{(cv.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                  <button
                    type="button"
                    className="ap-file-remove"
                    aria-label="Remove uploaded file"
                    onClick={() => {
                      setCv(null);
                      setCvError("");
                    }}
                  >
                    <Icon name="x" size={16} />
                  </button>
                </div>
              ) : (
                <label className="ap-drop">
                  <span className="ap-drop-icon"><Icon name="upload" size={24} /></span>
                  <span className="ap-drop-text">Click to upload your CV/resume</span>
                  <span className="ap-drop-hint">PDF or Word · Max {MAX_MB}MB</span>
                  <input type="file" className="ap-drop-input" accept={OK_EXT.join(",")} onChange={pickFile} />
                </label>
              )}
              {cvError && <span className="ap-error">{cvError}</span>}
            </div>
          </div>

          <div className="ap-row">
            <div className={`ap-group ap-full ${errors.coverLetter ? "has-error" : ""}`}>
              <label className="ap-label" htmlFor="ap-letter">
                Cover Letter / Additional Information
              </label>
              <textarea
                id="ap-letter"
                name="coverLetter"
                rows="4"
                maxLength={2000}
                className="ap-input ap-textarea"
                placeholder="Tell us why you're interested in this position..."
                value={form.coverLetter}
                onChange={change}
              />
              {err("coverLetter")}
            </div>
          </div>

       

          <p className="ap-note">
            By submitting this form, you agree to be contacted for recruitment purposes. We respect your privacy and
            never share your information.
          </p>

          {sendError && (
            <p className="ap-alert" role="alert">
              {sendError}
            </p>
          )}

          <div className="ap-actions">
            <button type="button" className="ap-cancel" onClick={onClose} disabled={sending}>
              Cancel
            </button>
            <button type="submit" className="ap-submit" disabled={sending}>
              {sending ? (
                <>
                  <span className="ap-spinner" aria-hidden="true" /> Submitting...
                </>
              ) : (
                "Submit Application"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SuccessToast = ({ info, onClose }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  /* 4 second por nijei bondho (click korleo bondho) */
  useEffect(() => {
    const t = setTimeout(() => closeRef.current(), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="ap-toast" role="alert" aria-live="polite" onClick={onClose}>
      <div className="ap-toast-box">
        <div className="ap-toast-icon"><Icon name="check" size={32} /></div>
        <h3 className="ap-toast-title">Thank You{info.name ? `, ${info.name}` : ""}!</h3>
        <p className="ap-toast-msg">Your application has been submitted successfully.</p>
        <p className="ap-toast-sub">Our HR team will review your application and contact you.</p>
        {info.ref && (
          <span className="ap-toast-ref">
            Reference: <b>{info.ref}</b>
          </span>
        )}
        <div className="ap-toast-dots">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE
   ================================================================ */
const Career = () => {
  const { id } = useParams();
  const [applyFor, setApplyFor] = useState(null); // null = bondho, {job} = khola
  const [done, setDone] = useState(null);

  const [data, retry] = useCareer();

  const job = id ? data.jobs.find((j) => String(j.id) === String(id)) || null : null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const closeModal = () => setApplyFor(null);

  return (
    <>
      {id ? (
        <JobDetails job={job} jobs={data.jobs} settings={data.settings} status={data.status} onRetry={retry} onApply={() => setApplyFor({ job })} />
      ) : (
        <JobList jobs={data.jobs} settings={data.settings} status={data.status} onRetry={retry} onGeneral={() => setApplyFor({ job: null })} />
      )}

      {applyFor && (
        <ApplyModal
          job={applyFor.job}
          onClose={closeModal}
          onDone={(info) => {
            setApplyFor(null);
            setDone(info);
          }}
        />
      )}

      {done && <SuccessToast info={done} onClose={() => setDone(null)} />}
    </>
  );
};

export default Career;