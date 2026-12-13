import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Accomation.css";
import { API_URL } from "../../components/api";

import bed from "../Image/Medicalvisa/better.jpg";

/* =====================================================
   MEDICAL ACCOMMODATION PAGE   (/services/medical-accommodation)
   - Lekha, stay option, "why stay" point, FAQ: Laravel API theke ashe
     GET  /api/medical-accommodation
   - Form: POST /api/medical-accommodation/requests  (admin panel e "Stay requests" e dekhay)
   - Admin e kono lekha khali rakhle oi jinish website e lukano thake.
   - Server bondho thakle nicher FALLBACK lekha dekhay.
   ===================================================== */

/* ---------------------------- FALLBACK DATA ---------------------------- */
const FALLBACK = {
  settings: {
    hero_badge: "Medical Accommodation",
    hero_title: "A comfortable stay",
    hero_highlight: "as you choose",
    hero_text:
      "Recovering far from home should feel safe and easy. We arrange clean, comfortable, and affordable places to stay for patients and their families during treatment.",
    hero_points: ["Stays close to partner hospitals", "Comfortable for patients & families", "Options for every budget"],
    hero_image_url: null,
    float_title: "Rest & Recover",
    float_text: "Close to your hospital",
    hero_btn_label: "Request a Stay",
    talk_btn_label: "Talk to Us",
    talk_btn_link: "/contact",
    stays_label: "Stay Options",
    stays_title: "Choose a stay that fits your needs",
    stays_text: "Tap an option to start your request. We will send you the best places available.",
    features_label: "Why Stay With Us",
    features_title: "Designed for patients and families",
    request_label: "Request Accommodation",
    request_title: "Tell us when and where you need a stay",
    request_text: "Share a few details and our team will send you suitable options with clear pricing.",
    steps: [
      { title: "Tell Us Your Needs", text: "Share your dates, hospital, and who is traveling." },
      { title: "Get Stay Options", text: "We send suitable places with clear pricing." },
      { title: "Confirm Your Booking", text: "Choose one and we confirm it for you." },
    ],
    faq_label: "FAQ",
    faq_title: "Common questions",
    cta_title: "Need a place to stay during treatment?",
    cta_text: "Let us handle your stay, so you and your family can focus on recovery.",
    cta_btn_label: "Contact Us",
    cta_btn_link: "/contact",
    cta_btn2_label: "Transport Service",
    cta_btn2_link: "/services/transport",
    cities: ["Delhi", "Chennai", "Kolkata", "Mumbai", "Bangkok", "Kuala Lumpur", "Singapore", "Beijing", "Shanghai", "Dhaka"],
  },
  stays: [
    {
      id: "Hospital Guest House",
      icon: "bed",
      title: "Hospital Guest House",
      text: "Simple, affordable rooms very close to the hospital, ideal for short or long treatment stays.",
      features: ["Very close to hospital", "Budget friendly", "Basic meals nearby"],
    },
    {
      id: "Serviced Apartment",
      icon: "home",
      title: "Serviced Apartment",
      text: "A home-like space with a kitchen and extra room, great for longer treatment and recovery.",
      features: ["Kitchen facilities", "More space & privacy", "Good for long stays"],
    },
    {
      id: "Hotel Room",
      icon: "hotel",
      title: "Hotel Room",
      text: "Comfortable hotel stays with daily housekeeping and easy access to transport.",
      features: ["Daily housekeeping", "Easy transport", "Flexible duration"],
    },
    {
      id: "Family Suite",
      icon: "users",
      title: "Family Suite",
      text: "A larger room or suite so the patient and family members can stay together comfortably.",
      features: ["Space for companions", "Comfortable seating", "Peaceful setting"],
    },
  ],
  features: [
    { id: "f1", icon: "pin", title: "Near the Hospital", text: "We choose stays close to your hospital to save travel time and effort." },
    { id: "f2", icon: "shield", title: "Clean & Safe", text: "Hygienic, safe places that suit patients who are recovering." },
    { id: "f3", icon: "wheelchair", title: "Accessible Options", text: "Ground-floor rooms and lift access where available for easy movement." },
    { id: "f4", icon: "car", title: "Easy Transport", text: "Pair your stay with airport pick-up and hospital transfers." },
    { id: "f5", icon: "wallet", title: "Clear Pricing", text: "You know the cost per night before you confirm. No hidden charges." },
    { id: "f6", icon: "support", title: "Local Support", text: "Our team helps you check in and is available if you need anything." },
  ],
  faqs: [
    {
      id: "q1",
      q: "Can my family stay with the patient?",
      a: "Yes. We can arrange rooms, suites, or apartments that comfortably fit the patient and family members or attendants.",
    },
    {
      id: "q2",
      q: "How far will the stay be from the hospital?",
      a: "We aim to arrange places close to your hospital. The exact distance depends on the city and the options available, and we will tell you before you confirm.",
    },
    {
      id: "q3",
      q: "Can I stay for a long time at a lower cost?",
      a: "Longer stays often have better rates, especially in serviced apartments. Tell us how long you plan to stay and we will suggest suitable options.",
    },
    {
      id: "q4",
      q: "What if my treatment takes longer than planned?",
      a: "Let us know as early as possible. We will help you extend your stay or move to a more suitable option.",
    },
  ],
};

const MAX_GUESTS = 10;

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
    case "bed":
      return (
        <svg {...p}>
          <path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" />
          <circle cx="7" cy="11" r="1.8" />
        </svg>
      );
    case "home":
      return (
        <svg {...p}>
          <path d="M4 11l8-7 8 7v9H4z" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case "hotel":
      return (
        <svg {...p}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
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
    case "pin":
      return (
        <svg {...p}>
          <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "shield":
      return (
        <svg {...p}>
          <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "wheelchair":
      return (
        <svg {...p}>
          <circle cx="10" cy="4.5" r="1.8" />
          <path d="M10 8v6h5l3 5M10 11h5" />
          <path d="M7 12.5A5 5 0 1 0 14 19" />
        </svg>
      );
    case "car":
      return (
        <svg {...p}>
          <path d="M5 16V11l2-5h10l2 5v5" />
          <path d="M3 16h18v3H3zM7 11h10" />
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

const ChevronIcon = () => (
  <svg {...base} width="18" height="18" strokeWidth="2">
    <path d="M6 9l6 6 6-6" />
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
      className={`ac-reveal ac-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
    >
      {children}
    </div>
  );
};

const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={`ac-pic ${failed ? "ac-pic--empty" : ""} ${className}`}>
      {failed ? <ImageIcon /> : <img src={src} alt={alt} onError={() => setFailed(true)} />}
    </div>
  );
};

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/* "/contact" -> <Link>, "https://..." -> notun tab, "#..." / "mailto:" / "tel:" -> shadharon <a> */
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
const useAccommodationData = () => {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/medical-accommodation`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        setData({
          settings: { ...FALLBACK.settings, ...d.settings },
          stays: list(d.stays).map((s) => ({ id: s.title, icon: s.icon, title: s.title, text: s.text, features: list(s.features) })),
          features: list(d.features).map((f) => ({ id: f.id, icon: f.icon, title: f.title, text: f.text })),
          faqs: list(d.faqs).map((f) => ({ id: f.id, q: f.question, a: f.answer })),
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Accommodation page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return data;
};

/* Server er field name -> form er field name */
const SERVER_FIELDS = {
  name: "name",
  phone: "phone",
  city: "city",
  stay_type: "stayType",
  check_in: "checkIn",
  check_out: "checkOut",
  guests: "guests",
  notes: "notes",
};

/* ---------------------------- PAGE ---------------------------- */
const initial = {
  name: "",
  phone: "",
  city: "",
  stayType: "",
  checkIn: "",
  checkOut: "",
  guests: "2",
  notes: "",
  company: "", // lukano ghor (spam bot dhorar jonno) - manush eta dekhe na
};

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const Accomation = () => {
  const { settings: s, stays, features, faqs } = useAccommodationData();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [sendError, setSendError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const formRef = useRef(null);

  const today = todayStr();
  const heroPoints = list(s.hero_points).filter(has);
  const steps = list(s.steps).filter((x) => x && has(x.title));
  const cities = list(s.cities).filter(has);
  const heroSrc = s.hero_image_url || bed;
  const showFloat = has(s.float_title) || has(s.float_text);
  const showCta = has(s.cta_title) || has(s.cta_text) || (has(s.cta_btn_label) && has(s.cta_btn_link)) || (has(s.cta_btn2_label) && has(s.cta_btn2_link));

  // Admin e stay option muche dile form theke o bad
  useEffect(() => {
    if (form.stayType && !stays.some((x) => x.id === form.stayType)) setForm((f) => ({ ...f, stayType: "" }));
  }, [stays]);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
    if (sendError) setSendError("");
  };

  const handleInput = (e) => set(e.target.name, e.target.value);

  // Stay card e click korle type select hoye form e niye jabe
  const pickStay = (id) => {
    set("stayType", id);
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Please enter your name";
    if (!/^\+?[0-9][0-9\s-]{6,24}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number";
    if (!form.city.trim()) er.city = "Enter city or hospital";
    if (!form.checkIn) er.checkIn = "Pick a date";
    else if (form.checkIn < today) er.checkIn = "Check-in cannot be in the past";
    if (!form.checkOut) er.checkOut = "Pick a date";
    else if (form.checkIn && form.checkOut <= form.checkIn) er.checkOut = "Must be after check-in";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const er = validate();
    setErrors(er);
    setSendError("");
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/medical-accommodation/requests`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
          stay_type: form.stayType,
          check_in: form.checkIn,
          check_out: form.checkOut,
          guests: Number(form.guests),
          notes: form.notes.trim(),
          company: form.company,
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
        return;
      }
      if (res.status === 422 && json.errors) {
        const out = {};
        Object.keys(json.errors).forEach((k) => {
          const key = SERVER_FIELDS[k];
          if (key && !out[key]) out[key] = json.errors[k][0];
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

  const reset = () => {
    setForm(initial);
    setErrors({});
    setSendError("");
    setStatus("idle");
  };

  const err = (name) => errors[name] && <span className="ac-error">{errors[name]}</span>;

  return (
    <main className="ac-page">
      {/* ================= HERO ================= */}
      <section className="ac-hero">
        <div className="ac-blob ac-blob--one" aria-hidden="true" />
        <div className="ac-blob ac-blob--two" aria-hidden="true" />

        <div className="ac-container ac-hero-grid">
          <div className="ac-hero-text">
            {has(s.hero_badge) && (
              <span className="ac-badge ac-in" style={{ "--d": "0s" }}>
                {s.hero_badge}
              </span>
            )}
            <h1 className="ac-hero-title ac-in" style={{ "--d": "0.1s" }}>
              {s.hero_title}
              {has(s.hero_highlight) && <em> {s.hero_highlight}</em>}
            </h1>
            {has(s.hero_text) && (
              <p className="ac-hero-desc ac-in" style={{ "--d": "0.2s" }}>
                {s.hero_text}
              </p>
            )}

            {heroPoints.length > 0 && (
              <ul className="ac-points ac-in" style={{ "--d": "0.3s" }}>
                {heroPoints.map((p) => (
                  <li key={p}>
                    <span className="ac-tick">
                      <Icon name="check" size={13} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            )}

            {(has(s.hero_btn_label) || (has(s.talk_btn_label) && has(s.talk_btn_link))) && (
              <div className="ac-hero-actions ac-in" style={{ "--d": "0.4s" }}>
                {has(s.hero_btn_label) && (
                  <a href="#ac-request" className="ac-btn">
                    {s.hero_btn_label} <ArrowIcon />
                  </a>
                )}
                {has(s.talk_btn_label) && (
                  <SmartLink to={s.talk_btn_link} className="ac-btn ac-btn--ghost">
                    {s.talk_btn_label}
                  </SmartLink>
                )}
              </div>
            )}
          </div>

          <div className="ac-hero-media ac-in" style={{ "--d": "0.25s" }}>
            <Pic key={heroSrc} src={heroSrc} alt="Comfortable accommodation for patients" className="ac-hero-pic" />
            {showFloat && (
              <div className="ac-float">
                <span className="ac-float-icon">
                  <Icon name="bed" size={22} />
                </span>
                <div>
                  {has(s.float_title) && <strong>{s.float_title}</strong>}
                  {has(s.float_text) && <small>{s.float_text}</small>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= STAY OPTIONS ================= */}
      {stays.length > 0 && (
        <section className="ac-section">
          <div className="ac-container">
            <Reveal className="ac-head">
              {has(s.stays_label) && <span className="ac-label">{s.stays_label}</span>}
              {has(s.stays_title) && <h2 className="ac-title">{s.stays_title}</h2>}
              {has(s.stays_text) && <p className="ac-sub">{s.stays_text}</p>}
            </Reveal>

            <div className="ac-stays">
              {stays.map((st, i) => (
                <Reveal key={st.id} delay={(i % 4) * 0.08} className="ac-stay-wrap">
                  <article className="ac-stay">
                    <span className="ac-stay-icon">
                      <Icon name={st.icon} />
                    </span>
                    <h3>{st.title}</h3>
                    {has(st.text) && <p>{st.text}</p>}
                    {st.features.length > 0 && (
                      <ul>
                        {st.features.map((f) => (
                          <li key={f}>
                            <span className="ac-tick ac-tick--sm">
                              <Icon name="check" size={10} />
                            </span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                    <button type="button" className="ac-stay-btn" onClick={() => pickStay(st.id)}>
                      Request this stay <ArrowIcon />
                    </button>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= FEATURES ================= */}
      {features.length > 0 && (
        <section className="ac-section ac-section--soft">
          <div className="ac-container">
            <Reveal className="ac-head">
              {has(s.features_label) && <span className="ac-label">{s.features_label}</span>}
              {has(s.features_title) && <h2 className="ac-title">{s.features_title}</h2>}
            </Reveal>

            <div className="ac-features">
              {features.map((f, i) => (
                <Reveal key={f.id} delay={(i % 3) * 0.1} className="ac-feature">
                  <span className="ac-feature-icon">
                    <Icon name={f.icon} />
                  </span>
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
      <section className="ac-section" id="ac-request">
        <div className="ac-container ac-request" ref={formRef}>
          <Reveal direction="left" className="ac-request-info">
            {has(s.request_label) && <span className="ac-label">{s.request_label}</span>}
            {has(s.request_title) && <h2 className="ac-title">{s.request_title}</h2>}
            {has(s.request_text) && <p>{s.request_text}</p>}

            {steps.length > 0 && (
              <ol className="ac-steps">
                {steps.map((st, i) => (
                  <li key={`${st.title}-${i}`}>
                    <span className="ac-step-no">{i + 1}</span>
                    <div>
                      <h3>{st.title}</h3>
                      {has(st.text) && <p>{st.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Reveal>

          <Reveal direction="right" className="ac-form-card">
            {status === "success" ? (
              <div className="ac-success" role="status">
                <span className="ac-success-icon">
                  <Icon name="check" size={34} />
                </span>
                <h3>Request received!</h3>
                <p>Thank you, {form.name.trim().split(" ")[0] || "dear guest"}. Our team will contact you soon with suitable stay options.</p>
                <button type="button" className="ac-btn" onClick={reset}>
                  New request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 className="ac-form-title">Accommodation request</h3>

                {/* Lukano ghor: manush dekhe na, bot puron kore. Server oi request rakhe na. */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
                  <label htmlFor="ac-company">Company</label>
                  <input id="ac-company" name="company" type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={handleInput} />
                </div>

                <div className="ac-row">
                  <div className={`ac-field ${errors.name ? "has-error" : ""}`}>
                    <label htmlFor="ac-name">Full Name *</label>
                    <input id="ac-name" name="name" type="text" maxLength={80} autoComplete="name" placeholder="Your name" value={form.name} onChange={handleInput} />
                    {err("name")}
                  </div>
                  <div className={`ac-field ${errors.phone ? "has-error" : ""}`}>
                    <label htmlFor="ac-phone">Phone *</label>
                    <input id="ac-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" placeholder="+880 1XXX-XXXXXX" value={form.phone} onChange={handleInput} />
                    {err("phone")}
                  </div>
                </div>

                <div className="ac-row">
                  <div className={`ac-field ${errors.city ? "has-error" : ""}`}>
                    <label htmlFor="ac-city">City or Hospital *</label>
                    <input id="ac-city" name="city" maxLength={100} list={cities.length ? "ac-cities" : undefined} placeholder="e.g. Chennai" value={form.city} onChange={handleInput} />
                    {err("city")}
                  </div>
                  <div className={`ac-field ${errors.stayType ? "has-error" : ""}`}>
                    <label htmlFor="ac-type">Stay Type</label>
                    <select id="ac-type" name="stayType" value={form.stayType} onChange={handleInput}>
                      <option value="">Any, suggest for me</option>
                      {stays.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.title}
                        </option>
                      ))}
                    </select>
                    {err("stayType")}
                  </div>
                </div>

                {cities.length > 0 && (
                  <datalist id="ac-cities">
                    {cities.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                )}

                <div className="ac-row ac-row--3">
                  <div className={`ac-field ${errors.checkIn ? "has-error" : ""}`}>
                    <label htmlFor="ac-in">Check-in *</label>
                    <input id="ac-in" name="checkIn" type="date" min={today} value={form.checkIn} onChange={handleInput} />
                    {err("checkIn")}
                  </div>
                  <div className={`ac-field ${errors.checkOut ? "has-error" : ""}`}>
                    <label htmlFor="ac-out">Check-out *</label>
                    <input id="ac-out" name="checkOut" type="date" min={form.checkIn || today} value={form.checkOut} onChange={handleInput} />
                    {err("checkOut")}
                  </div>
                  <div className={`ac-field ${errors.guests ? "has-error" : ""}`}>
                    <label htmlFor="ac-guests">Guests</label>
                    <select id="ac-guests" name="guests" value={form.guests} onChange={handleInput}>
                      {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "person" : "people"}
                        </option>
                      ))}
                    </select>
                    {err("guests")}
                  </div>
                </div>

                <div className={`ac-field ${errors.notes ? "has-error" : ""}`}>
                  <label htmlFor="ac-notes">Special needs (optional)</label>
                  <textarea
                    id="ac-notes"
                    name="notes"
                    rows="3"
                    maxLength={1000}
                    placeholder="e.g. wheelchair access, ground floor, kitchen, budget"
                    value={form.notes}
                    onChange={handleInput}
                  />
                  {err("notes")}
                </div>

                {sendError && (
                  <p className="ac-error" role="alert" style={{ marginBottom: 12 }}>
                    {sendError}
                  </p>
                )}

                <button type="submit" className="ac-btn ac-btn--block" disabled={status === "sending"}>
                  {status === "sending" ? (
                    <>
                      <span className="ac-spinner" aria-hidden="true" /> Sending...
                    </>
                  ) : (
                    <>
                      Get Stay Options <ArrowIcon />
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
        <section className="ac-cta-wrap">
          <div className="ac-container">
            <Reveal className="ac-cta">
              <div>
                {has(s.cta_title) && <h2>{s.cta_title}</h2>}
                {has(s.cta_text) && <p>{s.cta_text}</p>}
              </div>
              <div className="ac-cta-actions">
                {has(s.cta_btn_label) && (
                  <SmartLink to={s.cta_btn_link} className="ac-btn ac-btn--white">
                    {s.cta_btn_label} <ArrowIcon />
                  </SmartLink>
                )}
                {has(s.cta_btn2_label) && (
                  <SmartLink to={s.cta_btn2_link} className="ac-btn ac-btn--outline-white">
                    {s.cta_btn2_label}
                  </SmartLink>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
};

export default Accomation;