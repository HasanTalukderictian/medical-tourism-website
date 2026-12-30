import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/MedicalVisaAssistance.css";
import { API_URL } from "../../components/api";

import image from "../Image/Medicalvisa/medicalvisa.jpg";

/* =====================================================
   WEBSITE > MEDICAL VISA ASSISTANCE
   Data ashe: GET {API_URL}/medical-visa  (admin panel > Medical Visa theke bodlano jay)
   API kaj na korle / load hobar age: nicher DEFAULT lekha dekhay, page kokhono khali hoy na.
   ===================================================== */

/* ---------------------------- DEFAULT (API na thakle) ---------------------------- */
const DEFAULT_SETTINGS = {
  hero_badge: "Medical Visa Assistance",
  hero_title: "Your medical visa,",
  hero_highlight: "made simple",
  hero_text:
    "From the document checklist to the hospital invitation letter, we guide you through every step of the medical visa process so you can focus on your health.",
  float_title: "Guided Step by Step",
  float_text: "From documents to arrival",
  hero_image: null, // null = nicher local picture
  hero_points: ["Complete document guidance", "Hospital invitation letter support", "Companion visa assistance"],
  services_label: "How We Help",
  services_title: "Complete support for your visa journey",
  services_text: "Our team handles the paperwork guidance so you do not have to worry.",
  steps_label: "Our Process",
  steps_title: "5 simple steps to your visa",
  docs_label: "Documents",
  docs_title: "What you usually need",
  docs_text: "This is a general guide. We send you the exact list for your destination country.",
  personal_title: "Personal Documents",
  medical_title: "Medical Documents",
  personal_docs: [
    "Valid passport (6+ months validity)",
    "Passport-size photographs",
    "Completed visa application form",
    "Proof of funds or bank statement",
    "Travel and accommodation details",
  ],
  medical_docs: [
    "Medical reports and test results",
    "Doctor's referral or prescription",
    "Hospital appointment confirmation",
    "Hospital invitation letter",
    "Companion's passport and details",
  ],
  countries_label: "Destinations",
  countries_title: "Countries we support",
  countries_text: "Click a country to see the medical visa documents you need.",
  note_text:
    "Visa rules and requirements differ by country and can change at any time. The final decision is always made by the embassy or immigration authority. We guide you to prepare a complete application.",
  faq_label: "FAQ",
  faq_title: "Common visa questions",
  cta_title: "Need help with your medical visa?",
  cta_text: "Talk to our team today and get a clear checklist for your treatment destination.",
};

const DEFAULT_SERVICES = [
  { id: "s1", icon: "list", title: "Document Checklist", text: "A clear list of every paper you need, so nothing is missed or delayed." },
  { id: "s2", icon: "mail", title: "Hospital Invitation Letter", text: "We coordinate with the hospital to get your appointment and invitation letter." },
  { id: "s3", icon: "form", title: "Application Support", text: "Help filling out visa forms correctly and preparing your file." },
  { id: "s4", icon: "calendar", title: "Visa Appointment", text: "We guide you on booking your visa center or embassy appointment." },
  { id: "s5", icon: "users", title: "Companion Visa", text: "Support for a family member or attendant to travel with the patient." },
  { id: "s6", icon: "refresh", title: "Follow-up & Extension", text: "Guidance if you need to extend your stay or return for follow-up care." },
];

const DEFAULT_STEPS = [
  { id: "p1", title: "Share Your Case", text: "Tell us your condition and where you plan to get treatment." },
  { id: "p2", title: "Get Your Checklist", text: "We send the exact documents needed for your destination." },
  { id: "p3", title: "Hospital Letter", text: "We help arrange your appointment and the hospital invitation letter." },
  { id: "p4", title: "Apply for Visa", text: "We review your file and guide you through the application." },
  { id: "p5", title: "Travel with Confidence", text: "Get ready for travel, stay, and your hospital arrival." },
];

/* FAQ — accordion */
const DEFAULT_FAQS = [
  {
    id: "f1",
    q: "How long does a medical visa take?",
    a: "Processing time depends on the country and the embassy or visa center. We guide you on the expected time and help you apply early so there is no last-minute rush.",
  },
  {
    id: "f2",
    q: "Can my family member travel with me?",
    a: "Yes. Most countries allow a companion or attendant visa for a family member. We help you prepare the companion's documents along with the patient's file.",
  },
  {
    id: "f3",
    q: "Do you guarantee visa approval?",
    a: "No one can guarantee a visa — the final decision is always made by the embassy or immigration authority. We make sure your application is complete and correct to give you the best chance.",
  },
  {
    id: "f4",
    q: "What if my visa is rejected?",
    a: "We review the reason for rejection, help you fix any missing or weak points, and guide you to re-apply with a stronger file.",
  },
];

/* opt: true = "If applicable" tag dekhabe (shobar lage na) */
const DEFAULT_COUNTRIES = [
  {
    id: "c1",
    name: "India",
    hospitals: "Apollo Hospitals, Fortis Healthcare, Max Healthcare",
    docs: [
      { text: "Medical invitation letter from a hospital in India with a specific appointment date", opt: false },
      { text: "All original medical documents", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Medical case summary", opt: true },
      { text: "Profession proof of the patient", opt: false },
      { text: "Medical attendant documents", opt: true },
    ],
  },
  {
    id: "c2",
    name: "Thailand",
    hospitals: "Bumrungrad Hospital, Bangkok Hospital",
    docs: [
      { text: "Medical appointment letter from a hospital in Thailand", opt: true },
      { text: "Recent medical case summary issued by the local hospital", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Acceptance for treatment / invitation letter from the receiving hospital in Thailand", opt: false },
      { text: "Hospital letter confirming the patient's medical condition and necessity of treatment in Thailand", opt: false },
      { text: "Accompanying person's name(s) and relationship details", opt: true },
      { text: "Air ambulance booking confirmation letter", opt: true },
      { text: "Medical letter and action plan", opt: true },
    ],
  },
  {
    id: "c3",
    name: "Malaysia",
    hospitals: "Prince Court Medical Centre, Gleneagles Kuala Lumpur",
    docs: [
      { text: "Medical appointment letter from a hospital in Malaysia", opt: true },
      { text: "Recent medical case summary issued by the local hospital", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Acceptance for treatment / invitation letter from the receiving hospital in Malaysia", opt: false },
      { text: "Hospital letter confirming the patient's medical condition and necessity of treatment", opt: false },
      { text: "Accompanying person's name(s) and relationship details", opt: true },
      { text: "Air ambulance booking confirmation letter", opt: true },
      { text: "Medical letter and action plan", opt: true },
    ],
  },
  {
    id: "c4",
    name: "China",
    hospitals: "Beijing United Family Hospital, Shanghai East Hospital",
    docs: [
      { text: "Medical appointment letter from a hospital in China", opt: true },
      { text: "Recent medical case summary issued by the local hospital", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Acceptance for treatment / invitation letter from the receiving hospital in China", opt: false },
      { text: "Hospital letter confirming the patient's medical condition and necessity of treatment in China", opt: false },
      { text: "Accompanying person's name(s) and relationship details", opt: false },
      { text: "Air ambulance travel details", opt: true },
    ],
  },
];

const DEFAULT_DATA = {
  settings: DEFAULT_SETTINGS,
  services: DEFAULT_SERVICES,
  steps: DEFAULT_STEPS,
  faqs: DEFAULT_FAQS,
  countries: DEFAULT_COUNTRIES,
};

/* ---------------------------- API ---------------------------- */
const ICONS = ["list", "mail", "form", "calendar", "users", "refresh", "shield", "doc", "info", "check"];

const str = (v) => (typeof v === "string" ? v.trim() : "");
const list = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const arr = (v) => (Array.isArray(v) ? v : []);

/* API er settings -> page er lekha. Admin e khali rakha lekha = khali (dekhabe na), hero_title khali hole default */
const toSettings = (s) => {
  const src = s && typeof s === "object" ? s : {};
  const out = { ...DEFAULT_SETTINGS };
  Object.keys(DEFAULT_SETTINGS).forEach((key) => {
    if (!(key in src)) return; // API te nai -> default thakuk
    if (key === "hero_points" || key === "personal_docs" || key === "medical_docs") {
      out[key] = list(src[key]);
    } else if (key === "hero_image") {
      out[key] = str(src[key]) || null;
    } else {
      out[key] = str(src[key]);
    }
  });
  if (!out.hero_title) out.hero_title = DEFAULT_SETTINGS.hero_title;
  return out;
};

const toData = (d) => {
  const src = d && typeof d === "object" ? d : {};
  return {
    settings: toSettings(src.settings),
    services: arr(src.services)
      .map((x, i) => ({
        id: x && x.id != null ? x.id : `s${i}`,
        icon: ICONS.indexOf(str(x && x.icon)) >= 0 ? str(x.icon) : "check",
        title: str(x && x.title),
        text: str(x && x.text),
      }))
      .filter((x) => x.title),
    steps: arr(src.steps)
      .map((x, i) => ({ id: x && x.id != null ? x.id : `p${i}`, title: str(x && x.title), text: str(x && x.text) }))
      .filter((x) => x.title),
    faqs: arr(src.faqs)
      .map((x, i) => ({ id: x && x.id != null ? x.id : `f${i}`, q: str(x && x.q), a: str(x && x.a) }))
      .filter((x) => x.q && x.a),
    countries: arr(src.countries)
      .map((x, i) => ({
        id: x && x.id != null ? x.id : `c${i}`,
        name: str(x && x.name),
        hospitals: str(x && x.hospitals),
        docs: arr(x && x.docs)
          .map((doc) => ({
            text: typeof doc === "string" ? str(doc) : str(doc && doc.text),
            opt: Boolean(doc && typeof doc === "object" && doc.opt),
          }))
          .filter((doc) => doc.text),
      }))
      .filter((x) => x.name),
  };
};

/* Ek bar load hole 60 second memory te rakhi (onno page ghure ashle abar load lage na) */
const CACHE_MS = 60 * 1000;
let cache = null; // { at, data }

const loadVisaPage = async () => {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  const res = await fetch(`${API_URL}/medical-visa`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json || !json.data) throw new Error("Bad response");
  const data = toData(json.data);
  cache = { at: Date.now(), data };
  return data;
};

/* [data, status]  status: "loading" | "ready" | "error"  (error holeo default data dekhay) */
const useVisaPage = () => {
  const [state, setState] = useState(() =>
    cache ? { data: cache.data, status: "ready" } : { data: DEFAULT_DATA, status: "loading" }
  );

  const load = useCallback(() => {
    let alive = true;
    loadVisaPage()
      .then((data) => {
        if (alive) setState({ data, status: "ready" });
      })
      .catch(() => {
        if (alive) setState((old) => ({ data: old.data, status: "error" }));
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => load(), [load]);

  return [state.data, state.status];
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
    case "list":
      return (
        <svg {...p}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </svg>
      );
    case "mail":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case "form":
      return (
        <svg {...p}>
          <path d="M7 3h7l5 5v13H7z" />
          <path d="M14 3v5h5M10 13h6M10 17h4" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18" />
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
    case "refresh":
      return (
        <svg {...p}>
          <path d="M20 12a8 8 0 1 1-2.4-5.7" />
          <path d="M20 4v5h-5" />
        </svg>
      );
    case "shield":
      return (
        <svg {...p}>
          <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "info":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      );
    case "close":
      return (
        <svg {...p}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...p}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    case "phone":
      return (
        <svg {...p}>
          <path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L16 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" />
        </svg>
      );
    case "doc":
      return (
        <svg {...p}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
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
// ...rest: onClick, role, tabIndex er moto baki prop div e chole jay
const Reveal = ({ children, className = "", delay = 0, ...rest }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return undefined;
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
      className={`vs-reveal ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
      {...rest}
    >
      {children}
    </div>
  );
};

/* Admin er picture load na hole local picture, oita o na hole icon */
const Pic = ({ src, fallback, alt, className = "" }) => {
  const [current, setCurrent] = useState(src || fallback || "");

  useEffect(() => {
    setCurrent(src || fallback || "");
  }, [src, fallback]);

  const onError = () => {
    if (fallback && current !== fallback) setCurrent(fallback);
    else setCurrent("");
  };

  return (
    <div className={`vs-pic ${current ? "" : "vs-pic--empty"} ${className}`}>
      {current ? <img src={current} alt={alt} onError={onError} /> : <ImageIcon />}
    </div>
  );
};

/* ------------------- FAQ accordion ------------------- */
const Faq = ({ item, open, onToggle }) => (
  <div className={`vs-faq-item ${open ? "is-open" : ""}`}>
    <button type="button" className="vs-faq-q" aria-expanded={open} onClick={onToggle}>
      <span>{item.q}</span>
      <span className="vs-chevron"><Icon name="chevron" size={18} /></span>
    </button>
    <div className="vs-faq-a">
      <div className="vs-faq-inner">
        <p>{item.a}</p>
      </div>
    </div>
  </div>
);

/* ------------------- Appointment / Booking modal (form) ------------------- */
const initialBooking = { name: "", phone: "", country: "", message: "", trap: "" };

const AppointmentModal = ({ countries, onClose }) => {
  const [form, setForm] = useState(initialBooking);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [refCode, setRefCode] = useState("");
  const closeBtn = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Esc e bondho, pichoner scroll bondho
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (closeBtn.current) closeBtn.current.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
    };
  }, []);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = "Please enter patient name";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number";
    setErrors(er);
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 422 && data && data.errors) {
        const be = {};
        Object.keys(data.errors).forEach((k) => { be[k] = data.errors[k][0]; });
        setErrors(be);
        setStatus("idle");
        return;
      }
      if (!res.ok) {
        setStatus("idle");
        setErrors({ form: (data && data.message) || "Kichu ekta vul holo, abar try koro." });
        return;
      }
      setRefCode(data && data.data ? data.data.ref_code : "");
      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setErrors({ form: "Server e connect kora gelo na. Pore try koro." });
    }
  };

  const err = (n) => errors[n] && <span className="vs-ap-error">{errors[n]}</span>;

  return (
    <div
      className="vs-modal-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="vs-modal" role="dialog" aria-modal="true" aria-labelledby="vs-ap-title">
        <div className="vs-modal-head">
          <span className="vs-modal-badge"><Icon name="calendar" size={22} /></span>
          <div className="vs-modal-heading">
            <span className="vs-modal-eyebrow">Appointment</span>
            <h3 id="vs-ap-title">Book an appointment</h3>
            <p>Fill the form, our team will call you back within 24 hours.</p>
          </div>
          <button ref={closeBtn} type="button" className="vs-modal-close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="vs-modal-body">
          {status === "success" ? (
            <div className="vs-ap-success" role="status">
              <span className="vs-ap-success-icon"><Icon name="check" size={30} /></span>
              <h4>Appointment requested!</h4>
              <p>
                Thank you{form.name.trim() ? `, ${form.name.trim().split(" ")[0]}` : ""}. Our team will contact you
                shortly{refCode ? ` (Ref: ${refCode})` : ""}.
              </p>
              <button type="button" className="vs-btn vs-btn--ghost" onClick={onClose}>Close</button>
            </div>
          ) : (
            <form className="vs-ap-form" onSubmit={handleSubmit} noValidate>
              {/* honeypot */}
              <input
                type="text"
                name="trap"
                value={form.trap}
                onChange={handleInput}
                tabIndex={-1}
                autoComplete="off"
                style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
                aria-hidden="true"
              />

              {errors.form && <div className="vs-ap-formerror">{errors.form}</div>}

              <div className="vs-ap-row">
                <div className={`vs-ap-field ${errors.name ? "has-error" : ""}`}>
                  <label htmlFor="vs-ap-name">Patient name *</label>
                  <input id="vs-ap-name" name="name" placeholder="Full name" value={form.name} onChange={handleInput} />
                  {err("name")}
                </div>
                <div className={`vs-ap-field ${errors.phone ? "has-error" : ""}`}>
                  <label htmlFor="vs-ap-phone">Phone / WhatsApp *</label>
                  <input id="vs-ap-phone" name="phone" type="tel" placeholder="+880 1XXX-XXXXXX" value={form.phone} onChange={handleInput} />
                  {err("phone")}
                </div>
              </div>

              <div className="vs-ap-field">
                <label htmlFor="vs-ap-country">Destination country</label>
                <select id="vs-ap-country" name="country" value={form.country} onChange={handleInput}>
                  <option value="">Any / advise me</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="vs-ap-field">
                <label htmlFor="vs-ap-message">Message (optional)</label>
                <textarea id="vs-ap-message" name="message" rows="3" placeholder="Treatment, patient condition or any question" value={form.message} onChange={handleInput} />
              </div>

              <button type="submit" className="vs-btn vs-ap-submit" disabled={status === "sending"}>
                {status === "sending" ? (
                  <>
                    <span className="vs-ap-spinner" aria-hidden="true" /> Sending...
                  </>
                ) : (
                  <>
                    Request Appointment <ArrowIcon />
                  </>
                )}
              </button>
              <p className="vs-ap-note">No payment now. We confirm everything first.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* ------------------- Country er document modal ------------------- */
const CountryModal = ({ countries, index, onChange, onClose }) => {
  const country = countries[index];
  const closeBtn = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Esc chaple bondho, pichoner page scroll bondho
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (closeBtn.current) closeBtn.current.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
    };
  }, []);

  if (!country) return null;

  const must = country.docs.filter((d) => !d.opt).length;

  return (
    <div
      className="vs-modal-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="vs-modal" role="dialog" aria-modal="true" aria-labelledby="vs-modal-title">
        <div className="vs-modal-head">
          <span className="vs-modal-badge">{country.name.charAt(0)}</span>
          <div className="vs-modal-heading">
            <span className="vs-modal-eyebrow">Medical Visa Documents</span>
            <h3 id="vs-modal-title">{country.name}</h3>
            {country.hospitals && <p>{country.hospitals}</p>}
          </div>
          <button ref={closeBtn} type="button" className="vs-modal-close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Onno desh e jete tab */}
        {countries.length > 1 && (
          <div className="vs-modal-tabs" role="tablist" aria-label="Choose country">
            {countries.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                className={`vs-modal-tab ${i === index ? "is-active" : ""}`}
                onClick={() => onChange(i)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="vs-modal-body" key={country.id}>
          {country.docs.length > 0 ? (
            <>
              <p className="vs-modal-count">
                <Icon name="doc" size={16} />
                <span>
                  <strong>
                    {country.docs.length} {country.docs.length === 1 ? "document" : "documents"}
                  </strong>{" "}
                  · {must} required
                  {country.docs.length > must ? `, ${country.docs.length - must} if applicable` : ""}
                </span>
              </p>

              <ol className="vs-modal-list">
                {country.docs.map((d, i) => (
                  <li key={`${i}-${d.text}`} className={d.opt ? "is-optional" : ""} style={{ "--i": i }}>
                    <span className="vs-modal-no">{i + 1}</span>
                    <span className="vs-modal-text">
                      {d.text}
                      {d.opt && <em className="vs-modal-tag">If applicable</em>}
                    </span>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="vs-modal-count">
              <Icon name="doc" size={16} />
              <span>Contact us and we will send you the document list for {country.name}.</span>
            </p>
          )}

          <div className="vs-modal-note">
            <Icon name="info" size={18} />
            <p>
              Your passport, photos and visa form are also needed. Rules can change at any time, so we confirm the
              exact list for your case before you apply.
            </p>
          </div>
        </div>

        <div className="vs-modal-foot">
          <button type="button" className="vs-btn vs-btn--ghost" onClick={onClose}>
            Close
          </button>
          <Link to="/contact" className="vs-btn" onClick={onClose}>
            Get Visa Help <ArrowIcon />
          </Link>
        </div>
      </div>
    </div>
  );
};

/* Section er upore label + heading + choto lekha (khali gula dekhay na) */
const Head = ({ label, title, text }) => {
  if (!label && !title && !text) return null;
  return (
    <Reveal className="vs-head">
      {label && <span className="vs-label">{label}</span>}
      {title && <h2 className="vs-title">{title}</h2>}
      {text && <p className="vs-sub">{text}</p>}
    </Reveal>
  );
};

/* ---------------------------- PAGE ---------------------------- */
const MedicalVisaAssistance = () => {
  const [data] = useVisaPage();
  const { settings: s, services, steps, faqs, countries } = data;
  const [country, setCountry] = useState(null); // null = modal bondho, number = kon desh
  const [openFaq, setOpenFaq] = useState(0); // prothom FAQ khola
  const [booking, setBooking] = useState(false); // appointment modal

  // Data bodlay country kome gele modal bondho
  useEffect(() => {
    if (country !== null && country >= countries.length) setCountry(null);
  }, [countries, country]);

  const openOnKey = (e, i) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setCountry(i);
    }
  };

  const hasDocs = s.personal_docs.length > 0 || s.medical_docs.length > 0;

  return (
    <main className="vs-page">
      {/* ================= HERO ================= */}
      <section className="vs-hero">
        <div className="vs-blob vs-blob--one" aria-hidden="true" />
        <div className="vs-blob vs-blob--two" aria-hidden="true" />

        <div className="vs-container vs-hero-grid">
          <div className="vs-hero-text">
            {s.hero_badge && (
              <span className="vs-badge vs-in" style={{ "--d": "0s" }}>
                {s.hero_badge}
              </span>
            )}
            <h1 className="vs-hero-title vs-in" style={{ "--d": "0.1s" }}>
              {s.hero_title}
              {s.hero_highlight && (
                <>
                  {" "}
                  <em>{s.hero_highlight}</em>
                </>
              )}
            </h1>
            {s.hero_text && (
              <p className="vs-hero-desc vs-in" style={{ "--d": "0.2s" }}>
                {s.hero_text}
              </p>
            )}

            {s.hero_points.length > 0 && (
              <ul className="vs-points vs-in" style={{ "--d": "0.3s" }}>
                {s.hero_points.map((p, i) => (
                  <li key={`${i}-${p}`}>
                    <span className="vs-tick">
                      <Icon name="check" size={13} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            )}

            <div className="vs-hero-actions vs-in" style={{ "--d": "0.4s" }}>
              <Link to="/contact" className="vs-btn">
                Get Visa Help <ArrowIcon />
              </Link>
              <button type="button" className="vs-btn vs-btn--ghost" onClick={() => setBooking(true)}>
                Book Appointment
              </button>
            </div>
          </div>

          <div className="vs-hero-media vs-in" style={{ "--d": "0.25s" }}>
            <Pic src={s.hero_image} fallback={image} alt="Medical visa assistance" className="vs-hero-pic" />
            {(s.float_title || s.float_text) && (
              <div className="vs-float">
                <span className="vs-float-icon">
                  <Icon name="shield" size={22} />
                </span>
                <div>
                  {s.float_title && <strong>{s.float_title}</strong>}
                  {s.float_text && <small>{s.float_text}</small>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      {services.length > 0 && (
        <section className="vs-section">
          <div className="vs-container">
            <Head label={s.services_label} title={s.services_title} text={s.services_text} />

            <div className="vs-services">
              {services.map((x, i) => (
                <Reveal key={x.id} delay={(i % 3) * 0.1} className="vs-service">
                  <span className="vs-service-icon">
                    <Icon name={x.icon} />
                  </span>
                  <h3>{x.title}</h3>
                  {x.text && <p>{x.text}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= PROCESS ================= */}
      {steps.length > 0 && (
        <section className="vs-section vs-section--soft">
          <div className="vs-container">
            <Head label={s.steps_label} title={s.steps_title} />

            <ol className="vs-steps">
              {steps.map((x, i) => (
                <Reveal key={x.id} delay={i * 0.1} className="vs-step">
                  <span className="vs-step-no">{i + 1}</span>
                  <h3>{x.title}</h3>
                  {x.text && <p>{x.text}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= DOCUMENTS ================= */}
      {hasDocs && (
        <section className="vs-section">
          <div className="vs-container">
            <Head label={s.docs_label} title={s.docs_title} text={s.docs_text} />

            <div className="vs-docs">
              {s.personal_docs.length > 0 && (
                <Reveal className="vs-doc-card">
                  {s.personal_title && <h3>{s.personal_title}</h3>}
                  <ul>
                    {s.personal_docs.map((d, i) => (
                      <li key={`${i}-${d}`}>
                        <span className="vs-tick">
                          <Icon name="check" size={13} />
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}

              {s.medical_docs.length > 0 && (
                <Reveal delay={0.1} className="vs-doc-card vs-doc-card--accent">
                  {s.medical_title && <h3>{s.medical_title}</h3>}
                  <ul>
                    {s.medical_docs.map((d, i) => (
                      <li key={`${i}-${d}`}>
                        <span className="vs-tick">
                          <Icon name="check" size={13} />
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ================= COUNTRIES ================= */}
      {(countries.length > 0 || s.note_text) && (
        <section className="vs-section vs-section--soft">
          <div className="vs-container">
            {countries.length > 0 && (
              <>
                <Head label={s.countries_label} title={s.countries_title} text={s.countries_text} />

                <div className="vs-countries">
                  {countries.map((c, i) => (
                    <Reveal
                      key={c.id}
                      delay={(i % 4) * 0.1}
                      className="vs-country vs-country--click"
                      role="button"
                      tabIndex={0}
                      aria-haspopup="dialog"
                      aria-label={`See medical visa documents for ${c.name}`}
                      onClick={() => setCountry(i)}
                      onKeyDown={(e) => openOnKey(e, i)}
                    >
                      <span className="vs-country-badge">{c.name.charAt(0)}</span>
                      <h3>{c.name}</h3>
                      {c.hospitals && <p>{c.hospitals}</p>}
                      <span className="vs-country-more">
                        <Icon name="doc" size={15} />{" "}
                        {c.docs.length > 0
                          ? `${c.docs.length} ${c.docs.length === 1 ? "document" : "documents"} · View list`
                          : "View details"}{" "}
                        <ArrowIcon />
                      </span>
                    </Reveal>
                  ))}
                </div>
              </>
            )}

            {s.note_text && (
              <Reveal className="vs-note">
                <span className="vs-note-icon">
                  <Icon name="info" size={22} />
                </span>
                <p>
                  <strong>Please note:</strong> {s.note_text}
                </p>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* ================= FAQ ================= */}
      {faqs.length > 0 && (
        <section className="vs-section">
          <div className="vs-container vs-container--narrow">
            <Head label={s.faq_label} title={s.faq_title} />

            <div className="vs-faq">
              {faqs.map((f, i) => (
                <Faq
                  key={f.id}
                  item={f}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="vs-cta-wrap">
        <div className="vs-container">
          <Reveal className="vs-cta">
            <div>
              {s.cta_title && <h2>{s.cta_title}</h2>}
              {s.cta_text && <p>{s.cta_text}</p>}
            </div>
            <div className="vs-cta-actions">
              <Link to="/contact" className="vs-btn vs-btn--white">
                Contact Us <ArrowIcon />
              </Link>
              <button type="button" className="vs-btn vs-btn--outline-white" onClick={() => setBooking(true)}>
                Book Appointment
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {country !== null && countries[country] && (
        <CountryModal
          countries={countries}
          index={country}
          onChange={setCountry}
          onClose={() => setCountry(null)}
        />
      )}

      {booking && <AppointmentModal countries={countries} onClose={() => setBooking(false)} />}
    </main>
  );
};

export default MedicalVisaAssistance;
