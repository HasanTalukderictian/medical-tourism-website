import { useEffect, useMemo, useRef, useState } from "react";
import "../../Css/Team.css";
import { API_URL } from "../../components/api";

/* =====================================================================
   WEBSITE > COMPANY > TEAM
   Shob data ashe: GET /api/team  (Admin > Company > Team theke)
   Server na pele nicher DEMO data dekhay, tai page kokhono faka thake na.
   Admin e kono section er shob item off korle oi section dekhabe na.
   ===================================================================== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&h=700&q=80`;

const DEMO_SETTINGS = {
  hero_chip: "Our Team",
  hero_title: "The people who",
  hero_highlight: "walk with you",
  hero_title_end: "on every step",
  hero_text:
    "Coordinators, doctors, visa experts, and on-ground helpers in Bangladesh and abroad, all working together so you can focus on getting better.",
  members_label: "Team members",
  offices_value: "5",
  offices_label: "Offices & desks",
  support_value: "24/7",
  support_label: "Support",
  mosaic_badge: "Caring for patients like family",
  leaders_label: "Leadership",
  leaders_title: "Meet the people leading the way",
  people_label: "Our People",
  people_title: "The team behind every journey",
  people_text: "Hover or focus a card to see languages and contact details.",
  values_label: "How We Work",
  values_title: "What every team member promises",
  values_text: "Different roles, one shared promise: patients first, always.",
};

const DEMO_LEADERS = [
  {
    name: "Md. Kamal Hossain",
    role: "Founder & Managing Director",
    photo: u("photo-1560250097-0b93528c311a"),
    bio: "Started Akashbari Medical with one simple goal: no patient from Bangladesh should feel alone when they go abroad for treatment. Leads partnerships and company strategy.",
    quote: "Every patient is family. We stay with them from the first call until they are home.",
    email: "",
    linkedin: "",
  },
  {
    name: "Dr. Farhana Rahman",
    role: "Medical Director",
    photo: u("photo-1594824476967-48c8b964273f"),
    bio: "A physician with years of clinical experience. Reviews patient reports, guides treatment choices, and works with partner hospitals on care quality.",
    quote: "The right hospital and the right doctor make all the difference.",
    email: "",
    linkedin: "",
  },
  {
    name: "Tanvir Ahmed",
    role: "Head of Operations",
    photo: u("photo-1507003211169-0a1dd7228f2d"),
    bio: "Runs visa, travel, accommodation, and on-ground support so every trip goes smoothly. Manages our teams in Bangladesh and abroad.",
    quote: "Good planning means patients can focus only on getting better.",
    email: "",
    linkedin: "",
  },
];

const DEMO_DEPARTMENTS = [
  { id: "care", label: "Patient Care" },
  { id: "medical", label: "Medical Team" },
  { id: "travel", label: "Visa & Travel" },
  { id: "abroad", label: "International Desk" },
  { id: "support", label: "Support & Admin" },
];

const DEMO_MEMBERS = [
  { name: "Nusrat Jahan", role: "Senior Patient Coordinator", dept: "care", city: "Dhaka", photo: u("photo-1573496359142-b8d87734a5a2"), langs: ["Bangla", "English", "Hindi"] },
  { name: "Arif Hasan", role: "Patient Coordinator", dept: "care", city: "Chattogram", photo: u("photo-1500648767791-00dcc994a43e"), langs: ["Bangla", "English"] },
  { name: "Sadia Islam", role: "Patient Relations Executive", dept: "care", city: "Dhaka", photo: u("photo-1438761681033-6461ffad8d80"), langs: ["Bangla", "English"] },
  { name: "Dr. Mahmudul Hasan", role: "Medical Officer", dept: "medical", city: "Dhaka", photo: u("photo-1612349317150-e413f6a5b16d"), langs: ["Bangla", "English"] },
  { name: "Dr. Shirin Akter", role: "Medical Report Reviewer", dept: "medical", city: "Dhaka", photo: u("photo-1559839734-2b71ea197ec2"), langs: ["Bangla", "English"] },
  { name: "Rakib Chowdhury", role: "Visa Specialist", dept: "travel", city: "Dhaka", photo: u("photo-1472099645785-5658abf4ff4e"), langs: ["Bangla", "English"] },
  { name: "Mitu Sultana", role: "Ticketing & Travel Executive", dept: "travel", city: "Sylhet", photo: u("photo-1544005313-94ddf0286df2"), langs: ["Bangla", "English"] },
  { name: "Sourav Das", role: "International Coordinator", dept: "abroad", city: "Kolkata, India", photo: u("photo-1506794778202-cad84cf45f1d"), langs: ["Bangla", "Hindi", "English"] },
  { name: "Priya Nair", role: "Hospital Liaison", dept: "abroad", city: "Chennai, India", photo: u("photo-1580489944761-15a19d654956"), langs: ["Tamil", "Hindi", "English"] },
  { name: "Anan Chaiyaporn", role: "Patient Assistant", dept: "abroad", city: "Bangkok, Thailand", photo: u("photo-1519085360753-af0119f7cbe7"), langs: ["Thai", "English"] },
  { name: "Habibur Rahman", role: "Accounts & Admin", dept: "support", city: "Dhaka", photo: u("photo-1463453091185-61582044d556"), langs: ["Bangla", "English"] },
  { name: "Farzana Yasmin", role: "Customer Support Lead", dept: "support", city: "Dhaka", photo: u("photo-1487412720507-e7ab37603c6f"), langs: ["Bangla", "English"] },
];

const DEMO_VALUES = [
  { icon: "heart", title: "Care like family", text: "We treat every patient the way we would want our own parents treated." },
  { icon: "shield", title: "Honest advice", text: "Clear costs and real options. We never push a hospital for profit." },
  { icon: "clock", title: "Always available", text: "Someone from our team is reachable 24/7, wherever you are." },
  { icon: "globe", title: "With you abroad", text: "Our people on the ground help you at the airport, hotel, and hospital." },
];

/* API er manush -> page er manush */
const toPerson = (x) => ({
  id: x.id,
  name: x.name || "",
  role: x.role || "",
  photo: x.photo_url || "",
  bio: x.bio || "",
  quote: x.quote || "",
  email: x.email || "",
  linkedin: x.linkedin || "",
  city: x.city || "",
  langs: Array.isArray(x.languages) ? x.languages : [],
  dept: x.department ? x.department.slug : "",
});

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
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  language: <><path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 7-6 8" /><path d="M13 21l4-9 4 9M14.5 18h5" /></>,
  quote: <path d="M4 18v-5.5C4 8.4 6.2 6 10 5.5V8c-2 .5-3 1.7-3 4h3v6zm10 0v-5.5c0-4.1 2.2-6.5 6-7V8c-2 .5-3 1.7-3 4h3v6z" fill="currentColor" stroke="none" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

const Icon = ({ name, size = 22 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ------------------- Helpers ------------------- */
const useInView = (threshold = 0.12) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
};

const Reveal = ({ children, className = "", delay = 0, as: Tag = "div", style, ...rest }) => {
  const [ref, shown] = useInView();
  return (
    <Tag ref={ref} className={`tm-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s`, ...style }} {...rest}>
      {children}
    </Tag>
  );
};

const initialsOf = (name) =>
  name
    .replace(/^(Dr\.|Md\.)\s*/gi, "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// Photo, na thakle initials
const Photo = ({ p, className = "" }) => {
  const [failed, setFailed] = useState(!p.photo);

  // Chobi bodlale abar try kore
  useEffect(() => {
    setFailed(!p.photo);
  }, [p.photo]);

  return (
    <span className={`tm-photo ${className}`}>
      {failed ? <b>{initialsOf(p.name)}</b> : <img src={p.photo} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
};

const Socials = ({ p }) =>
  p.email || p.linkedin ? (
    <span className="tm-socials">
      {p.email && (
        <a href={`mailto:${p.email}`} aria-label={`Email ${p.name}`}>
          <Icon name="mail" size={16} />
        </a>
      )}
      {p.linkedin && (
        <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn`}>
          <Icon name="linkedin" size={16} />
        </a>
      )}
    </span>
  ) : null;

/* ---------------------------- PAGE ---------------------------- */
const Team = () => {
  const [settings, setSettings] = useState(DEMO_SETTINGS);
  const [leaders, setLeaders] = useState(DEMO_LEADERS);
  const [departments, setDepartments] = useState(DEMO_DEPARTMENTS);
  const [members, setMembers] = useState(DEMO_MEMBERS);
  const [values, setValues] = useState(DEMO_VALUES);
  const [dept, setDept] = useState("all");
  const [active, setActive] = useState(0); // leader spotlight

  /* ---------- Server theke data ---------- */
  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/team`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json) => {
        const data = (json && json.data) || {};
        setSettings({ ...DEMO_SETTINGS, ...(data.settings || {}) });
        setLeaders(Array.isArray(data.leaders) ? data.leaders.map(toPerson) : []);
        setMembers(Array.isArray(data.members) ? data.members.map(toPerson) : []);
        setDepartments(Array.isArray(data.departments) ? data.departments.map((d) => ({ id: d.slug, label: d.name })) : []);
        setValues(Array.isArray(data.values) ? data.values : []);
        setDept("all");
        setActive(0);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Team API load hoy ni, demo data dekhacchi:", err.message);
      });

    return () => ctrl.abort();
  }, []);

  // Shudhu je department e manush ache shegulai filter button hobe
  const filters = useMemo(() => {
    const used = departments.filter((d) => members.some((m) => m.dept === d.id));
    return [{ id: "all", label: "Everyone" }].concat(used);
  }, [departments, members]);

  // Bachai kora department ar na thakle "Everyone" e ferot
  useEffect(() => {
    if (!filters.some((f) => f.id === dept)) setDept("all");
  }, [filters, dept]);

  useEffect(() => {
    if (active >= leaders.length) setActive(0);
  }, [active, leaders.length]);

  const list = useMemo(() => (dept === "all" ? members : members.filter((m) => m.dept === dept)), [dept, members]);
  const countOf = (id) => (id === "all" ? members.length : members.filter((m) => m.dept === id).length);
  const labelOf = (id) => {
    const d = departments.find((x) => x.id === id);
    return d ? d.label : "";
  };
  const total = leaders.length + members.length;
  const L = leaders[Math.min(active, leaders.length - 1)];
  const stack = leaders.concat(members).slice(0, 5);
  const s = settings;

  return (
    <main className="tm-page">
      {/* ================= HERO ================= */}
      <section className="tm-hero">
        <div className={`tm-container tm-hero-grid ${stack.length ? "" : "tm-hero-grid--solo"}`}>
          <div className="tm-hero-text">
            {s.hero_chip && (
              <span className="tm-chip tm-in" style={{ "--d": "0s" }}>
                <Icon name="users" size={16} /> {s.hero_chip}
              </span>
            )}
            <h1 className="tm-in" style={{ "--d": "0.1s" }}>
              {s.hero_title} {s.hero_highlight && <span>{s.hero_highlight}</span>} {s.hero_title_end}
            </h1>
            {s.hero_text && (
              <p className="tm-in" style={{ "--d": "0.2s" }}>
                {s.hero_text}
              </p>
            )}
            <div className="tm-hero-stats tm-in" style={{ "--d": "0.3s" }}>
              {total > 0 && (
                <div>
                  <strong>{total}+</strong>
                  <span>{s.members_label || "Team members"}</span>
                </div>
              )}
              {s.offices_value && (
                <div>
                  <strong>{s.offices_value}</strong>
                  <span>{s.offices_label}</span>
                </div>
              )}
              {s.support_value && (
                <div>
                  <strong>{s.support_value}</strong>
                  <span>{s.support_label}</span>
                </div>
              )}
            </div>
          </div>

          {/* Avatar mosaic */}
          {stack.length > 0 && (
            <div className={`tm-mosaic tm-mosaic--${stack.length} tm-in`} style={{ "--d": "0.25s" }} aria-hidden="true">
              {stack.map((p, i) => (
                <Photo key={`${p.name}-${i}`} p={p} className={`tm-mosaic-${i}`} />
              ))}
              {s.mosaic_badge && (
                <span className="tm-mosaic-badge">
                  <Icon name="heart" size={18} /> {s.mosaic_badge}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================= LEADERSHIP SPOTLIGHT ================= */}
      {leaders.length > 0 && (
        <section className="tm-section">
          <div className="tm-container">
            <Reveal className="tm-head">
              {s.leaders_label && <span className="tm-label">{s.leaders_label}</span>}
              {s.leaders_title && <h2 className="tm-title">{s.leaders_title}</h2>}
            </Reveal>

            <Reveal className={`tm-lead ${leaders.length > 1 ? "" : "tm-lead--single"}`}>
              {leaders.length > 1 && (
                <div className="tm-lead-tabs" role="tablist" aria-label="Leadership team">
                  {leaders.map((p, i) => (
                    <button
                      key={`${p.name}-${i}`}
                      type="button"
                      role="tab"
                      id={`tm-lt-${i}`}
                      aria-selected={active === i}
                      aria-controls="tm-lead-panel"
                      className={active === i ? "is-on" : ""}
                      onClick={() => setActive(i)}
                    >
                      <Photo p={p} className="tm-lead-thumb" />
                      <span>
                        <strong>{p.name}</strong>
                        <small>{p.role}</small>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="tm-lead-panel" role="tabpanel" id="tm-lead-panel" aria-labelledby={`tm-lt-${active}`} key={active}>
                <Photo p={L} className="tm-lead-photo" />
                <div className="tm-lead-body">
                  {L.quote && (
                    <>
                      <span className="tm-lead-quote-icon">
                        <Icon name="quote" size={40} />
                      </span>
                      <blockquote>{L.quote}</blockquote>
                    </>
                  )}
                  <h3>{L.name}</h3>
                  <p className="tm-lead-role">{L.role}</p>
                  {L.bio && <p className="tm-lead-bio">{L.bio}</p>}
                  <Socials p={L} />
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= TEAM GRID ================= */}
      {members.length > 0 && (
        <section className="tm-section tm-section--soft">
          <div className="tm-container">
            <Reveal className="tm-head">
              {s.people_label && <span className="tm-label">{s.people_label}</span>}
              {s.people_title && <h2 className="tm-title">{s.people_title}</h2>}
              {s.people_text && <p>{s.people_text}</p>}
            </Reveal>

            {filters.length > 2 && (
              <div className="tm-depts" role="group" aria-label="Filter by department">
                {filters.map((d) => (
                  <button key={d.id} type="button" aria-pressed={dept === d.id} className={dept === d.id ? "is-on" : ""} onClick={() => setDept(d.id)}>
                    {d.label} <b>{countOf(d.id)}</b>
                  </button>
                ))}
              </div>
            )}

            <div className="tm-grid">
              {list.map((m, i) => (
                <article key={`${dept}-${m.name}-${i}`} className="tm-card" style={{ "--i": i }} tabIndex={0}>
                  <div className="tm-card-media">
                    <Photo p={m} className="tm-card-photo" />
                    {(m.langs.length > 0 || m.email || m.linkedin) && (
                      <div className="tm-card-hover">
                        {m.langs.length > 0 && (
                          <span className="tm-card-langs">
                            <Icon name="language" size={15} /> {m.langs.join(" · ")}
                          </span>
                        )}
                        <Socials p={m} />
                      </div>
                    )}
                  </div>
                  <div className="tm-card-body">
                    <h3>{m.name}</h3>
                    <p>{m.role}</p>
                    {m.city && (
                      <small>
                        <Icon name="pin" size={13} /> {m.city}
                      </small>
                    )}
                  </div>
                  {m.dept && labelOf(m.dept) && <span className="tm-card-dept">{labelOf(m.dept)}</span>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= VALUES ================= */}
      {values.length > 0 && (
        <section className="tm-section">
          <div className="tm-container tm-values-wrap">
            <Reveal className="tm-values-intro">
              {s.values_label && <span className="tm-label">{s.values_label}</span>}
              {s.values_title && <h2 className="tm-title">{s.values_title}</h2>}
              {s.values_text && <p>{s.values_text}</p>}
            </Reveal>
            <ol className="tm-values">
              {values.map((v, i) => (
                <Reveal as="li" key={`${v.title}-${i}`} delay={i * 0.08} className="tm-value">
                  <span className="tm-value-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="tm-value-icon">
                    <Icon name={v.icon} size={24} />
                  </span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}
    </main>
  );
};

export default Team;
