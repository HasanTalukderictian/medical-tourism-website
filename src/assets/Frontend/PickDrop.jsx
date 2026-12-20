import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/PickDrop.css";
import { API_URL } from "../../components/api";

/* ---------------------------- CONTACT ----------------------------
   Admin panel e number dile oita dekhabe. Admin e faka thakle ei number.
   Asol number boshao.
------------------------------------------------------------------- */
const CONTACT_FALLBACK = {
  phone: "+880 1XXX-XXXXXX",
  whatsapp: "+880 1XXX-XXXXXX",
};

/* ---------------------------- IMAGES ----------------------------
   Unsplash er free demo photo. Admin e chhobi upload korle oita dekhabe.
   Image load na hole sundor placeholder dekhabe.
------------------------------------------------------------------- */
const u = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const IMG = {
  hero: u("photo-1436491865332-7a61a109cc05", 1400),
  car: u("photo-1449965408869-eaa3f722e40d"),
  care: u("photo-1584515933487-779824d29309"),
};

/* ---------------------------- DEFAULT LEKHA ----------------------------
   Admin panel (Non Medical > Pick & Drop > Page content) theke shob bodlano jay.
   API na challe / kichu save na thakle ei lekha dekhabe.
------------------------------------------------------------------- */
const tripTypes = [
  { id: "pickup", label: "Airport Pickup", icon: "landing" },
  { id: "drop", label: "Airport Drop", icon: "takeoff" },
  { id: "round", label: "Round Trip", icon: "swap" },
];

const DEFAULT = {
  hero: {
    badge: "Patient Airport Transfer",
    title: "Land stress-free.",
    highlight: "We'll be waiting",
    title_end: "at the airport.",
    text: "Safe and comfortable airport pick & drop for patients and families travelling abroad for treatment. A friendly driver, a clean car, and a direct ride to your hospital or hotel.",
    points: ["Live flight tracking", "Name board welcome", "Wheelchair friendly"],
  },
  contact: {
    phone: CONTACT_FALLBACK.phone,
    whatsapp: CONTACT_FALLBACK.whatsapp,
    helpline_label: "24/7 helpline",
    whatsapp_label: "Book on WhatsApp",
  },
  form: {
    title: "Book your ride",
    badge: "Free waiting on delays",
    note: "No payment now. We confirm the price before your trip.",
  },
  stats: [
    { value: "5,000+", label: "Airport transfers", icon: "car" },
    { value: "6", label: "Cities covered", icon: "pin" },
    { value: "24/7", label: "Support team", icon: "clock" },
    { value: "4.9", label: "Average rating", icon: "star" },
  ],
  steps: {
    label: "How it works",
    title: "From the plane to your hospital in 4 easy steps",
    text: "We plan every detail so you can focus on your treatment, not on finding a taxi.",
    items: [
      { icon: "doc", title: "Share flight details", text: "Send your flight number, arrival time and where you are going." },
      { icon: "radar", title: "We track your flight", text: "Our team watches your flight live, so delays never leave you waiting." },
      { icon: "sign", title: "Meet & greet", text: "Your driver waits at arrivals holding a board with your name." },
      { icon: "hospital", title: "Safe drop-off", text: "We take you straight to your hospital, hotel or guest house." },
    ],
  },
  services: {
    label: "What we offer",
    title: "Transfers made for patients",
    text: "Every ride is planned around the patient's comfort, health and hospital schedule.",
    items: [
      { icon: "landing", title: "Airport Pickup", text: "Comfortable ride from the airport to your hospital or hotel on arrival." },
      { icon: "takeoff", title: "Airport Drop", text: "On-time drop to the airport after discharge, with luggage help." },
      { icon: "hospital", title: "Hospital Visits", text: "Daily rides between your stay and the hospital for check-ups and tests." },
      { icon: "wheelchair", title: "Wheelchair Support", text: "Wheelchair at the gate and accessible vehicles for limited mobility." },
      { icon: "sign", title: "Name Board Welcome", text: "A friendly face waiting at arrivals, so you never feel lost." },
      { icon: "bag", title: "Luggage Help", text: "Drivers help load and carry your bags and medical documents." },
    ],
  },
  cta: {
    title: "Flying for treatment soon?",
    text: "Share your flight details and we will take care of the ride. Need a car for the whole stay?",
    button: "Book Pick & Drop",
    link_text: "See local transport",
  },
  cities: [
    { city: "Chennai", country: "India", airport: "MAA" },
    { city: "Delhi NCR", country: "India", airport: "DEL" },
    { city: "Kolkata", country: "India", airport: "CCU" },
    { city: "Mumbai", country: "India", airport: "BOM" },
    { city: "Bangkok", country: "Thailand", airport: "BKK" },
    { city: "Kuala Lumpur", country: "Malaysia", airport: "KUL" },
  ],
  vehicles: [{ name: "Sedan" }, { name: "SUV / Family Car" }, { name: "Wheelchair Van" }, { name: "Micro-Bus" }],
};

/* API er lekha + default (je jinish API te nai sheta default theke) */
const mergeContent = (api) => {
  const out = {};
  const src = api && typeof api === "object" ? api : {};
  Object.keys(DEFAULT).forEach((key) => {
    const def = DEFAULT[key];
    const val = src[key];
    if (Array.isArray(def)) {
      out[key] = Array.isArray(val) ? val : def;
    } else {
      const obj = val && typeof val === "object" && !Array.isArray(val) ? val : {};
      const merged = { ...def };
      Object.keys(obj).forEach((k) => {
        if (obj[k] !== null && obj[k] !== undefined) merged[k] = obj[k];
      });
      out[key] = merged;
    }
  });
  // Phone / WhatsApp admin e faka rakhle upore er number
  if (!out.contact.phone) out.contact.phone = CONTACT_FALLBACK.phone;
  if (!out.contact.whatsapp) out.contact.whatsapp = CONTACT_FALLBACK.whatsapp;
  return out;
};

/* "+880 17..." / "017..." -> "88017..." (wa.me ar tel: er jonno) */
const digits = (v) => {
  const d = String(v || "").replace(/\D/g, "");
  return d.startsWith("0") ? `88${d}` : d;
};
const cityValue = (c) => `${c.city} (${String(c.airport || "").toUpperCase()})`;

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
  landing: <><path d="M3 20h18" /><path d="M4.5 9.5l1.8-.6 2.6 2.4 3.8-1.2-3.3-5.8 2.1-.7 6 5 3.1-1a1.6 1.6 0 0 1 1 3L6.6 15.3 3 11z" /></>,
  takeoff: <><path d="M3 20h18" /><path d="M3.5 13.5l1.7-.8 2.5 1.4 3.6-1.8-4-4.8 2-.9 6.2 3.6 3-1.4a1.6 1.6 0 0 1 1.4 2.9L7 17.4z" /></>,
  swap: <><path d="M7 4L3 8l4 4" /><path d="M3 8h14" /><path d="M17 20l4-4-4-4" /><path d="M21 16H7" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><path d="M12 12l6-6" /><circle cx="12" cy="12" r="1" /></>,
  sign: <><rect x="3" y="5" width="18" height="10" rx="2" /><path d="M8 15v5M16 15v5M7 9h10M7 12h6" /></>,
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  wheelchair: <><circle cx="10" cy="4.5" r="1.8" /><path d="M10 7v6h6l2 5" /><path d="M10 10h5" /><path d="M7 11.5a5 5 0 1 0 7.5 5.5" /></>,
  bag: <><rect x="4" y="7" width="16" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M9 11v5M15 11v5" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  suv: <><path d="M3 16v-5l2-5h12l4 5v5" /><path d="M3 11h18M10 6v5" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

const WhatsAppIcon = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
  </svg>
);

/* ------------------- Scroll e ashle animation ------------------- */
const Reveal = ({ children, className = "", delay = 0, as: Tag = "div" }) => {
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
    <Tag ref={ref} className={`pkd-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </Tag>
  );
};

/* Image na thakle / load na hole placeholder */
const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={`pkd-pic ${failed ? "pkd-pic--empty" : ""} ${className}`}>
      {failed ? <Icon name="car" size={54} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

const SectionHead = ({ eyebrow, title, text, center = true }) => (
  <Reveal className={`pkd-head ${center ? "pkd-head--center" : ""}`}>
    {eyebrow && <span className="pkd-eyebrow">{eyebrow}</span>}
    <h2>{title}</h2>
    {text && <p>{text}</p>}
  </Reveal>
);

/* ---------------------------- BOOKING FORM ---------------------------- */
const emptyForm = {
  name: "",
  phone: "",
  city: "",
  date: "",
  passengers: "1",
  vehicle: "",
  wheelchair: false,
};

/* Ajker tarikh "YYYY-MM-DD" (date er min) */
const todayStr = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const BookingForm = ({ content }) => {
  const { cities, vehicles, form: formText } = content;
  const [trip, setTrip] = useState("pickup");
  const firstVehicle = vehicles.length ? vehicles[0].name : "";
  const [form, setForm] = useState({ ...emptyForm, vehicle: firstVehicle });
  const [trap, setTrap] = useState(""); // bot er jonno lukano field
  const [sent, setSent] = useState(null); // { ref, name, trip }
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({
      ...f,
      [key]: value,
      // Wheelchair dorkar hole automatic wheelchair van (list e thakle)
      ...(key === "wheelchair" && value && vehicles.some((v) => v.name === "Wheelchair Van") ? { vehicle: "Wheelchair Van" } : {}),
    }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setErrors({});
    setFormError("");

    try {
      const res = await fetch(`${API_URL}/pick-drop/bookings`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ trip, ...form, passengers: Number(form.passengers), pd_trap: trap }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.ok) {
        const data = (json && json.data) || {};
        setSent({ ref: data.ref_code || "", name: form.name, trip });
        setForm({ ...emptyForm, vehicle: firstVehicle });
      } else if (res.status === 422 && json && json.errors) {
        const out = {};
        Object.keys(json.errors).forEach((k) => {
          out[k] = json.errors[k][0];
        });
        setErrors(out);
        setFormError("Please check the highlighted fields.");
      } else if (res.status === 429) {
        setFormError("Too many requests. Please wait a minute and try again.");
      } else {
        setFormError("Could not send your request. Please try again or contact us on WhatsApp.");
      }
    } catch {
      setFormError("No internet connection or the server is not reachable. Please try again.");
    }
    setSending(false);
  };

  if (sent) {
    return (
      <div className="pkd-form pkd-form--done" role="status">
        <span className="pkd-done-icon">
          <Icon name="check" size={34} />
        </span>
        <h3>Request received!</h3>
        <p>
          Thank you{sent.name ? `, ${sent.name.split(" ")[0]}` : ""}. Our team will confirm your{" "}
          {tripTypes.find((t) => t.id === sent.trip).label.toLowerCase()} on WhatsApp{" "}
          <strong>within 24 hours</strong>.
        </p>
        {sent.ref && (
          <p className="pkd-done-ref">
            Your booking ID: <strong>{sent.ref}</strong>
          </p>
        )}
        <button type="button" className="pkd-btn pkd-btn--ghost" onClick={() => setSent(null)}>
          Book another ride
        </button>
      </div>
    );
  }

  const err = (key) => errors[key] && <small className="pkd-error">{errors[key]}</small>;
  const cls = (key, extra = "") => `pkd-field ${extra} ${errors[key] ? "has-error" : ""}`;

  return (
    <form className="pkd-form" onSubmit={handleSubmit}>
      <div className="pkd-form-top">
        <h3>{formText.title}</h3>
        {formText.badge && <span>{formText.badge}</span>}
      </div>

      <div className="pkd-trips" role="radiogroup" aria-label="Trip type">
        {tripTypes.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={trip === t.id}
            className={`pkd-trip ${trip === t.id ? "is-active" : ""}`}
            onClick={() => setTrip(t.id)}
          >
            <Icon name={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Bot er jonno lukano field (manush dekhe na) */}
      <input
        type="text"
        name="pd_trap"
        value={trap}
        onChange={(e) => setTrap(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />

      <div className="pkd-fields">
        <label className={cls("name")}>
          <span>Patient name</span>
          <input type="text" value={form.name} onChange={set("name")} placeholder="Full name" maxLength={80} required />
          {err("name")}
        </label>
        <label className={cls("phone")}>
          <span>Phone / WhatsApp</span>
          <input type="tel" value={form.phone} onChange={set("phone")} placeholder="+880 1XXX-XXXXXX" maxLength={30} required />
          {err("phone")}
        </label>
        <label className={cls("city")}>
          <span>City / Airport</span>
          <select value={form.city} onChange={set("city")} required>
            <option value="" disabled>
              Select city
            </option>
            {cities.map((c) => (
              <option key={c.airport} value={cityValue(c)}>
                {cityValue(c)}
                {c.country ? `, ${c.country}` : ""}
              </option>
            ))}
          </select>
          {err("city")}
        </label>
        <label className={cls("date")}>
          <span>{trip === "drop" ? "Flight date" : "Arrival date"}</span>
          <input type="date" value={form.date} onChange={set("date")} min={todayStr()} required />
          {err("date")}
        </label>
        <label className={cls("passengers")}>
          <span>Passengers</span>
          <select value={form.passengers} onChange={set("passengers")}>
            {["1", "2", "3", "4", "5", "6"].map((n) => (
              <option key={n} value={n}>
                {n} {n === "1" ? "person" : "people"}
              </option>
            ))}
          </select>
          {err("passengers")}
        </label>
        <label className={cls("vehicle")}>
          <span>Vehicle</span>
          <select value={form.vehicle} onChange={set("vehicle")}>
            {vehicles.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name}
              </option>
            ))}
          </select>
          {err("vehicle")}
        </label>
      </div>

      <label className="pkd-check">
        <input type="checkbox" checked={form.wheelchair} onChange={set("wheelchair")} />
        <span className="pkd-check-box" aria-hidden="true">
          <Icon name="check" size={14} />
        </span>
        Patient needs wheelchair support
      </label>

      {formError && (
        <p className="pkd-form-error" role="alert">
          {formError}
        </p>
      )}

      <button type="submit" className="pkd-btn pkd-btn--full" disabled={sending}>
        {sending ? "Sending..." : <>Request Pick &amp; Drop <Icon name="arrow" size={18} /></>}
      </button>
      {formText.note && <p className="pkd-form-note">{formText.note}</p>}
    </form>
  );
};

/* ---------------------------- PAGE ---------------------------- */
const PickDrop = () => {
  const [apiContent, setApiContent] = useState(null);
  const [heroImage, setHeroImage] = useState("");

  // Admin er lekha API theke. Na ashle default lekha thakbe.
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${API_URL}/pick-drop`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const data = (json && json.data) || {};
        setApiContent(data.content || null);
        setHeroImage(data.hero_image_url || "");
      })
      .catch(() => {
        /* default lekha i thakbe */
      });
    return () => ctrl.abort();
  }, []);

  const c = mergeContent(apiContent);
  const { hero, contact, steps, services, cta } = c;
  const phoneDigits = digits(contact.phone);
  const waDigits = digits(contact.whatsapp);

  return (
    <main className="pkd-page">
      {/* ================= HERO ================= */}
      <section className="pkd-hero">
        <div className="pkd-hero-bg" aria-hidden="true">
          <Pic key={heroImage || IMG.hero} src={heroImage || IMG.hero} alt="" />
        </div>

        <div className="pkd-container pkd-hero-grid">
          <div className="pkd-hero-text">
            <nav className="pkd-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>Services</span>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Pick &amp; Drop</span>
            </nav>

            {hero.badge && (
              <span className="pkd-badge">
                <Icon name="landing" size={16} /> {hero.badge}
              </span>
            )}
            <h1>
              {hero.title} {hero.highlight && <em>{hero.highlight}</em>} {hero.title_end}
            </h1>
            {hero.text && <p>{hero.text}</p>}

            {hero.points.length > 0 && (
              <ul className="pkd-hero-points">
                {hero.points.map((p, i) => (
                  <li key={`${p}-${i}`}>
                    <Icon name={["radar", "sign", "wheelchair", "shield", "clock"][i % 5]} size={18} /> {p}
                  </li>
                ))}
              </ul>
            )}

            <div className="pkd-hero-actions">
              {waDigits && (
                <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer" className="pkd-btn pkd-btn--wa">
                  <WhatsAppIcon /> {contact.whatsapp_label || "Book on WhatsApp"}
                </a>
              )}
              {phoneDigits && (
                <a href={`tel:+${phoneDigits}`} className="pkd-hero-call">
                  <span>
                    <Icon name="phone" size={18} />
                  </span>
                  <div>
                    <small>{contact.helpline_label || "Helpline"}</small>
                    {contact.phone}
                  </div>
                </a>
              )}
            </div>
          </div>

          <div className="pkd-hero-form" id="book">
            {/* key: vehicle list bodlale form notun kore shuru */}
            <BookingForm key={c.vehicles.map((v) => v.name).join("|")} content={c} />
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      {c.stats.length > 0 && (
        <section className="pkd-stats-wrap">
          <div className="pkd-container">
            <div className="pkd-stats">
              {c.stats.map((s, i) => (
                <Reveal key={`${s.label}-${i}`} className="pkd-stat" delay={i * 0.08}>
                  <span className="pkd-stat-icon">
                    <Icon name={s.icon} size={22} />
                  </span>
                  <div>
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= HOW IT WORKS ================= */}
      {steps.items.length > 0 && (
        <section className="pkd-section">
          <div className="pkd-container">
            <SectionHead eyebrow={steps.label} title={steps.title} text={steps.text} />
            <ol className="pkd-steps">
              {steps.items.map((s, i) => (
                <Reveal as="li" key={`${s.title}-${i}`} className="pkd-step" delay={i * 0.1}>
                  <span className="pkd-step-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pkd-step-icon">
                    <Icon name={s.icon} size={26} />
                  </span>
                  <h3>{s.title}</h3>
                  {s.text && <p>{s.text}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= SERVICES ================= */}
      {services.items.length > 0 && (
        <section className="pkd-section pkd-section--soft">
          <div className="pkd-container">
            <SectionHead eyebrow={services.label} title={services.title} text={services.text} />
            <div className="pkd-services">
              {services.items.map((s, i) => (
                <Reveal key={`${s.title}-${i}`} className="pkd-service" delay={(i % 3) * 0.08}>
                  <span className="pkd-service-icon">
                    <Icon name={s.icon} size={26} />
                  </span>
                  <h3>{s.title}</h3>
                  {s.text && <p>{s.text}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="pkd-cta-wrap">
        <div className="pkd-container">
          <Reveal className="pkd-cta">
            <div>
              <h2>{cta.title}</h2>
              {cta.text && <p>{cta.text}</p>}
            </div>
            <div className="pkd-cta-actions">
              <a href="#book" className="pkd-btn pkd-btn--white">
                {cta.button} <Icon name="arrow" size={18} />
              </a>
              {cta.link_text && (
                <Link to="/services/transport" className="pkd-cta-link">
                  {cta.link_text} <Icon name="arrow" size={16} />
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default PickDrop;