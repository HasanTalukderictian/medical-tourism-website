import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/DoctorAppointment.css";
import { API_URL } from "../../components/api";

/* =====================================================
   WEBSITE > DOCTOR APPOINTMENT
   Lekha ar list ashe Laravel API theke: GET /api/doctor-appointment
   (Admin > Medical Services > Doctor Appointment theke edit hoy)
   Booking jay: POST /api/doctor-appointment/requests  -> server Reference ID (DA-XXXXXX) dey
   API na pele nicher FALLBACK (sample) dekhay.
   ===================================================== */

/* ---------------------------- FALLBACK DATA ---------------------------- */
const FALLBACK = {
  hero_badge: "Doctor Appointment",
  hero_title: "Book your appointment",
  hero_highlight: "in 3 easy steps",
  hero_text:
    "Choose a specialty, pick a date that suits you, and our team will confirm your doctor and time and guide you before the visit.",
  inperson_title: "In-person Visit",
  inperson_text: "Meet the doctor at a partner hospital",
  online_enabled: true,
  online_title: "Online Video Call",
  online_text: "Consult from home, no travel needed",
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
    "General Medicine",
    "Not sure",
  ],
  countries: ["India", "Thailand", "Malaysia", "China", "Any, suggest for me"],
  booking_days: 14,
  date_note: "Our team will call you to confirm the exact time after we check doctor availability.",
  help_title: "Need help booking?",
  help_text: "Our team is happy to book it for you over the phone.",
  help_btn_label: "Contact Us",
  help_btn_link: "/contact",
  how_label: "How It Works",
  how_title: "From booking to your visit",
  how_steps: [
    { title: "Fill the booking form", text: "Choose your specialty, preferred date, and share a few details." },
    { title: "We confirm with you", text: "Our team calls you to confirm the doctor, time, and any documents." },
    { title: "Meet your doctor", text: "Attend your appointment with our coordinator supporting you." },
  ],
  bring_label: "Be Prepared",
  bring_title: "What to bring to your appointment",
  bring_text:
    "Having your records ready helps the doctor understand your condition quickly and give you better advice.",
  bring_points: [
    "Previous medical reports and test results",
    "Imaging such as X-ray, CT, or MRI",
    "Current medicines or prescriptions",
    "Passport or ID (for hospital visits abroad)",
  ],
};

const stepLabels = ["Appointment", "Date", "Your Details"];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);
const pad2 = (n) => String(n).padStart(2, "0");

// Kal theke porer "days" din (admin theke bodlano jay)
const buildDates = (days) => {
  const out = [];
  const today = new Date();
  const total = Math.min(60, Math.max(1, Number(days) || 14));
  for (let i = 1; i <= total; i += 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    out.push({ key, day: DAYS[d.getDay()], date: d.getDate(), month: MONTHS[d.getMonth()], full: d });
  }
  return out;
};

const formatFull = (d) =>
  d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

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

/* API theke lekha ane; na pele FALLBACK */
const useAppointmentData = () => {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/doctor-appointment`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data && json.data.settings;
        if (!d) return;
        const s = { ...FALLBACK, ...d };
        s.online_enabled = d.online_enabled !== false;
        s.specialties = list(d.specialties).length ? d.specialties : FALLBACK.specialties;
        s.countries = list(d.countries).length ? d.countries : FALLBACK.countries;
        s.how_steps = list(d.how_steps);
        s.bring_points = list(d.bring_points);
        s.booking_days = Number(d.booking_days) || FALLBACK.booking_days;
        setData(s);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Doctor Appointment page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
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

const Icon = ({ name, size = 24 }) => {
  const p = { ...base, width: size, height: size };
  switch (name) {
    case "hospital":
      return (
        <svg {...p}>
          <rect x="4" y="4" width="16" height="17" rx="2" />
          <path d="M12 8v6M9 11h6M10 21v-4h4v4" />
        </svg>
      );
    case "video":
      return (
        <svg {...p}>
          <rect x="3" y="6" width="13" height="12" rx="2" />
          <path d="M16 10l5-3v10l-5-3" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      );
    case "doctor":
      return (
        <svg {...p}>
          <circle cx="12" cy="7" r="3.5" />
          <path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
          <path d="M12 14.5v3M10.5 16h3" />
        </svg>
      );
    case "pin":
      return (
        <svg {...p}>
          <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "user":
      return (
        <svg {...p}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.5-4 5-5 8-5s6.5 1 8 5" />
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

const ArrowIcon = ({ dir = "right" }) => (
  <svg {...base} width="15" height="15" strokeWidth="2">
    {dir === "right" ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="M19 12H5M11 6l-6 6 6 6" />}
  </svg>
);

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", delay = 0 }) => {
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
      className={`da-reveal ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
    >
      {children}
    </div>
  );
};

/* ---------------------------- PAGE ---------------------------- */
// da_trap = lukano ghor (spam bot dhorar jonno) - manush eta dekhe na
const initial = {
  type: "in-person",
  specialty: "",
  country: "",
  dateKey: "",
  name: "",
  age: "",
  phone: "",
  email: "",
  notes: "",
  da_trap: "",
};

// Server er error kon step e ache
const STEP_OF = { type: 0, specialty: 0, country: 0, preferred_date: 1, dateKey: 1, name: 2, age: 2, phone: 2, email: 2, notes: 2 };

const DoctorAppointment = () => {
  const s = useAppointmentData();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initial);
  const [errors, setErrors] = useState({});
  const [sendError, setSendError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [refId, setRefId] = useState("");
  const [sentName, setSentName] = useState("");
  const formRef = useRef(null);

  const appointmentTypes = useMemo(() => {
    const out = [{ id: "in-person", title: s.inperson_title || "In-person Visit", text: s.inperson_text, icon: "hospital" }];
    if (s.online_enabled) out.push({ id: "online", title: s.online_title || "Online Video Call", text: s.online_text, icon: "video" });
    return out;
  }, [s]);

  const dates = useMemo(() => buildDates(s.booking_days), [s.booking_days]);
  const selectedDate = dates.find((d) => d.key === data.dateKey);
  const selectedType = appointmentTypes.find((t) => t.id === data.type);

  // Admin online bondho korle in-person e ferot jay; list bodlale purono pochondo muche jay
  useEffect(() => {
    setData((d) => {
      const next = { ...d };
      if (!s.online_enabled && d.type === "online") next.type = "in-person";
      if (d.specialty && s.specialties.indexOf(d.specialty) === -1) next.specialty = "";
      if (d.country && s.countries.indexOf(d.country) === -1) next.country = "";
      if (d.dateKey && !dates.some((x) => x.key === d.dateKey)) next.dateKey = "";
      return next;
    });
  }, [s, dates]);

  const set = (name, value) => {
    setData((d) => ({ ...d, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
    setSendError("");
  };

  const handleInput = (e) => set(e.target.name, e.target.value);

  const validate = (st) => {
    const er = {};
    if (st === 0) {
      if (!data.specialty) er.specialty = "Please select a specialty";
      if (data.type === "in-person" && !data.country) er.country = "Please select a preferred country";
    }
    if (st === 1) {
      if (!data.dateKey) er.dateKey = "Please pick a date";
    }
    if (st === 2) {
      if (!data.name.trim()) er.name = "Please enter your name";
      if (data.age !== "" && (Number(data.age) < 0 || Number(data.age) > 120)) er.age = "Enter a valid age";
      if (!/^[+\d][\d\s-]{6,}$/.test(data.phone.trim())) er.phone = "Enter a valid phone number";
      if (data.email.trim() && !/^\S+@\S+\.\S+$/.test(data.email.trim())) er.email = "Enter a valid email";
    }
    return er;
  };

  const scrollToForm = () => {
    // Step bodlale form er upore niye jabe (mobile e dorkar)
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goNext = () => {
    const er = validate(step);
    setErrors(er);
    if (Object.keys(er).length) return;
    setStep((x) => x + 1);
    scrollToForm();
  };

  const goBack = () => {
    setErrors({});
    setSendError("");
    setStep((x) => Math.max(0, x - 1));
    scrollToForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const er = validate(2);
    setErrors(er);
    setSendError("");
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/doctor-appointment/requests`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          type: data.type,
          specialty: data.specialty,
          country: data.type === "in-person" ? data.country : "",
          preferred_date: data.dateKey,
          name: data.name.trim(),
          age: data.age === "" ? null : Number(data.age),
          phone: data.phone.trim(),
          email: data.email.trim(),
          notes: data.notes.trim(),
          da_trap: data.da_trap,
        }),
      });
      let json = {};
      try {
        json = await res.json();
      } catch (x) {
        json = {};
      }

      if (res.ok) {
        const ref = json && json.data && json.data.ref_code ? json.data.ref_code : "";
        setRefId(ref);
        setSentName(data.name.trim());
        setStatus("success");
        scrollToForm();
        return;
      }

      if (res.status === 422 && json.errors) {
        const out = {};
        let first = 2;
        Object.keys(json.errors).forEach((k) => {
          const key = k === "preferred_date" ? "dateKey" : k;
          if (!out[key]) out[key] = json.errors[k][0];
          if (STEP_OF[k] !== undefined && STEP_OF[k] < first) first = STEP_OF[k];
        });
        setErrors(out);
        // Bhul je step e, shekhane niye jai
        if (first !== step) {
          setStep(first);
          scrollToForm();
        }
        if (!Object.keys(out).some((k) => STEP_OF[k] !== undefined)) setSendError(json.message || "Please check the form and try again.");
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
    setData(initial);
    setErrors({});
    setSendError("");
    setStep(0);
    setRefId("");
    setStatus("idle");
  };

  const progress = status === "success" ? 100 : ((step + 1) / stepLabels.length) * 100;

  /* ---- Summary rows (live update) ---- */
  const summary = [
    { icon: selectedType ? selectedType.icon : "hospital", label: "Type", value: selectedType ? selectedType.title : "" },
    { icon: "doctor", label: "Specialty", value: data.specialty },
    data.type === "in-person" && { icon: "pin", label: "Country", value: data.country },
    { icon: "calendar", label: "Date", value: selectedDate ? formatFull(selectedDate.full) : "" },
    { icon: "user", label: "Patient", value: data.name },
  ].filter(Boolean);

  const showHelpBtn = has(s.help_btn_label) && has(s.help_btn_link);
  const showHelp = has(s.help_title) || has(s.help_text) || showHelpBtn;
  const showHow = s.how_steps.length > 0;
  const showBring = has(s.bring_title) || has(s.bring_text) || s.bring_points.length > 0;

  return (
    <main className="da-page">
      {/* ================= HERO ================= */}
      <section className="da-hero">
        <div className="da-blob da-blob--one" aria-hidden="true" />
        <div className="da-blob da-blob--two" aria-hidden="true" />

        <div className="da-container da-hero-inner">
          {has(s.hero_badge) && (
            <span className="da-badge da-in" style={{ "--d": "0s" }}>{s.hero_badge}</span>
          )}
          <h1 className="da-hero-title da-in" style={{ "--d": "0.1s" }}>
            {s.hero_title} {has(s.hero_highlight) && <em>{s.hero_highlight}</em>}
          </h1>
          {has(s.hero_text) && (
            <p className="da-hero-desc da-in" style={{ "--d": "0.2s" }}>
              {s.hero_text}
            </p>
          )}
        </div>
      </section>

      {/* ================= BOOKING ================= */}
      <section className="da-booking">
        <div className="da-container da-layout">
          {/* ---- Wizard ---- */}
          <div className="da-card da-in" style={{ "--d": "0.25s" }} ref={formRef}>
            {/* Progress */}
            <div className="da-progress" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>

            {status === "success" ? (
              <div className="da-success" role="status">
                <span className="da-success-icon"><Icon name="check" size={34} /></span>
                <h2>Appointment request sent!</h2>
                <p>
                  Thank you, {sentName.split(" ")[0] || "dear patient"}. Our team will contact you{" "}
                  <strong>within 24 hours</strong> to confirm your doctor and appointment time.
                </p>
                <p className="da-success-note">
                  Please keep your phone nearby. Save your Reference ID for any follow-up.
                </p>
                {refId && (
                  <div className="da-ref">
                    Reference ID <strong>{refId}</strong>
                  </div>
                )}
                <div className="da-success-actions">
                  <button type="button" className="da-btn" onClick={reset}>
                    Book another appointment
                  </button>
                  <Link to="/" className="da-btn da-btn--ghost">Back to Home</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {/* Step indicator */}
                <ol className="da-steps" aria-label="Booking progress">
                  {stepLabels.map((label, i) => (
                    <li
                      key={label}
                      className={`${i === step ? "is-current" : ""} ${i < step ? "is-done" : ""}`}
                      aria-current={i === step ? "step" : undefined}
                    >
                      <span className="da-step-dot">{i < step ? <Icon name="check" size={14} /> : i + 1}</span>
                      <span className="da-step-label">{label}</span>
                    </li>
                  ))}
                </ol>

                {/* ===== STEP 1 ===== */}
                {step === 0 && (
                  <div className="da-panel" key="s0">
                    <h2>What kind of appointment do you need?</h2>

                    <div className="da-types" role="radiogroup" aria-label="Appointment type">
                      {appointmentTypes.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={data.type === t.id}
                          className={`da-type ${data.type === t.id ? "is-active" : ""}`}
                          onClick={() => set("type", t.id)}
                        >
                          <span className="da-type-icon"><Icon name={t.icon} /></span>
                          <span>
                            <strong>{t.title}</strong>
                            {has(t.text) && <small>{t.text}</small>}
                          </span>
                        </button>
                      ))}
                    </div>
                    {errors.type && <span className="da-error">{errors.type}</span>}

                    <p className="da-group-title">Select a specialty</p>
                    <div className="da-chips" role="radiogroup" aria-label="Specialty">
                      {s.specialties.map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          role="radio"
                          aria-checked={data.specialty === sp}
                          className={`da-chip ${data.specialty === sp ? "is-active" : ""}`}
                          onClick={() => set("specialty", sp)}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                    {errors.specialty && <span className="da-error">{errors.specialty}</span>}

                    {data.type === "in-person" && (
                      <div className={`da-field ${errors.country ? "has-error" : ""}`}>
                        <label htmlFor="da-country">Preferred country</label>
                        <select id="da-country" name="country" value={data.country} onChange={handleInput}>
                          <option value="">Select a country</option>
                          {s.countries.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        {errors.country && <span className="da-error">{errors.country}</span>}
                      </div>
                    )}
                  </div>
                )}

                {/* ===== STEP 2 ===== */}
                {step === 1 && (
                  <div className="da-panel" key="s1">
                    <h2>Pick a date</h2>

                    <p className="da-group-title">Available dates</p>
                    <div className="da-dates" role="radiogroup" aria-label="Date">
                      {dates.map((d) => (
                        <button
                          key={d.key}
                          type="button"
                          role="radio"
                          aria-checked={data.dateKey === d.key}
                          className={`da-date ${data.dateKey === d.key ? "is-active" : ""}`}
                          onClick={() => set("dateKey", d.key)}
                        >
                          <small>{d.day}</small>
                          <strong>{d.date}</strong>
                          <span>{d.month}</span>
                        </button>
                      ))}
                    </div>
                    {errors.dateKey && <span className="da-error">{errors.dateKey}</span>}

                    {has(s.date_note) && <p className="da-note">{s.date_note}</p>}
                  </div>
                )}

                {/* ===== STEP 3 ===== */}
                {step === 2 && (
                  <div className="da-panel" key="s2">
                    <h2>Tell us about the patient</h2>

                    <div className="da-row">
                      <div className={`da-field ${errors.name ? "has-error" : ""}`}>
                        <label htmlFor="da-name">Full Name *</label>
                        <input id="da-name" name="name" type="text" maxLength={80} placeholder="Patient's full name" value={data.name} onChange={handleInput} />
                        {errors.name && <span className="da-error">{errors.name}</span>}
                      </div>
                      <div className={`da-field ${errors.age ? "has-error" : ""}`}>
                        <label htmlFor="da-age">Age</label>
                        <input id="da-age" name="age" type="number" min="0" max="120" placeholder="Age" value={data.age} onChange={handleInput} />
                        {errors.age && <span className="da-error">{errors.age}</span>}
                      </div>
                    </div>

                    <div className="da-row">
                      <div className={`da-field ${errors.phone ? "has-error" : ""}`}>
                        <label htmlFor="da-phone">Phone *</label>
                        <input id="da-phone" name="phone" type="tel" maxLength={30} placeholder="+880 1XXX-XXXXXX" value={data.phone} onChange={handleInput} />
                        {errors.phone && <span className="da-error">{errors.phone}</span>}
                      </div>
                      <div className={`da-field ${errors.email ? "has-error" : ""}`}>
                        <label htmlFor="da-email">Email</label>
                        <input id="da-email" name="email" type="email" maxLength={120} placeholder="you@example.com" value={data.email} onChange={handleInput} />
                        {errors.email && <span className="da-error">{errors.email}</span>}
                      </div>
                    </div>

                    <div className={`da-field ${errors.notes ? "has-error" : ""}`}>
                      <label htmlFor="da-notes">Health concern (optional)</label>
                      <textarea id="da-notes" name="notes" rows="4" maxLength={1000} placeholder="Briefly describe the problem or what you want to discuss" value={data.notes} onChange={handleInput} />
                      {errors.notes && <span className="da-error">{errors.notes}</span>}
                    </div>

                    {/* Lukano ghor: manush dekhe na, bot puron kore. Server oi request rakhe na. */}
                    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
                      <label htmlFor="da-trap">Leave this field empty</label>
                      <input id="da-trap" name="da_trap" type="text" tabIndex={-1} autoComplete="new-password" value={data.da_trap} onChange={handleInput} />
                    </div>
                  </div>
                )}

                {sendError && (
                  <p className="da-error da-send-error" role="alert">
                    {sendError}
                  </p>
                )}

                {/* Buttons */}
                <div className="da-actions">
                  {step > 0 ? (
                    <button type="button" className="da-btn da-btn--ghost" onClick={goBack} disabled={status === "sending"}>
                      <ArrowIcon dir="left" /> Back
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < stepLabels.length - 1 ? (
                    <button type="button" className="da-btn" onClick={goNext}>
                      Continue <ArrowIcon />
                    </button>
                  ) : (
                    <button type="submit" className="da-btn" disabled={status === "sending"}>
                      {status === "sending" ? (
                        <>
                          <span className="da-spinner" aria-hidden="true" /> Sending...
                        </>
                      ) : (
                        <>
                          Confirm Request <Icon name="check" size={16} />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* ---- Summary ---- */}
          <aside className="da-side da-in" style={{ "--d": "0.4s" }}>
            <div className="da-summary">
              <h3>Your appointment</h3>
              <ul>
                {summary.map((row) => (
                  <li key={row.label} className={row.value ? "is-filled" : ""}>
                    <span className="da-sum-icon"><Icon name={row.icon} size={18} /></span>
                    <div>
                      <small>{row.label}</small>
                      <strong>{row.value || "Not selected yet"}</strong>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {showHelp && (
              <div className="da-help">
                {has(s.help_title) && <h3>{s.help_title}</h3>}
                {has(s.help_text) && <p>{s.help_text}</p>}
                {showHelpBtn && (
                  <SmartLink to={s.help_btn_link} className="da-btn da-btn--white da-btn--block">
                    {s.help_btn_label}
                  </SmartLink>
                )}
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      {showHow && (
        <section className="da-section">
          <div className="da-container">
            {(has(s.how_label) || has(s.how_title)) && (
              <Reveal className="da-head">
                {has(s.how_label) && <span className="da-label">{s.how_label}</span>}
                {has(s.how_title) && <h2 className="da-title">{s.how_title}</h2>}
              </Reveal>
            )}

            <div className="da-how">
              {s.how_steps.map((h, i) => (
                <Reveal key={`${h.title}-${i}`} delay={i * 0.1} className="da-how-item">
                  <span className="da-how-no">{i + 1}</span>
                  <h3>{h.title}</h3>
                  {has(h.text) && <p>{h.text}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= BRING ================= */}
      {showBring && (
        <section className="da-section da-section--soft">
          <div className="da-container da-bring">
            <Reveal className="da-bring-text">
              {has(s.bring_label) && <span className="da-label">{s.bring_label}</span>}
              {has(s.bring_title) && <h2 className="da-title">{s.bring_title}</h2>}
              {has(s.bring_text) && <p>{s.bring_text}</p>}
            </Reveal>

            {s.bring_points.length > 0 && (
              <Reveal delay={0.1} className="da-bring-list">
                <ul>
                  {s.bring_points.map((b, i) => (
                    <li key={`${b}-${i}`}>
                      <span className="da-tick"><Icon name="check" size={13} /></span>
                      {b}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </section>
      )}
    </main>
  );
};

export default DoctorAppointment;