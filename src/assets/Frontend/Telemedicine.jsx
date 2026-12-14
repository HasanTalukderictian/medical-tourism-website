import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../components/api";
import "../../Css/Telemedicine.css";

/* ---------------------------- IMAGES ----------------------------
   Admin theke photo na dile ei local image gula dekhabe (fallback).
------------------------------------------------------------------- */
import imgHero from "../Image/telemedicine/online telemedicine.jpg";
import imgVideo from "../Image/telemedicine/option-video.jpg";
import imgStep1 from "../Image/telemedicine/step-1.jpg";
import imgStep2 from "../Image/telemedicine/online-consultation-doctor-B4ejjnK1.jpg";
import imgStep3 from "../Image/telemedicine/telemedicine-process-china-access-Bu2wCtqR_1.jpg";

// Step e photo na thakle number onujayi ei gula ghure ghure boshbe
const STEP_IMAGES = [imgStep1, imgStep2, imgStep3, imgStep1, imgStep2];

/* ---------------------------- FALLBACK DATA ----------------------------
   Lekha ashe admin panel theke (Medical Services > Tele Consultation).
   API na pele nicher FALLBACK dekhay.
-------------------------------------------------------------------------- */
const FALLBACK = {
  settings: {
    hero_eyebrow: "Online consultation with top Chinese specialists",
    hero_title: "Not sure about your diagnosis or",
    hero_highlight: "treatment plan?",
    hero_text:
      "Get a written review, video consultation, or multidisciplinary second opinion from top Chinese specialists. Upload your medical records and receive expert guidance before your next decision.",
    hero_points: ["Records reviewed by senior specialists", "English & Bangla coordination", "No obligation to travel"],
    hero_btn_label: "Book Online Consultation",
    hero_btn_link: "/contact",
    hero_btn2_label: "See How It Works",
    hero_btn2_link: "#process",
    hero_card_title: "Video consultation",
    hero_card_text: "With interpreter support",
    hero_image_url: null,

    process_label: "Process",
    process_title: "How the second opinion process works",

    notice_title: "Important medical notice",
    notice_text:
      "Akashbari Medical's second opinion service is based on the medical records you provide. It is not emergency care and does not replace your local physician. Any treatment decision should be made together with your licensed healthcare provider.",

    cta_label: "Start remotely",
    cta_title: "Get another expert view before your next medical decision",
    cta_text: "Choose a written review, video consultation, or multidisciplinary case review from selected Chinese specialists.",
    cta_btn_label: "Book Online Consultation",
    cta_btn_link: "/contact",
    cta_btn2_label: "Talk to a Coordinator",
    cta_btn2_link: "/contact",
    cta_note: "Start remotely. No obligation to travel.",
    cta_card_title: "Live with specialist",
    cta_card_text: "Interpreter included",
    cta_image_url: null,
  },
  highlights: [
    { id: "h1", icon: "doctor", title: "Top Chinese Doctors", text: "Specialists are matched based on your condition." },
    { id: "h2", icon: "file", title: "Medical Records First", text: "Reports, scans, pathology, labs, and history come first." },
    { id: "h3", icon: "language", title: "Multilingual Coordination", text: "We organize, translate, and summarize your case." },
    { id: "h4", icon: "plane", title: "Travel Optional", text: "Start online. Travel only if it fits your care." },
  ],
  steps: [
    { id: "s1", title: "Submit Your Medical Records", text: "Upload diagnosis reports, imaging, pathology, lab results, treatment plans, and medication history.", image_url: null },
    { id: "s2", title: "Case Intake & Medical Summary", text: "Our team organizes your documents, translates key information if needed, and prepares a structured case summary.", image_url: null },
    { id: "s3", title: "Specialist Review or Consultation", text: "Your case is reviewed by a specialist, discussed in a video consultation, or evaluated by a multidisciplinary team.", image_url: null },
    { id: "s4", title: "Receive Your Second Opinion", text: "You receive a written summary with key observations, treatment considerations, and suggested next steps.", image_url: null },
    { id: "s5", title: "Explore Treatment in China, If Suitable", text: "If your case may benefit from treatment in China, we help with hospital matching, cost estimates, appointments, and travel.", image_url: null },
  ],
  notices: [
    { id: "n1", title: "Not Emergency Care", text: "For urgent symptoms or emergencies, contact local emergency services immediately." },
    { id: "n2", title: "Records-Based Review", text: "The review depends on the quality and completeness of the medical records provided." },
    { id: "n3", title: "Discuss With Your Local Doctor", text: "Use the second opinion as an additional perspective for discussion with your treating physician." },
  ],
};

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/* "/page" -> Link, "https://" -> notun tab, baki (#process, mailto:, tel:) -> <a> */
const SmartLink = ({ to, className, children }) => {
  if (!has(to)) return null;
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

/* API theke lekha ane; na pele FALLBACK */
const useTeleData = () => {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/tele-consultation`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        // Admin e khali rakha lekha = website e lukano, tai API er value-i boshbe
        const settings = { ...FALLBACK.settings, ...d.settings };
        settings.hero_points = list(d.settings.hero_points);
        setData({
          settings,
          highlights: list(d.highlights),
          steps: list(d.steps),
          notices: list(d.notices),
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Telemedicine page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return data;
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

const Icon = ({ name, size = 22 }) => {
  const p = { ...base, width: size, height: size };
  switch (name) {
    case "doctor":
      return <svg {...p}><circle cx="12" cy="7" r="3.5" /><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /><path d="M12 14.5v3M10.5 16h3" /></svg>;
    case "file":
      return <svg {...p}><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></svg>;
    case "language":
      return <svg {...p}><path d="M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.5 3-3 6-6.5 8" /><path d="M13 21l4-10 4 10M14.5 18h5" /></svg>;
    case "plane":
      return <svg {...p}><path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" /></svg>;
    case "video":
      return <svg {...p}><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></svg>;
    case "clock":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "target":
      return <svg {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>;
    case "hospital":
      return <svg {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></svg>;
    case "shield":
      return <svg {...p}><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>;
    case "alert":
      return <svg {...p}><path d="M12 3l9.5 17h-19z" /><path d="M12 10v4M12 17v.01" /></svg>;
    case "arrow":
      return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "image":
      return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></svg>;
    default:
      return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
  }
};

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", direction = "up", delay = 0, as: Tag = "div", ...rest }) => {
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
      { threshold: 0.12 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`te-reveal te-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/* Image: load na hole placeholder dekhabe */
const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);
  return (
    <div className={`te-pic ${failed ? "te-pic--empty" : ""} ${className}`}>
      {failed ? <Icon name="image" size={34} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

/* ---------------------------- PAGE ---------------------------- */
const Telemedicine = () => {
  const { settings: s, highlights, steps, notices } = useTeleData();

  const heroPoints = list(s.hero_points).filter(has);
  const showHeroBtns = has(s.hero_btn_label) || has(s.hero_btn2_label);
  const showHeroCard = has(s.hero_card_title) || has(s.hero_card_text);
  const showProcessHead = has(s.process_label) || has(s.process_title);
  const showNotice = has(s.notice_title) || has(s.notice_text) || notices.length > 0;
  const showCtaBtns = has(s.cta_btn_label) || has(s.cta_btn2_label);
  const showCta = has(s.cta_title) || has(s.cta_text) || showCtaBtns;
  const showCtaCard = has(s.cta_card_title) || has(s.cta_card_text);

  return (
    <main className="te-page">
      {/* ================= HERO ================= */}
      <section className="te-hero">
        <Pic src={s.hero_image_url || imgHero} alt="Specialist doctor on a video consultation" className="te-hero-pic" />
        <div className="te-hero-fade" aria-hidden="true" />

        <div className="te-container te-hero-inner">
          {has(s.hero_eyebrow) && (
            <p className="te-eyebrow te-in" style={{ "--d": "0s" }}>
              <span className="te-live" /> {s.hero_eyebrow}
            </p>
          )}
          <h1 className="te-hero-title te-in" style={{ "--d": "0.1s" }}>
            {s.hero_title} {has(s.hero_highlight) && <em>{s.hero_highlight}</em>}
          </h1>
          {has(s.hero_text) && (
            <p className="te-hero-text te-in" style={{ "--d": "0.2s" }}>
              {s.hero_text}
            </p>
          )}

          {heroPoints.length > 0 && (
            <ul className="te-hero-points te-in" style={{ "--d": "0.3s" }}>
              {heroPoints.map((p) => (
                <li key={p}>
                  <span><Icon name="check" size={12} /></span> {p}
                </li>
              ))}
            </ul>
          )}

          {showHeroBtns && (
            <div className="te-hero-actions te-in" style={{ "--d": "0.4s" }}>
              {has(s.hero_btn_label) && (
                <SmartLink to={s.hero_btn_link} className="te-btn">
                  {s.hero_btn_label} <Icon name="arrow" size={16} />
                </SmartLink>
              )}
              {has(s.hero_btn2_label) && (
                <SmartLink to={s.hero_btn2_link} className="te-btn te-btn--ghost">
                  {s.hero_btn2_label}
                </SmartLink>
              )}
            </div>
          )}
        </div>

        {/* Floating "video call" card */}
        {showHeroCard && (
          <div className="te-hero-card te-in" style={{ "--d": "0.5s" }} aria-hidden="true">
            <span className="te-hero-card-icon"><Icon name="video" size={20} /></span>
            <div>
              {has(s.hero_card_title) && <strong>{s.hero_card_title}</strong>}
              {has(s.hero_card_text) && <small>{s.hero_card_text}</small>}
            </div>
          </div>
        )}
      </section>

      {/* ================= HIGHLIGHTS ================= */}
      {highlights.length > 0 && (
        <section className="te-highlights">
          <div className="te-container te-highlights-grid">
            {highlights.map((h, i) => (
              <Reveal key={h.id} delay={i * 0.08} className="te-highlight">
                <span className="te-highlight-icon"><Icon name={h.icon} size={22} /></span>
                <div>
                  <h3>{h.title}</h3>
                  {has(h.text) && <p>{h.text}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ================= PROCESS ================= */}
      {steps.length > 0 && (
        <section className="te-section te-section--soft" id="process">
          <div className="te-container">
            {showProcessHead && (
              <Reveal className="te-head">
                {has(s.process_label) && <span className="te-label">{s.process_label}</span>}
                {has(s.process_title) && <h2 className="te-title">{s.process_title}</h2>}
              </Reveal>
            )}

            <ol className="te-steps">
              {steps.map((st, i) => (
                <Reveal as="li" key={st.id} direction={i % 2 === 0 ? "left" : "right"} className="te-step">
                  <Pic src={st.image_url || STEP_IMAGES[i % STEP_IMAGES.length]} alt={st.title} className="te-step-pic" />
                  <span className="te-step-no">{String(i + 1).padStart(2, "0")}</span>
                  <div className="te-step-body">
                    <span className="te-step-label">Step {i + 1}</span>
                    <h3>{st.title}</h3>
                    {has(st.text) && <p>{st.text}</p>}
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= NOTICE ================= */}
      {showNotice && (
        <section className="te-section">
          <div className="te-container te-container--narrow">
            <Reveal className="te-notice-box">
              {(has(s.notice_title) || has(s.notice_text)) && (
                <div className="te-notice-head">
                  <span className="te-notice-icon"><Icon name="alert" size={24} /></span>
                  <div>
                    {has(s.notice_title) && <h2>{s.notice_title}</h2>}
                    {has(s.notice_text) && <p>{s.notice_text}</p>}
                  </div>
                </div>
              )}
              {notices.length > 0 && (
                <div className="te-notices">
                  {notices.map((n, i) => (
                    <div key={n.id} className="te-notice">
                      <span className="te-notice-no">{String(i + 1).padStart(2, "0")}</span>
                      <h3>{n.title}</h3>
                      {has(n.text) && <p>{n.text}</p>}
                    </div>
                  ))}
                </div>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= FINAL CTA ================= */}
      {showCta && (
        <section className="te-cta-wrap">
          <div className="te-container">
            <Reveal className="te-cta">
              <div className="te-cta-text">
                {has(s.cta_label) && <span className="te-label te-label--light">{s.cta_label}</span>}
                {has(s.cta_title) && <h2>{s.cta_title}</h2>}
                {has(s.cta_text) && <p>{s.cta_text}</p>}
                {showCtaBtns && (
                  <div className="te-cta-actions">
                    {has(s.cta_btn_label) && (
                      <SmartLink to={s.cta_btn_link} className="te-btn te-btn--white">
                        {s.cta_btn_label} <Icon name="arrow" size={16} />
                      </SmartLink>
                    )}
                    {has(s.cta_btn2_label) && (
                      <SmartLink to={s.cta_btn2_link} className="te-btn te-btn--outline-white">
                        {s.cta_btn2_label}
                      </SmartLink>
                    )}
                  </div>
                )}
                {has(s.cta_note) && <small>{s.cta_note}</small>}
              </div>
              <div className="te-cta-art" aria-hidden="true">
                <Pic src={s.cta_image_url || imgVideo} alt="" className="te-cta-pic" />
                {showCtaCard && (
                  <div className="te-cta-float">
                    <span><Icon name="video" size={18} /></span>
                    <div>
                      {has(s.cta_card_title) && <strong>{s.cta_card_title}</strong>}
                      {has(s.cta_card_text) && <small>{s.cta_card_text}</small>}
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
};

export default Telemedicine;