import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Medicalconsultation.css";
import { API_URL } from "../../components/api";

/* =====================================================
   WEBSITE > MEDICAL CONSULTATION
   Lekha, list ar chobi ashe Laravel API theke: GET /api/medical-consultation
   (Admin > Medical Services > Medical Consultation theke edit hoy)
   Form jay: POST /api/medical-consultation/requests
   API na pele nicher FALLBACK (sample) dekhay.
   ===================================================== */

/* ---------------------------- IMAGES ----------------------------
   Admin e chobi na dile ei DEMO image (Unsplash) dekhay.
   Image load na hole sundor placeholder dekhabe.
------------------------------------------------------------------- */
const u = (id, w = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const overviewImg = u("photo-1576091160550-2173dba999ef"); // doctor + patient consultation
const detailImg = u("photo-1579684385127-1ef15d508118", 500); // doctor (chhoto inset image)

/* ---------------------------- DATA (FALLBACK) ---------------------------- */
const FALLBACK = {
  settings: {
    hero_badge: "Medical Consultation",
    hero_title: "Consult the right specialist,",
    hero_highlight: "with expert guidance",
    hero_text:
      "We help you understand your condition, choose the best doctor and hospital, and book your consultation, so you can decide about treatment with confidence.",
    trust_points: ["Experienced specialists", "Partner hospitals in 5 countries", "Transparent cost estimate"],
    hero_btn_label: "Book Appointment",
    hero_btn_link: "/services/doctor-appointment",
    hero_btn2_label: "Try Online Consultation",
    hero_btn2_link: "/services/tele-consultation",
    form_title: "Request a free consultation",
    form_text: "Share a few details and we will call you back.",
    specialties: [
      "Cardiology",
      "Oncology",
      "Orthopedics",
      "Neurology",
      "Nephrology & Urology",
      "Gastroenterology",
      "Fertility & IVF",
      "Eye Care",
      "Dental",
      "Cosmetic Surgery",
      "Other / Not sure",
    ],
    offers_label: "What We Offer",
    offers_title: "Everything you need before and after your consultation",
    offers_text: "From understanding your reports to follow-up care, our team supports you at every step.",
    steps_label: "How It Works",
    steps_title: "Your consultation in 5 simple steps",
    steps: [
      { title: "Share Your Case", text: "Tell us about your condition and send your medical reports." },
      { title: "Expert Review", text: "Our team reviews your records and suggests suitable options." },
      { title: "Choose Doctor & Hospital", text: "Compare options and pick the one that fits you best." },
      { title: "Book Consultation", text: "We confirm your appointment, visa, travel, and stay." },
      { title: "Consult & Follow-up", text: "Meet your doctor with our support, then continue care after treatment." },
    ],
    why_label: "Why Choose Us",
    why_title: "A simple, caring path to the right treatment",
    why_text:
      "Finding the right doctor can feel confusing and stressful. We take that burden off you with clear advice, honest costs, and a team that stays with you.",
    why_points: [
      "Guidance in your own language",
      "No hidden charges, clear estimates",
      "Visa, travel, and stay arranged for you",
      "Your information stays private and safe",
    ],
    why_image_url: null,
    why_inset_image_url: null,
    why_card_title: "One team",
    why_card_text: "from first call to follow-up",
    faq_label: "FAQ",
    faq_title: "Common questions",
    cta_title: "Ready to talk to a specialist?",
    cta_text: "Book your consultation today and take the first step toward the right treatment.",
    cta_btn_label: "Book Appointment",
    cta_btn_link: "/services/doctor-appointment",
    cta_btn2_label: "Contact Us",
    cta_btn2_link: "/contact",
  },
  highlights: [
    { id: 1, icon: "doctor", title: "Right Specialist", text: "We match your condition with doctors who have the right experience." },
    { id: 2, icon: "hospital", title: "Trusted Hospitals", text: "Choose from carefully selected partner hospitals across Asia." },
    { id: 3, icon: "wallet", title: "Clear Cost", text: "Get a transparent estimate before you decide to travel." },
    { id: 4, icon: "support", title: "Personal Support", text: "A dedicated coordinator stays with you from start to finish." },
  ],
  offers: [
    { id: 1, icon: "file", title: "Case Review", text: "Our team studies your reports and history so your case is clear before the consultation." },
    { id: 2, icon: "doctor", title: "Specialist Matching", text: "We suggest the most suitable doctors and hospitals for your diagnosis and budget." },
    { id: 3, icon: "calendar", title: "Appointment Booking", text: "We schedule your consultation at a time that works for you, in person or online." },
    { id: 4, icon: "wallet", title: "Treatment Plan & Cost", text: "Receive a clear treatment direction with an estimated cost and stay duration." },
    { id: 5, icon: "language", title: "Interpreter & Coordinator", text: "Language support and a guide who helps you at every visit." },
    { id: 6, icon: "heart", title: "Follow-up Care", text: "We help with follow-up visits and reports after your treatment is done." },
  ],
  faqs: [
    {
      id: 1,
      q: "Do I need to travel for a consultation?",
      a: "Not always. You can start with an online review or video consultation, and travel only if the doctor recommends treatment abroad.",
    },
    {
      id: 2,
      q: "What reports should I bring or send?",
      a: "Your diagnosis reports, lab tests, imaging (X-ray, CT, MRI), previous prescriptions, and treatment history. Our team will tell you if more is needed.",
    },
    {
      id: 3,
      q: "How soon can I get an appointment?",
      a: "It depends on the doctor and hospital. After reviewing your case, we confirm the earliest suitable date for you.",
    },
    {
      id: 4,
      q: "Is there a fee for guidance?",
      a: "You can contact us to discuss your case first. We explain clearly if any service fee applies before you decide to continue.",
    },
  ],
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

const Icon = ({ name, size = 26 }) => {
  const p = { ...base, width: size, height: size };
  switch (name) {
    case "doctor":
      return (
        <svg {...p}>
          <circle cx="12" cy="7" r="3.5" />
          <path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
          <path d="M12 14.5v3M10.5 16h3" />
        </svg>
      );
    case "hospital":
      return (
        <svg {...p}>
          <rect x="4" y="4" width="16" height="17" rx="2" />
          <path d="M12 8v6M9 11h6M10 21v-4h4v4" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...p}>
          <rect x="3" y="6" width="18" height="13" rx="3" />
          <path d="M3 10h18" />
          <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
        </svg>
      );
    case "support":
      return (
        <svg {...p}>
          <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
          <rect x="3" y="13" width="4" height="6" rx="1.5" />
          <rect x="17" y="13" width="4" height="6" rx="1.5" />
          <path d="M19 19c0 1.5-2 2-5 2" />
        </svg>
      );
    case "file":
      return (
        <svg {...p}>
          <path d="M7 3h7l5 5v13H7z" />
          <path d="M14 3v5h5M10 13h6M10 17h6" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      );
    case "language":
      return (
        <svg {...p}>
          <path d="M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.5 3-3 6-6.5 8" />
          <path d="M13 21l4-10 4 10M14.5 18h5" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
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
  <svg {...base} width="14" height="14" strokeWidth="2">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

const ChevronIcon = () => (
  <svg {...base} width="18" height="18" strokeWidth="2">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const ImageIcon = () => (
  <svg {...base} width="40" height="40" strokeWidth="1.6">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.8" />
    <path d="M21 16l-5-5-8 8" />
  </svg>
);

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", delay = 0, direction = "up" }) => {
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
    <div
      ref={ref}
      className={`mc-reveal mc-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
    >
      {children}
    </div>
  );
};

/* Image na thakle ba load na hole placeholder. src bodlale abar try kore. */
const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  return (
    <div className={`mc-pic ${failed ? "mc-pic--empty" : ""} ${className}`}>
      {failed ? <ImageIcon /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/* "/page" -> Link, "https://" -> notun tab, baki (mailto:, tel:, #) -> <a> */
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

/* API theke data ane; na pele FALLBACK */
const useConsultationData = () => {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/medical-consultation`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        const s = { ...FALLBACK.settings, ...d.settings };
        s.trust_points = list(d.settings.trust_points);
        s.specialties = list(d.settings.specialties).length ? d.settings.specialties : FALLBACK.settings.specialties;
        s.steps = list(d.settings.steps);
        s.why_points = list(d.settings.why_points);
        setData({
          settings: s,
          highlights: list(d.highlights),
          offers: list(d.offers),
          faqs: list(d.faqs).map((f) => ({ id: f.id, q: f.question, a: f.answer })),
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Medical Consultation page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return data;
};

/* ---------------------------- PAGE ---------------------------- */
// company = lukano ghor (spam bot dhorar jonno) - manush eta dekhe na
const emptyForm = { name: "", phone: "", specialty: "", mc_trap: "" };

const MedicalConsultation = () => {
  const { settings: s, highlights, offers, faqs } = useConsultationData();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sendError, setSendError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [openFaq, setOpenFaq] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const er = {};
    if (!form.name.trim()) er.name = "Please enter your name";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number";
    if (!form.specialty) er.specialty = "Please select a specialty";
    setErrors(er);
    setSendError("");
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/medical-consultation/requests`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          specialty: form.specialty,
                    mc_trap: form.mc_trap,
        }),
      });
      let json = {};
      try {
        json = await res.json();
      } catch (x) {
        json = {};
      }

      if (res.ok) {
        setStatus("success");
        setForm(emptyForm);
        return;
      }
      if (res.status === 422 && json.errors) {
        const out = {};
        ["name", "phone", "specialty"].forEach((k) => {
          if (json.errors[k]) out[k] = json.errors[k][0];
        });
        setErrors(out);
        if (!Object.keys(out).length) setSendError(json.message || "Please check the form and try again.");
      } else if (res.status === 429) {
        setSendError("Too many requests. Please wait a minute and try again.");
      } else {
        setSendError(json.message || "Something went wrong. Please try again or call us.");
      }
    } catch (x) {
      setSendError("Could not send your request. Please check your internet and try again.");
    }
    setStatus("idle");
  };

  const showHeroBtn1 = has(s.hero_btn_label) && has(s.hero_btn_link);
  const showHeroBtn2 = has(s.hero_btn2_label) && has(s.hero_btn2_link);
  const showCtaBtn1 = has(s.cta_btn_label) && has(s.cta_btn_link);
  const showCtaBtn2 = has(s.cta_btn2_label) && has(s.cta_btn2_link);
  const showCta = has(s.cta_title) || has(s.cta_text) || showCtaBtn1 || showCtaBtn2;
  const showWhy = has(s.why_title) || has(s.why_text) || s.why_points.length > 0;

  return (
    <main className="mc-page">
      {/* ================= HERO ================= */}
      <section className="mc-hero">
        <div className="mc-blob mc-blob--one" aria-hidden="true" />
        <div className="mc-blob mc-blob--two" aria-hidden="true" />

        <div className="mc-container mc-hero-grid">
          <div className="mc-hero-text">
            {has(s.hero_badge) && (
              <span className="mc-badge mc-in" style={{ "--d": "0s" }}>
                {s.hero_badge}
              </span>
            )}
            <h1 className="mc-hero-title mc-in" style={{ "--d": "0.1s" }}>
              {s.hero_title} {has(s.hero_highlight) && <em>{s.hero_highlight}</em>}
            </h1>
            {has(s.hero_text) && (
              <p className="mc-hero-desc mc-in" style={{ "--d": "0.2s" }}>
                {s.hero_text}
              </p>
            )}

            {s.trust_points.length > 0 && (
              <ul className="mc-trust mc-in" style={{ "--d": "0.3s" }}>
                {s.trust_points.map((t) => (
                  <li key={t}>
                    <span className="mc-tick"><CheckIcon /></span>
                    {t}
                  </li>
                ))}
              </ul>
            )}

            {(showHeroBtn1 || showHeroBtn2) && (
              <div className="mc-hero-actions mc-in" style={{ "--d": "0.4s" }}>
                {showHeroBtn1 && (
                  <SmartLink to={s.hero_btn_link} className="mc-btn">
                    {s.hero_btn_label} <ArrowIcon />
                  </SmartLink>
                )}
                {showHeroBtn2 && (
                  <SmartLink to={s.hero_btn2_link} className="mc-btn mc-btn--ghost">
                    {s.hero_btn2_label}
                  </SmartLink>
                )}
              </div>
            )}
          </div>

          {/* ---- Quick request form ---- */}
          <div className="mc-form-card mc-in" style={{ "--d": "0.3s" }}>
            {status === "success" ? (
              <div className="mc-success" role="status">
                <span className="mc-success-icon"><CheckIcon /></span>
                <h3>Request received!</h3>
                <p>Thank you. Our team will call you very soon to discuss your case.</p>
                <button type="button" className="mc-btn mc-btn--block" onClick={() => setStatus("idle")}>
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {has(s.form_title) && <h2>{s.form_title}</h2>}
                {has(s.form_text) && <p className="mc-form-sub">{s.form_text}</p>}

                <div className={`mc-field ${errors.name ? "has-error" : ""}`}>
                  <label htmlFor="mc-name">Full Name</label>
                  <input
                    id="mc-name"
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={handleChange}
                  />
                  {errors.name && <span className="mc-error">{errors.name}</span>}
                </div>

                <div className={`mc-field ${errors.phone ? "has-error" : ""}`}>
                  <label htmlFor="mc-phone">Phone Number</label>
                  <input
                    id="mc-phone"
                    name="phone"
                    type="tel"
                    placeholder="+880 1XXX-XXXXXX"
                    value={form.phone}
                    onChange={handleChange}
                  />
                  {errors.phone && <span className="mc-error">{errors.phone}</span>}
                </div>

                <div className={`mc-field ${errors.specialty ? "has-error" : ""}`}>
                  <label htmlFor="mc-specialty">Specialty Needed</label>
                  <select id="mc-specialty" name="specialty" value={form.specialty} onChange={handleChange}>
                    <option value="">Select a specialty</option>
                    {s.specialties.map((sp) => (
                      <option key={sp} value={sp}>{sp}</option>
                    ))}
                  </select>
                  {errors.specialty && <span className="mc-error">{errors.specialty}</span>}
                </div>

                {/* Lukano ghor: manush dekhe na, bot puron kore. Server oi request rakhe na. */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
                                    <label htmlFor="mc-trap">Leave this field empty</label>
                  <input id="mc-trap" name="mc_trap" type="text" tabIndex={-1} autoComplete="new-password" value={form.mc_trap} onChange={handleChange} />
                </div>

                {sendError && (
                  <p className="mc-error mc-send-error" role="alert">
                    {sendError}
                  </p>
                )}

                <button type="submit" className="mc-btn mc-btn--block" disabled={status === "sending"}>
                  {status === "sending" ? (
                    <>
                      <span className="mc-spinner" aria-hidden="true" /> Sending...
                    </>
                  ) : (
                    <>
                      Request Call Back <ArrowIcon />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ================= HIGHLIGHTS ================= */}
      {highlights.length > 0 && (
        <section className="mc-highlights">
          <div className="mc-container">
            <div className="mc-highlights-grid">
              {highlights.map((h, i) => (
                <Reveal key={h.id} delay={i * 0.1} className="mc-highlight">
                  <span className="mc-ico"><Icon name={h.icon} size={24} /></span>
                  <div>
                    <h3>{h.title}</h3>
                    {has(h.text) && <p>{h.text}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= WHAT WE OFFER ================= */}
      {offers.length > 0 && (
        <section className="mc-section">
          <div className="mc-container">
            <Reveal className="mc-head">
              {has(s.offers_label) && <span className="mc-label">{s.offers_label}</span>}
              {has(s.offers_title) && <h2 className="mc-title">{s.offers_title}</h2>}
              {has(s.offers_text) && <p className="mc-sub">{s.offers_text}</p>}
            </Reveal>

            <div className="mc-offers">
              {offers.map((o, i) => (
                <Reveal key={o.id} delay={(i % 3) * 0.1} className="mc-offer">
                  <span className="mc-offer-icon"><Icon name={o.icon} /></span>
                  <h3>{o.title}</h3>
                  {has(o.text) && <p>{o.text}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= PROCESS ================= */}
      {s.steps.length > 0 && (
        <section className="mc-section mc-section--soft">
          <div className="mc-container">
            <Reveal className="mc-head">
              {has(s.steps_label) && <span className="mc-label">{s.steps_label}</span>}
              {has(s.steps_title) && <h2 className="mc-title">{s.steps_title}</h2>}
            </Reveal>

            <ol className="mc-steps">
              {s.steps.map((st, i) => (
                <Reveal key={`${st.title}-${i}`} delay={i * 0.1} className="mc-step">
                  <span className="mc-step-no">{i + 1}</span>
                  <h3>{st.title}</h3>
                  {has(st.text) && <p>{st.text}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= WHY US ================= */}
      {showWhy && (
        <section className="mc-section">
          <div className="mc-container mc-why">
            <Reveal direction="left" className="mc-why-media">
              <Pic src={s.why_image_url || overviewImg} alt="Doctor discussing a treatment plan with a patient" className="mc-why-pic" />
              <Pic src={s.why_inset_image_url || detailImg} alt="Specialist doctor" className="mc-why-inset" />
              {(has(s.why_card_title) || has(s.why_card_text)) && (
                <div className="mc-why-card">
                  {has(s.why_card_title) && <strong>{s.why_card_title}</strong>}
                  {has(s.why_card_text) && <span>{s.why_card_text}</span>}
                </div>
              )}
            </Reveal>

            <Reveal direction="right" className="mc-why-text">
              {has(s.why_label) && <span className="mc-label">{s.why_label}</span>}
              {has(s.why_title) && <h2 className="mc-title">{s.why_title}</h2>}
              {has(s.why_text) && <p>{s.why_text}</p>}
              {s.why_points.length > 0 && (
                <ul className="mc-points">
                  {s.why_points.map((p) => (
                    <li key={p}>
                      <span className="mc-tick"><CheckIcon /></span>
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
        </section>
      )}

    

      {/* ================= CTA ================= */}
      {showCta && (
        <section className="mc-cta-wrap">
          <div className="mc-container">
            <Reveal className="mc-cta">
              {(has(s.cta_title) || has(s.cta_text)) && (
                <div>
                  {has(s.cta_title) && <h2>{s.cta_title}</h2>}
                  {has(s.cta_text) && <p>{s.cta_text}</p>}
                </div>
              )}
              {(showCtaBtn1 || showCtaBtn2) && (
                <div className="mc-cta-actions">
                  {showCtaBtn1 && (
                    <SmartLink to={s.cta_btn_link} className="mc-btn mc-btn--white">
                      {s.cta_btn_label} <ArrowIcon />
                    </SmartLink>
                  )}
                  {showCtaBtn2 && (
                    <SmartLink to={s.cta_btn2_link} className="mc-btn mc-btn--outline-white">
                      {s.cta_btn2_label}
                    </SmartLink>
                  )}
                </div>
              )}
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
};

export default MedicalConsultation;