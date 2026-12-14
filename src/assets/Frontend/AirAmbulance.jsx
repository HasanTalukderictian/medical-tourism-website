import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../components/api";
import "../../Css/AirAmbulance.css";

import Air from "../Image/Medicalvisa/Air.jpeg";

/* ---------------------------- FALLBACK DATA ----------------------------
   Lekha ashe admin panel theke (Medical Services > Air Ambulance).
   API na pele nicher FALLBACK dekhay.
   hotline: admin e number dile oita boshe. API na pele call button lukano thake,
   chaile ekhane tomar number likhe rakhte paro (jemon "+880 1XXX-XXXXXX").
-------------------------------------------------------------------------- */
const FALLBACK = {
  settings: {
    hotline: "",
    hotline_link: "",
    hero_badge: "Air Ambulance",
    hero_title: "Safe medical flights,",
    hero_highlight: "when every minute counts",
    hero_text:
      "We arrange fast, fully equipped air transfers with a trained medical team, so patients can reach the right hospital safely and quickly.",
    hero_points: ["Available 24 hours, 7 days a week", "Doctor and nurse on every flight", "Hospital-to-hospital transfer"],
    hero_btn_label: "Request Air Ambulance",
    hero_call_label: "Call Now",
    hero_card_title: "24/7 Emergency",
    hero_card_text: "Always ready to fly",
    hero_image_url: null,
    alert_title: "In an emergency, call us first",
    alert_text: "Our team answers around the clock and will start your plan right away.",
    services_label: "Our Services",
    services_title: "Choose the right way to travel",
    services_text: "Tap an option to start your request. Our doctors will advise the safest choice for the patient.",
    benefits_label: "Why Choose Us",
    benefits_title: "Care in the air, from start to finish",
    request_label: "Request a Flight",
    request_title: "Tell us about the patient",
    request_text: "Share a few details and our medical team will call you with a flight plan and a clear quote.",
    form_title: "Air ambulance request",
    cities: ["Dhaka", "Chittagong", "Sylhet", "Delhi", "Chennai", "Kolkata", "Mumbai", "Bangkok", "Kuala Lumpur", "Singapore"],
    cta_title: "Need a medical flight right now?",
    cta_text: "Call us any time. We will take care of the flight so you can focus on the patient.",
    cta_call_label: "Call Now",
    cta_btn2_label: "Contact Us",
    cta_btn2_link: "/contact",
  },
  services: [
    {
      id: "s1",
      icon: "plane",
      title: "International Transfer",
      text: "A fully equipped aircraft takes you from your home country to the hospital abroad.",
      features: ["Bangladesh to India, Thailand & more", "ICU-level equipment", "Immigration help included"],
    },
    {
      id: "s2",
      icon: "pin",
      title: "Domestic Transfer",
      text: "Fast transfer between cities inside the country, such as from a district hospital to Dhaka.",
      features: ["City-to-city flights", "Ambulance at both ends", "Quick arrangement"],
    },
    {
      id: "s3",
      icon: "bed",
      title: "Stretcher on Airline",
      text: "A lower-cost option for stable patients, using a stretcher on a scheduled commercial flight.",
      features: ["For stable patients", "Medical escort", "More affordable"],
    },
    {
      id: "s4",
      icon: "pulse",
      title: "Medical Escort",
      text: "A doctor or nurse travels with the patient on a regular flight to give care on the way.",
      features: ["Doctor or nurse", "Oxygen & medicines", "Door-to-door help"],
    },
  ],
  benefits: [
    { id: "b1", icon: "clock", title: "Fast Response", text: "We start arranging your flight as soon as you contact us, day or night." },
    { id: "b2", icon: "pulse", title: "Trained Medical Crew", text: "Experienced doctors and nurses look after the patient throughout the flight." },
    { id: "b3", icon: "plane", title: "Fully Equipped Aircraft", text: "Ventilator, monitors, oxygen, and emergency medicines on board." },
    { id: "b4", icon: "doc", title: "Paperwork Handled", text: "We help with permits, medical reports, and hospital acceptance letters." },
    { id: "b5", icon: "wallet", title: "Clear Pricing", text: "You get a full quote before you confirm. No hidden charges." },
    { id: "b6", icon: "users", title: "Family Can Travel", text: "Where space allows, a family member can fly with the patient." },
  ],
  steps: [
    { id: "t1", title: "Contact Us", text: "Share the patient's condition, location, and destination hospital." },
    { id: "t2", title: "Get a Plan & Quote", text: "Our medical team reviews the case and sends a flight plan with the cost." },
    { id: "t3", title: "Fly Safely", text: "We pick up the patient, fly, and hand over to the hospital team." },
  ],
};

const URGENCIES = [
  { value: "emergency", label: "Emergency, right now" },
  { value: "48h", label: "Within 48 hours" },
  { value: "planned", label: "Planned, a few days later" },
];

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/* "+880 1XXX-XXXXXX" -> "tel:+8801XXXXXXXXX" */
const telLink = (phone) => {
  const digits = String(phone || "").replace(/[^0-9+]/g, "");
  return digits ? `tel:${digits}` : "";
};

/* "/page" -> Link, "https://" -> notun tab, baki (#..., mailto:, tel:) -> <a> */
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
const useAirData = () => {
  const [data, setData] = useState(FALLBACK);
  const [live, setLive] = useState(false); // API theke ashle true (tokhon form server e jay)

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/air-ambulance`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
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
        settings.cities = list(d.settings.cities);
        setData({
          settings,
          services: list(d.services),
          benefits: list(d.benefits),
          steps: list(d.steps),
        });
        setLive(true);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Air Ambulance page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return { data, live };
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
    case "plane":
      return (
        <svg {...p}>
          <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />
        </svg>
      );
    case "pin":
      return (
        <svg {...p}>
          <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "bed":
      return (
        <svg {...p}>
          <path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" />
          <circle cx="7" cy="11" r="1.8" />
        </svg>
      );
    case "pulse":
      return (
        <svg {...p}>
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
        </svg>
      );
    case "clock":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case "doc":
      return (
        <svg {...p}>
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4M9 12h6M9 16h6" />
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
    case "users":
      return (
        <svg {...p}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" />
          <circle cx="17" cy="9" r="2.4" />
          <path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" />
        </svg>
      );
    case "phone":
      return (
        <svg {...p}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
  }
};

const ArrowIcon = () => (
  <svg {...base} width="14" height="14" strokeWidth="2">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

const ImageIcon = () => (
  <svg {...base} width="44" height="44" strokeWidth="1.6">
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
      className={`aa-reveal aa-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
    >
      {children}
    </div>
  );
};

const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);
  return (
    <div className={`aa-pic ${failed ? "aa-pic--empty" : ""} ${className}`}>
      {failed ? <ImageIcon /> : <img src={src} alt={alt} onError={() => setFailed(true)} />}
    </div>
  );
};

/* ---------------------------- PAGE ---------------------------- */
const initial = {
  name: "",
  phone: "",
  from: "",
  to: "",
  service: "",
  urgency: "emergency",
  notes: "",
  aa_trap: "", // lukano field: bot dhore
};

/* Server er field naam -> form er field naam */
const SERVER_FIELDS = {
  name: "name",
  phone: "phone",
  from_location: "from",
  to_location: "to",
  service_id: "service",
  urgency: "urgency",
  notes: "notes",
};

const AirAmbulance = () => {
  const { data, live } = useAirData();
  const { settings: s, services, benefits, steps } = data;

  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [sendError, setSendError] = useState("");
  const [refCode, setRefCode] = useState("");
  const formRef = useRef(null);

  const hotline = has(s.hotline) ? s.hotline.trim() : "";
  const hotlineLink = has(s.hotline_link) ? s.hotline_link : telLink(hotline);
  const heroPoints = list(s.hero_points).filter(has);
  const cities = list(s.cities).filter(has);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleInput = (e) => set(e.target.name, e.target.value);

  const scrollToForm = () => {
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Service card e click korle type select hoye form e niye jabe
  const pickService = (id) => {
    set("service", String(id));
    scrollToForm();
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Please enter the patient's name";
    if (!/^\+?[0-9][0-9\s-]{6,24}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number";
    if (!form.from.trim()) er.from = "Enter pick-up city or hospital";
    if (!form.to.trim()) er.to = "Enter destination city or hospital";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    setSendError("");
    if (Object.keys(er).length) return;

    if (!live) {
      setSendError(hotline ? `We could not send your request right now. Please call ${hotline}.` : "We could not send your request right now. Please try again in a minute.");
      return;
    }

    setStatus("sending");
    const serviceId = /^\d+$/.test(form.service) ? Number(form.service) : null;
    try {
      const res = await fetch(`${API_URL}/air-ambulance/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          from_location: form.from.trim(),
          to_location: form.to.trim(),
          service_id: serviceId,
          urgency: form.urgency,
          notes: form.notes.trim(),
          aa_trap: form.aa_trap,
        }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 422 && json.errors) {
        const next = {};
        Object.keys(json.errors).forEach((k) => {
          const key = SERVER_FIELDS[k] || k;
          next[key] = json.errors[k][0];
        });
        setErrors(next);
        setStatus("idle");
        return;
      }
      if (res.status === 429) {
        setSendError("Too many requests. Please wait a minute and try again.");
        setStatus("idle");
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setRefCode(json.data && json.data.ref_code ? json.data.ref_code : "");
      setStatus("success");
    } catch (err) {
      setSendError(hotline ? `We could not send your request. Please try again or call ${hotline}.` : "We could not send your request. Please check your internet and try again.");
      setStatus("idle");
    }
  };

  const reset = () => {
    setForm(initial);
    setErrors({});
    setSendError("");
    setRefCode("");
    setStatus("idle");
  };

  const err = (name) => errors[name] && <span className="aa-error">{errors[name]}</span>;

  const showHeroCard = has(s.hero_card_title) || has(s.hero_card_text);
  const showAlert = !!hotline && (has(s.alert_title) || has(s.alert_text));
  const showServicesHead = has(s.services_label) || has(s.services_title) || has(s.services_text);
  const showBenefitsHead = has(s.benefits_label) || has(s.benefits_title);
  const showCtaCall = !!hotline && has(s.cta_call_label);
  const showCta = has(s.cta_title) || has(s.cta_text) || showCtaCall || has(s.cta_btn2_label);

  return (
    <main className="aa-page">
      {/* ================= HERO ================= */}
      <section className="aa-hero">
        <div className="aa-blob aa-blob--one" aria-hidden="true" />
        <div className="aa-blob aa-blob--two" aria-hidden="true" />

        <div className="aa-container aa-hero-grid">
          <div className="aa-hero-text">
            {has(s.hero_badge) && <span className="aa-badge aa-in" style={{ "--d": "0s" }}>{s.hero_badge}</span>}
            <h1 className="aa-hero-title aa-in" style={{ "--d": "0.1s" }}>
              {s.hero_title} {has(s.hero_highlight) && <em>{s.hero_highlight}</em>}
            </h1>
            {has(s.hero_text) && (
              <p className="aa-hero-desc aa-in" style={{ "--d": "0.2s" }}>
                {s.hero_text}
              </p>
            )}

            {heroPoints.length > 0 && (
              <ul className="aa-points aa-in" style={{ "--d": "0.3s" }}>
                {heroPoints.map((p) => (
                  <li key={p}>
                    <span className="aa-tick"><Icon name="check" size={13} /></span>
                    {p}
                  </li>
                ))}
              </ul>
            )}

            {(has(s.hero_btn_label) || (hotline && has(s.hero_call_label))) && (
              <div className="aa-hero-actions aa-in" style={{ "--d": "0.4s" }}>
                {has(s.hero_btn_label) && (
                  <a href="#aa-request" className="aa-btn">
                    {s.hero_btn_label} <ArrowIcon />
                  </a>
                )}
                {hotline && has(s.hero_call_label) && (
                  <a href={hotlineLink} className="aa-btn aa-btn--ghost">
                    <Icon name="phone" size={16} /> {s.hero_call_label}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="aa-hero-media aa-in" style={{ "--d": "0.25s" }}>
            <Pic src={s.hero_image_url || Air} alt="Air ambulance for medical transfer" className="aa-hero-pic" />
            {showHeroCard && (
              <div className="aa-float">
                <span className="aa-float-icon"><Icon name="plane" size={22} /></span>
                <div>
                  {has(s.hero_card_title) && <strong>{s.hero_card_title}</strong>}
                  {has(s.hero_card_text) && <small>{s.hero_card_text}</small>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= EMERGENCY STRIP ================= */}
      {showAlert && (
        <div className="aa-container">
          <Reveal className="aa-alert">
            <span className="aa-alert-icon"><Icon name="phone" size={22} /></span>
            <div className="aa-alert-text">
              {has(s.alert_title) && <strong>{s.alert_title}</strong>}
              {has(s.alert_text) && <span>{s.alert_text}</span>}
            </div>
            <a href={hotlineLink} className="aa-alert-call">{hotline}</a>
          </Reveal>
        </div>
      )}

      {/* ================= SERVICES ================= */}
      {services.length > 0 && (
        <section className="aa-section">
          <div className="aa-container">
            {showServicesHead && (
              <Reveal className="aa-head">
                {has(s.services_label) && <span className="aa-label">{s.services_label}</span>}
                {has(s.services_title) && <h2 className="aa-title">{s.services_title}</h2>}
                {has(s.services_text) && <p className="aa-sub">{s.services_text}</p>}
              </Reveal>
            )}

            <div className="aa-services">
              {services.map((sv, i) => (
                <Reveal key={sv.id} delay={(i % 4) * 0.08} className="aa-service-wrap">
                  <article className="aa-service">
                    <span className="aa-service-icon"><Icon name={sv.icon} /></span>
                    <h3>{sv.title}</h3>
                    {has(sv.text) && <p>{sv.text}</p>}
                    {list(sv.features).length > 0 && (
                      <ul>
                        {list(sv.features).map((f) => (
                          <li key={f}>
                            <span className="aa-tick aa-tick--sm"><Icon name="check" size={10} /></span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                    <button type="button" className="aa-service-btn" onClick={() => pickService(sv.id)}>
                      Request this service <ArrowIcon />
                    </button>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= WHY CHOOSE US ================= */}
      {benefits.length > 0 && (
        <section className="aa-section aa-section--soft">
          <div className="aa-container">
            {showBenefitsHead && (
              <Reveal className="aa-head">
                {has(s.benefits_label) && <span className="aa-label">{s.benefits_label}</span>}
                {has(s.benefits_title) && <h2 className="aa-title">{s.benefits_title}</h2>}
              </Reveal>
            )}

            <div className="aa-features">
              {benefits.map((f, i) => (
                <Reveal key={f.id} delay={(i % 3) * 0.1} className="aa-feature">
                  <span className="aa-feature-icon"><Icon name={f.icon} /></span>
                  <div>
                    <h3>{f.title}</h3>
                    {has(f.text) && <p>{f.text}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= REQUEST FORM ================= */}
      <section className="aa-section" id="aa-request">
        <div className="aa-container aa-request" ref={formRef}>
          <Reveal direction="left" className="aa-request-info">
            {has(s.request_label) && <span className="aa-label">{s.request_label}</span>}
            {has(s.request_title) && <h2 className="aa-title">{s.request_title}</h2>}
            {has(s.request_text) && <p>{s.request_text}</p>}

            {steps.length > 0 && (
              <ol className="aa-steps">
                {steps.map((st, i) => (
                  <li key={st.id}>
                    <span className="aa-step-no">{i + 1}</span>
                    <div>
                      <h3>{st.title}</h3>
                      {has(st.text) && <p>{st.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Reveal>

          <Reveal direction="right" className="aa-form-card">
            {status === "success" ? (
              <div className="aa-success" role="status">
                <span className="aa-success-icon"><Icon name="check" size={34} /></span>
                <h3>Request received!</h3>
                <p>
                  Thank you, {form.name.trim().split(" ")[0] || "dear guest"}. Our team will call you very soon.
                  {refCode && (
                    <>
                      {" "}Your request number is <strong>{refCode}</strong>.
                    </>
                  )}
                  {hotline && ` For an emergency, please also call ${hotline}.`}
                </p>
                <button type="button" className="aa-btn" onClick={reset}>New request</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {has(s.form_title) && <h3 className="aa-form-title">{s.form_title}</h3>}

                {/* Bot dhorar lukano field: manush dekhe na */}
                <input
                  type="text"
                  name="aa_trap"
                  value={form.aa_trap}
                  onChange={handleInput}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
                />

                <div className="aa-row">
                  <div className={`aa-field ${errors.name ? "has-error" : ""}`}>
                    <label htmlFor="aa-name">Patient Name *</label>
                    <input id="aa-name" name="name" type="text" maxLength={80} placeholder="Patient's name" value={form.name} onChange={handleInput} />
                    {err("name")}
                  </div>
                  <div className={`aa-field ${errors.phone ? "has-error" : ""}`}>
                    <label htmlFor="aa-phone">Contact Phone *</label>
                    <input id="aa-phone" name="phone" type="tel" maxLength={30} placeholder="+880 1XXX-XXXXXX" value={form.phone} onChange={handleInput} />
                    {err("phone")}
                  </div>
                </div>

                <div className="aa-row">
                  <div className={`aa-field ${errors.from ? "has-error" : ""}`}>
                    <label htmlFor="aa-from">Pick-up City / Hospital *</label>
                    <input id="aa-from" name="from" list="aa-cities" maxLength={120} placeholder="e.g. Dhaka" value={form.from} onChange={handleInput} />
                    {err("from")}
                  </div>
                  <div className={`aa-field ${errors.to ? "has-error" : ""}`}>
                    <label htmlFor="aa-to">Destination *</label>
                    <input id="aa-to" name="to" list="aa-cities" maxLength={120} placeholder="e.g. Chennai" value={form.to} onChange={handleInput} />
                    {err("to")}
                  </div>
                </div>

                {cities.length > 0 && (
                  <datalist id="aa-cities">
                    {cities.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                )}

                <div className="aa-row">
                  <div className={`aa-field ${errors.service ? "has-error" : ""}`}>
                    <label htmlFor="aa-service">Service Type</label>
                    <select id="aa-service" name="service" value={form.service} onChange={handleInput}>
                      <option value="">Not sure, advise me</option>
                      {services.map((sv) => (
                        <option key={sv.id} value={String(sv.id)}>{sv.title}</option>
                      ))}
                    </select>
                    {err("service")}
                  </div>
                  <div className={`aa-field ${errors.urgency ? "has-error" : ""}`}>
                    <label htmlFor="aa-urgency">How urgent?</label>
                    <select id="aa-urgency" name="urgency" value={form.urgency} onChange={handleInput}>
                      {URGENCIES.map((u) => (
                        <option key={u.value} value={u.value}>{u.label}</option>
                      ))}
                    </select>
                    {err("urgency")}
                  </div>
                </div>

                <div className={`aa-field ${errors.notes ? "has-error" : ""}`}>
                  <label htmlFor="aa-notes">Patient condition (optional)</label>
                  <textarea
                    id="aa-notes"
                    name="notes"
                    rows="3"
                    maxLength={1000}
                    placeholder="e.g. diagnosis, oxygen needed, can sit or must lie down, number of companions"
                    value={form.notes}
                    onChange={handleInput}
                  />
                  {err("notes")}
                </div>

                {sendError && (
                  <p className="aa-error" role="alert">
                    {sendError}
                  </p>
                )}

                <button type="submit" className="aa-btn aa-btn--block" disabled={status === "sending"}>
                  {status === "sending" ? (
                    <>
                      <span className="aa-spinner" aria-hidden="true" /> Sending...
                    </>
                  ) : (
                    <>
                      Get Flight Plan <ArrowIcon />
                    </>
                  )}
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      {/* ================= CTA ================= */}
      {showCta && (
        <section className="aa-cta-wrap">
          <div className="aa-container">
            <Reveal className="aa-cta">
              <div>
                {has(s.cta_title) && <h2>{s.cta_title}</h2>}
                {has(s.cta_text) && <p>{s.cta_text}</p>}
              </div>
              {(showCtaCall || has(s.cta_btn2_label)) && (
                <div className="aa-cta-actions">
                  {showCtaCall && (
                    <a href={hotlineLink} className="aa-btn aa-btn--white">
                      {s.cta_call_label} <ArrowIcon />
                    </a>
                  )}
                  {has(s.cta_btn2_label) && (
                    <SmartLink to={s.cta_btn2_link} className="aa-btn aa-btn--outline-white">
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

export default AirAmbulance;