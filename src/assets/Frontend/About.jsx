import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/About.css";
import { API_URL } from "../../components/api";

/* ---------------------------- IMAGES ----------------------------
   heroImg  -> Hero section er dan er image (admin chobi na dile)
   storyImg -> Our Story section er bam er image (admin chobi na dile)
------------------------------------------------------------------- */
import heroImg from "../Image/team/Team.jfif";
import storyImg from "../Image/team/team1.jfif";

/* ---------------------------- FALLBACK DATA ----------------------------
   Admin panel (Company > About Us) theke data ashe: GET /api/about
   Server bondho thakle ba error hole nicher lekha gula dekhabe
------------------------------------------------------------------------- */
const FALLBACK = {
  settings: {
    hero_badge: "About Us",
    hero_title: "Your trusted partner in every step of the",
    hero_highlight: "medical journey",
    hero_title_end: "",
    hero_text:
      "Akashbari Medical bridges the gap between patients in Bangladesh and world-class medical facilities across the globe, with transparent, affordable, and fully guided care.",
    hero_btn1_label: "Contact Us",
    hero_btn1_link: "/contact",
    hero_btn2_label: "Our Services",
    hero_btn2_link: "/services",
    float_title: "Trusted Care",
    float_text: "Guided at every step",
    hero_image_url: null,
    story_label: "Our Story",
    story_title: "Care without borders, built on trust",
    story_paragraphs: [
      "We started with a simple belief: where you live should never decide the quality of care you receive. Many families struggle to find the right hospital, understand the cost, and manage travel for treatment abroad.",
      "Akashbari Medical exists to make that journey simple. We connect patients, doctors, and hospitals, and guide every patient with empathy and excellence, from the first consultation to the final follow-up.",
    ],
    story_image_url: null,
    why_label: "Why Choose Us",
    why_title: "What makes us different",
    why_text:
      "We combine medical expertise with personal care, so patients and their families feel supported from the very first call.",
    cta_title: "Ready to take the next step in your treatment?",
    cta_text: "Talk to our team today and get clear guidance, a cost estimate, and the right specialist.",
    cta_btn1_label: "Book Appointment",
    cta_btn1_link: "/services/doctor-appointment",
    cta_btn2_label: "Contact Us",
    cta_btn2_link: "/contact",
  },
  stats: [
    { id: "s1", value: 5000, suffix: "+", label: "Patients Assisted" },
    { id: "s2", value: 50, suffix: "+", label: "Partner Hospitals" },
    { id: "s3", value: 5, suffix: "", label: "Countries Covered" },
    { id: "s4", value: 10, suffix: "+", label: "Medical Services" },
  ],
  points: [
    { id: "p1", text: "Transparent and affordable treatment plans" },
    { id: "p2", text: "Fully guided journey from consultation to follow-up" },
    { id: "p3", text: "Visa, travel, stay, and hospital coordination in one place" },
    { id: "p4", text: "Dedicated support in your own language" },
  ],
  reasons: [
    {
      id: "r1",
      icon: "shield",
      title: "Trusted Hospitals",
      text: "We work with carefully selected hospitals and specialists across Asia, so you can choose with confidence.",
    },
    {
      id: "r2",
      icon: "wallet",
      title: "Transparent Pricing",
      text: "Clear cost estimates before you travel. No hidden charges, and no surprises along the way.",
    },
    {
      id: "r3",
      icon: "route",
      title: "End-to-End Guidance",
      text: "From the first consultation and visa to travel, stay, and follow-up, we handle every step with you.",
    },
    {
      id: "r4",
      icon: "heart",
      title: "Patient-First Care",
      text: "Every patient is treated with empathy, dignity, and respect, whatever their financial background.",
    },
  ],
};

/* ---------------------------- ICONS ---------------------------- */
const svgBase = {
  viewBox: "0 0 24 24",
  width: 26,
  height: 26,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const Icon = ({ name }) => {
  switch (name) {
    case "shield":
      return (
        <svg {...svgBase}>
          <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...svgBase}>
          <rect x="3" y="6" width="18" height="13" rx="3" />
          <path d="M3 10h18" />
          <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
        </svg>
      );
    case "route":
      return (
        <svg {...svgBase}>
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5" />
        </svg>
      );
    case "globe":
      return (
        <svg {...svgBase}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" />
        </svg>
      );
    case "clock":
      return (
        <svg {...svgBase}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case "users":
      return (
        <svg {...svgBase}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" />
          <circle cx="17" cy="9" r="2.4" />
          <path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" />
        </svg>
      );
    case "star":
      return (
        <svg {...svgBase}>
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
        </svg>
      );
    default:
      return (
        <svg {...svgBase}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
      );
  }
};

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

/* ------------------- Helpers ------------------- */
const hasText = (v) => typeof v === "string" && v.trim() !== "";

// Element screen e ashle ekbar true hoy
const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, shown];
};

const Reveal = ({ children, className = "", direction = "up", delay = 0 }) => {
  const [ref, shown] = useInView(0.12);
  return (
    <div
      ref={ref}
      className={`ab-reveal ab-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
    >
      {children}
    </div>
  );
};

// 0 theke target porjonto ginte thakbe
const CountUp = ({ value, suffix = "" }) => {
  const [ref, shown] = useInView(0.4);
  const [num, setNum] = useState(0);

  useEffect(() => {
    if (!shown) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setNum(value);
      return;
    }
    const duration = 1600;
    let start = null;
    let frame;

    const tick = (t) => {
      if (start === null) start = t;
      const p = Math.min((t - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setNum(Math.round(value * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, value]);

  return (
    <span ref={ref}>
      {num.toLocaleString()}
      {suffix}
    </span>
  );
};

const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);

  // API theke notun chobi ashle abar dekhanor chesta kore
  useEffect(() => {
    setFailed(!src);
  }, [src]);

  return (
    <div className={`ab-pic ${failed ? "ab-pic--empty" : ""} ${className}`}>
      {failed ? (
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="1.8" />
          <path d="M21 16l-5-5-8 8" />
        </svg>
      ) : (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      )}
    </div>
  );
};

/* "/contact" -> React Router Link, "https://..." -> notun tab, "mailto:/tel:" -> sadharon link */
const SmartLink = ({ to, className, children }) => {
  if (to.charAt(0) === "/") {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(to);
  return (
    <a href={to} className={className} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  );
};

/* Label ar link duitai thakle tobei button dekhabe */
const PageButton = ({ label, link, className, arrow }) => {
  if (!hasText(label) || !hasText(link)) return null;
  return (
    <SmartLink to={link.trim()} className={className}>
      {label} {arrow && <ArrowIcon />}
    </SmartLink>
  );
};

/* API theke About page er data ane; na pele FALLBACK */
const useAboutData = () => {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/about`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        setData({
          settings: { ...FALLBACK.settings, ...d.settings },
          stats: Array.isArray(d.stats) ? d.stats : [],
          points: Array.isArray(d.points) ? d.points : [],
          reasons: Array.isArray(d.reasons) ? d.reasons : [],
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("About page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return data;
};

/* ---------------------------- PAGE ---------------------------- */
const About = () => {
  const { settings: s, stats, points, reasons } = useAboutData();

  const paragraphs = Array.isArray(s.story_paragraphs) ? s.story_paragraphs : [];
  const heroButtons = [s.hero_btn1_label, s.hero_btn2_label].some(hasText);
  const showFloat = hasText(s.float_title) || hasText(s.float_text);
  const showStory = hasText(s.story_title) || paragraphs.length > 0 || points.length > 0;
  const showCta = hasText(s.cta_title) || hasText(s.cta_btn1_label) || hasText(s.cta_btn2_label);

  return (
    <main className="ab-page">
      {/* ================= HERO ================= */}
      <section className="ab-hero">
        <div className="ab-blob ab-blob--one" aria-hidden="true" />
        <div className="ab-blob ab-blob--two" aria-hidden="true" />

        <div className="ab-container ab-hero-grid">
          <div className="ab-hero-text">
            {hasText(s.hero_badge) && (
              <span className="ab-badge ab-in" style={{ "--d": "0s" }}>
                {s.hero_badge}
              </span>
            )}
            <h1 className="ab-hero-title ab-in" style={{ "--d": "0.1s" }}>
              {s.hero_title}
              {hasText(s.hero_highlight) && (
                <>
                  {" "}
                  <em>{s.hero_highlight}</em>
                </>
              )}
              {hasText(s.hero_title_end) && ` ${s.hero_title_end}`}
            </h1>
            {hasText(s.hero_text) && (
              <p className="ab-hero-desc ab-in" style={{ "--d": "0.2s" }}>
                {s.hero_text}
              </p>
            )}
            {heroButtons && (
              <div className="ab-hero-actions ab-in" style={{ "--d": "0.3s" }}>
                <PageButton label={s.hero_btn1_label} link={s.hero_btn1_link} className="ab-btn" arrow />
                <PageButton label={s.hero_btn2_label} link={s.hero_btn2_link} className="ab-btn ab-btn--ghost" />
              </div>
            )}
          </div>

          <div className="ab-hero-media ab-in" style={{ "--d": "0.25s" }}>
            <Pic src={s.hero_image_url || heroImg} alt="Akashbari Medical team" className="ab-hero-pic" />
            {showFloat && (
              <div className="ab-float-card">
                <span className="ab-float-icon">
                  <Icon name="shield" />
                </span>
                <div>
                  {hasText(s.float_title) && <strong>{s.float_title}</strong>}
                  {hasText(s.float_text) && <small>{s.float_text}</small>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      {stats.length > 0 && (
        <section className="ab-stats">
          <div className="ab-container">
            <div className="ab-stats-grid">
              {stats.map((st, i) => (
                <Reveal key={st.id || st.label} delay={i * 0.1} className="ab-stat">
                  <strong>
                    <CountUp value={Number(st.value) || 0} suffix={st.suffix || ""} />
                  </strong>
                  <span>{st.label}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= STORY ================= */}
      {showStory && (
        <section className="ab-section">
          <div className="ab-container ab-story">
            <Reveal direction="left" className="ab-story-media">
              <Pic src={s.story_image_url || storyImg} alt={s.story_title || "Our story"} className="ab-story-pic" />
              <span className="ab-story-dot" aria-hidden="true" />
            </Reveal>

            <Reveal direction="right" className="ab-story-text">
              {hasText(s.story_label) && <span className="ab-label">{s.story_label}</span>}
              {hasText(s.story_title) && <h2 className="ab-title">{s.story_title}</h2>}
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}

              {points.length > 0 && (
                <ul className="ab-points">
                  {points.map((p) => (
                    <li key={p.id || p.text}>
                      <span className="ab-tick">
                        <CheckIcon />
                      </span>
                      {p.text}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= WHY US ================= */}
      {reasons.length > 0 && (
        <section className="ab-section ab-section--soft">
          <div className="ab-container">
            {(hasText(s.why_label) || hasText(s.why_title) || hasText(s.why_text)) && (
              <Reveal className="ab-head">
                {hasText(s.why_label) && <span className="ab-label">{s.why_label}</span>}
                {hasText(s.why_title) && <h2 className="ab-title">{s.why_title}</h2>}
                {hasText(s.why_text) && <p className="ab-sub">{s.why_text}</p>}
              </Reveal>
            )}

            <div className="ab-reasons">
              {reasons.map((r, i) => (
                <Reveal key={r.id || r.title} delay={i * 0.1} className="ab-reason">
                  <span className="ab-reason-icon">
                    <Icon name={r.icon} />
                  </span>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      {showCta && (
        <section className="ab-section ab-cta-wrap">
          <div className="ab-container">
            <Reveal className="ab-cta">
              <div>
                {hasText(s.cta_title) && <h2>{s.cta_title}</h2>}
                {hasText(s.cta_text) && <p>{s.cta_text}</p>}
              </div>
              <div className="ab-cta-actions">
                <PageButton label={s.cta_btn1_label} link={s.cta_btn1_link} className="ab-btn ab-btn--white" arrow />
                <PageButton label={s.cta_btn2_label} link={s.cta_btn2_link} className="ab-btn ab-btn--outline-white" />
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
};

export default About;