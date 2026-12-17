import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/AirTicket.css";
import { API_URL } from "../../components/api";

import airticket from "../Image/Medicalvisa/airticket.jpg";

/* =====================================================
   DEFAULT DATA
   API na thakle / load hote deri hole ei likha dekhabe.
   Admin panel theke save korle API er likha dekhabe.
   ===================================================== */
const DEFAULT_SETTINGS = {
  hero_badge: "Air Ticket",
  hero_title: "Travel for treatment,",
  hero_highlight: "stress-free",
  hero_text:
    "We book comfortable and suitable flights for patients and their companions, with support for special assistance, so you can focus on your health.",
  float_title: "Fly with Support",
  float_text: "Assistance at every step",
  form_title: "Request your flight",
  routes_label: "Popular Routes",
  routes_title: "Flights to our partner hospital cities",
  routes_text: "Tap a destination to start your request. We will send you the best options.",
  steps_label: "How It Works",
  steps_title: "Book your flight in 4 steps",
  cta_title: "Ready to plan your journey?",
  cta_text: "Tell us where and when you want to travel, and we will take care of the rest.",
  hero_points: ["Best available fare options", "Support for patients & companions", "Wheelchair & special assistance"],
  /* From / To dropdown er city list, desh onujayi group kora */
  city_groups: [
    { country: "India", cities: ["Delhi", "Mumbai", "Chennai", "Kolkata"] },
    { country: "Thailand", cities: ["Bangkok"] },
    { country: "Malaysia", cities: ["Kuala Lumpur"] },
    { country: "Singapore", cities: ["Singapore"] },
    { country: "China", cities: ["Beijing", "Shanghai"] },
  ],
  default_from: "Dhaka",
  max_travelers: 6,
  hero_image: null,
};

const DEFAULT_ROUTES = [
  { id: "d1", city: "Delhi", country: "India" },
  { id: "d2", city: "Chennai", country: "India" },
  { id: "d3", city: "Kolkata", country: "India" },
  { id: "d4", city: "Bangkok", country: "Thailand" },
  { id: "d5", city: "Kuala Lumpur", country: "Malaysia" },
  { id: "d6", city: "Beijing", country: "China" },
];

const DEFAULT_STEPS = [
  { id: "s1", title: "Send Your Request", text: "Share your route, dates, and number of travelers." },
  { id: "s2", title: "Receive Options", text: "We send suitable flight options and clear pricing." },
  { id: "s3", title: "Confirm & Pay", text: "Choose your flight and complete the payment." },
  { id: "s4", title: "Get Your Ticket", text: "Receive your e-ticket and travel guidance." },
];

const TEXT_KEYS = [
  "hero_badge",
  "hero_title",
  "hero_highlight",
  "hero_text",
  "float_title",
  "float_text",
  "form_title",
  "routes_label",
  "routes_title",
  "routes_text",
  "steps_label",
  "steps_title",
  "cta_title",
  "cta_text",
];

/* =====================================================
   API theke asha data thik kore neya
   ===================================================== */
const str = (v) => (typeof v === "string" ? v.trim() : "");

const strList = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);

const groupList = (v) => {
  if (!Array.isArray(v)) return [];
  return v
    .map((g) => ({
      country: str(g && g.country),
      cities: strList(g && g.cities),
    }))
    .filter((g) => g.country && g.cities.length);
};

const toSettings = (raw) => {
  const s = raw && typeof raw === "object" ? raw : {};
  const out = { ...DEFAULT_SETTINGS };

  /* Text: API te key thakle (khali holeo) shetai, na thakle default */
  TEXT_KEYS.forEach((k) => {
    if (typeof s[k] === "string") out[k] = s[k].trim();
  });

  if (Array.isArray(s.hero_points)) out.hero_points = strList(s.hero_points);

  const groups = groupList(s.city_groups);
  if (groups.length) out.city_groups = groups;

  const n = parseInt(s.max_travelers, 10);
  if (n >= 1 && n <= 20) out.max_travelers = n;

  out.hero_image = str(s.hero_image) || null;

  const cities = allCities(out.city_groups);
  const from = str(s.default_from);
  if (from && cities.indexOf(from) !== -1) out.default_from = from;
  else if (s.default_from === null || s.default_from === "") out.default_from = "";
  else if (cities.indexOf(out.default_from) === -1) out.default_from = "";

  return out;
};

const toRoutes = (v) => {
  if (!Array.isArray(v)) return DEFAULT_ROUTES;
  return v
    .map((r, i) => ({ id: (r && r.id) || `r${i}`, city: str(r && r.city), country: str(r && r.country) }))
    .filter((r) => r.city);
};

const toSteps = (v) => {
  if (!Array.isArray(v)) return DEFAULT_STEPS;
  return v
    .map((s, i) => ({ id: (s && s.id) || `s${i}`, title: str(s && s.title), text: str(s && s.text) }))
    .filter((s) => s.title);
};

function allCities(groups) {
  const out = [];
  groups.forEach((g) => g.cities.forEach((c) => out.push(c)));
  return out;
}

/* =====================================================
   DATA HOOK — 60 second cache, onno page theke ghure ashle
   abar load hobe na
   ===================================================== */
const CACHE_MS = 60 * 1000;
let pageCache = null; // { at, data }

const fallbackData = () => ({ settings: DEFAULT_SETTINGS, routes: DEFAULT_ROUTES, steps: DEFAULT_STEPS });

const useAirTicketPage = () => {
  const fresh = pageCache && Date.now() - pageCache.at < CACHE_MS;
  const [data, setData] = useState(pageCache ? pageCache.data : fallbackData());
  const [loading, setLoading] = useState(!fresh);

  useEffect(() => {
    if (fresh) return undefined;
    const ctrl = new AbortController();

    fetch(`${API_URL}/air-ticket`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = (json && json.data) || {};
        const next = { settings: toSettings(d.settings), routes: toRoutes(d.routes), steps: toSteps(d.steps) };
        pageCache = { at: Date.now(), data: next };
        setData(next);
      })
      .catch((e) => {
        if (e.name !== "AbortError") console.warn("Air Ticket page: using default content.", e.message);
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });

    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ...data, loading };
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
          <path d="M21 4L3 11l7 2.5L12.5 21 21 4z" />
          <path d="M10 13.5L21 4" />
        </svg>
      );
    case "alert":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5h.01" />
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

const SwapIcon = () => (
  <svg {...base} width="18" height="18" strokeWidth="2">
    <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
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
const Reveal = ({ children, className = "", delay = 0 }) => {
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
    <div ref={ref} className={`at-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </div>
  );
};

/* Admin er picture age, na thakle / load na hole site er nijer picture */
const Pic = ({ src, fallback, alt, className = "" }) => {
  const list = [src, fallback].filter(Boolean);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [src]);

  const current = list[index];
  return (
    <div className={`at-pic ${current ? "" : "at-pic--empty"} ${className}`}>
      {current ? <img src={current} alt={alt} onError={() => setIndex((i) => i + 1)} /> : <ImageIcon />}
    </div>
  );
};

/* City dropdown (desh onujayi group). `other` = onno field er city, oita disable thakbe */
const CitySelect = ({ id, name, value, other, groups, placeholder, onChange }) => (
  <select id={id} name={name} value={value} onChange={onChange}>
    <option value="" disabled>
      {placeholder}
    </option>
    {groups.map((g) => (
      <optgroup key={g.country} label={g.country}>
        {g.cities.map((c) => (
          <option key={c} value={c} disabled={c === other}>
            {c}
          </option>
        ))}
      </optgroup>
    ))}
  </select>
);

/* ---------------------------- FORM HELPERS ---------------------------- */
const makeInitial = (from) => ({
  trip: "round",
  from: from || "",
  to: "",
  depart: "",
  ret: "",
  travelers: "1",
  assist: false,
  name: "",
  phone: "",
});

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/* Server er field name -> form er field name */
const SERVER_FIELDS = {
  trip: "trip",
  from_city: "from",
  to_city: "to",
  depart_date: "depart",
  return_date: "ret",
  travelers: "travelers",
  assist: "assist",
  name: "name",
  phone: "phone",
};

const serverErrors = (errs) => {
  const out = {};
  if (!errs || typeof errs !== "object") return out;
  Object.keys(errs).forEach((key) => {
    const field = SERVER_FIELDS[key];
    const msg = Array.isArray(errs[key]) ? errs[key][0] : errs[key];
    if (field && msg && !out[field]) out[field] = String(msg);
  });
  return out;
};

/* ---------------------------- PAGE ---------------------------- */
const AirTicket = () => {
  const { settings, routes, steps } = useAirTicketPage();
  const groups = settings.city_groups;
  const cities = allCities(groups);
  const defaultFrom = settings.default_from;
  const maxTravelers = settings.max_travelers;

  const [form, setForm] = useState(() => makeInitial(defaultFrom));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(null); // success message er jonno
  const [trap, setTrap] = useState(""); // bot dhorar lukano field
  const formRef = useRef(null);
  const touched = useRef(false);

  const today = todayStr();

  /* API load hole: user kichu na chhuye thakle "From" e admin er default city boshabe.
     Ar list e nai emon city / beshi traveler thakle thik kore dibe. */
  useEffect(() => {
    setForm((f) => {
      const next = { ...f };
      if (!touched.current) next.from = defaultFrom;
      if (next.from && cities.indexOf(next.from) === -1) next.from = defaultFrom;
      if (next.to && cities.indexOf(next.to) === -1) next.to = "";
      if (parseInt(next.travelers, 10) > maxTravelers) next.travelers = String(maxTravelers);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultFrom, maxTravelers, cities.join("|")]);

  const set = (name, value) => {
    touched.current = true;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
    if (formError) setFormError("");
  };

  const handleInput = (e) => {
    const { name, value, type, checked } = e.target;
    set(name, type === "checkbox" ? checked : value);
  };

  const swap = () => {
    touched.current = true;
    setForm((f) => ({ ...f, from: f.to, to: f.from }));
    setErrors((er) => ({ ...er, from: "", to: "" }));
  };

  const scrollToForm = () => {
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Route card e click korle "To" boshe jabe ar form e niye jabe
  const pickRoute = (city) => {
    if (status === "success") reset();
    if (cities.indexOf(city) !== -1) {
      touched.current = true;
      setForm((f) => {
        let from = f.from;
        if (from === city) from = defaultFrom !== city ? defaultFrom : "";
        return { ...f, to: city, from };
      });
      setErrors((er) => ({ ...er, to: "", from: "" }));
    }
    scrollToForm();
  };

  const validate = () => {
    const er = {};
    if (!form.from) er.from = "Select departure city";
    if (!form.to) er.to = "Select destination";
    if (form.from && form.from === form.to) er.to = "Destination must be different";
    if (!form.depart) er.depart = "Pick a date";
    else if (form.depart < today) er.depart = "Pick today or a later date";
    if (form.trip === "round") {
      if (!form.ret) er.ret = "Pick a date";
      else if (form.depart && form.ret < form.depart) er.ret = "Must be after departure";
    }
    if (!form.name.trim()) er.name = "Enter your name";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    const er = validate();
    setErrors(er);
    setFormError("");
    if (Object.keys(er).length) return;

    const fd = new FormData();
    fd.append("trip", form.trip);
    fd.append("from_city", form.from);
    fd.append("to_city", form.to);
    fd.append("depart_date", form.depart);
    if (form.trip === "round") fd.append("return_date", form.ret);
    fd.append("travelers", form.travelers);
    fd.append("assist", form.assist ? "1" : "0");
    fd.append("name", form.name.trim());
    fd.append("phone", form.phone.trim());
    fd.append("at_trap", trap);

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/air-ticket/requests`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });
      let json = null;
      try {
        json = await res.json();
      } catch (parseErr) {
        json = null;
      }

      if (res.ok) {
        setSent({ name: form.name.trim(), from: form.from, to: form.to });
        setStatus("success");
        return;
      }

      setStatus("idle");
      if (res.status === 422) {
        const fieldErrs = serverErrors(json && json.errors);
        setErrors(fieldErrs);
        if (!Object.keys(fieldErrs).length) setFormError((json && json.message) || "Please check the form and try again.");
      } else if (res.status === 429) {
        setFormError("Too many requests. Please wait a minute and try again.");
      } else {
        setFormError("Sorry, we could not send your request right now. Please try again or contact us directly.");
      }
    } catch (netErr) {
      setStatus("idle");
      setFormError("No connection. Please check your internet and try again.");
    }
  };

  const reset = () => {
    touched.current = false;
    setForm(makeInitial(defaultFrom));
    setErrors({});
    setFormError("");
    setSent(null);
    setStatus("idle");
  };

  const err = (name) => errors[name] && <span className="at-error">{errors[name]}</span>;

  const travelerOptions = [];
  for (let n = 1; n <= maxTravelers; n += 1) travelerOptions.push(n);

  const routeFrom = defaultFrom || "Fly";

  return (
    <main className="at-page">
      {/* ================= HERO ================= */}
      <section className="at-hero">
        <div className="at-blob at-blob--one" aria-hidden="true" />
        <div className="at-blob at-blob--two" aria-hidden="true" />

        <div className="at-container at-hero-grid">
          <div className="at-hero-text">
            {settings.hero_badge && (
              <span className="at-badge at-in" style={{ "--d": "0s" }}>
                {settings.hero_badge}
              </span>
            )}
            <h1 className="at-hero-title at-in" style={{ "--d": "0.1s" }}>
              {settings.hero_title}
              {settings.hero_highlight && (
                <>
                  {" "}
                  <em>{settings.hero_highlight}</em>
                </>
              )}
            </h1>
            {settings.hero_text && (
              <p className="at-hero-desc at-in" style={{ "--d": "0.2s" }}>
                {settings.hero_text}
              </p>
            )}

            {settings.hero_points.length > 0 && (
              <ul className="at-points at-in" style={{ "--d": "0.3s" }}>
                {settings.hero_points.map((p) => (
                  <li key={p}>
                    <span className="at-tick">
                      <Icon name="check" size={13} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="at-hero-media at-in" style={{ "--d": "0.25s" }}>
            <Pic
              src={settings.hero_image}
              fallback={airticket}
              alt="Air ticket booking for medical travel"
              className="at-hero-pic"
            />
            {(settings.float_title || settings.float_text) && (
              <div className="at-float">
                <span className="at-float-icon">
                  <Icon name="plane" size={22} />
                </span>
                <div>
                  {settings.float_title && <strong>{settings.float_title}</strong>}
                  {settings.float_text && <small>{settings.float_text}</small>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= REQUEST FORM (flight-search style) ================= */}
      <section className="at-search-wrap">
        <div className="at-container">
          <div className="at-search at-in" style={{ "--d": "0.4s" }} ref={formRef}>
            {status === "success" && sent ? (
              <div className="at-success" role="status">
                <span className="at-success-icon">
                  <Icon name="check" size={30} />
                </span>
                <div>
                  <h2>Request received!</h2>
                  <p>
                    Thank you, {sent.name.split(" ")[0] || "dear traveler"}. We will send you flight options for{" "}
                    <strong>
                      {sent.from} to {sent.to}
                    </strong>{" "}
                    very soon.
                  </p>
                </div>
                <button type="button" className="at-btn" onClick={reset}>
                  New request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="at-search-top">
                  <h2>{settings.form_title || DEFAULT_SETTINGS.form_title}</h2>
                  <div className="at-trip" role="radiogroup" aria-label="Trip type">
                    {[
                      ["round", "Round trip"],
                      ["oneway", "One way"],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={form.trip === id}
                        className={`at-trip-btn ${form.trip === id ? "is-active" : ""}`}
                        onClick={() => set("trip", id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {formError && (
                  <div className="at-form-error" role="alert">
                    <Icon name="alert" size={18} />
                    <span>{formError}</span>
                  </div>
                )}

             
                {/* Row 1: route + dates + travelers */}
                <div className={`at-grid at-grid--route ${form.trip === "oneway" ? "is-oneway" : ""}`}>
                  <div className={`at-field ${errors.from ? "has-error" : ""}`}>
                    <label htmlFor="at-from">From</label>
                    <CitySelect
                      id="at-from"
                      name="from"
                      value={form.from}
                      other={form.to}
                      groups={groups}
                      placeholder="Departure city"
                      onChange={handleInput}
                    />
                    {err("from")}
                  </div>

                  <button type="button" className="at-swap" onClick={swap} aria-label="Swap cities">
                    <SwapIcon />
                  </button>

                  <div className={`at-field ${errors.to ? "has-error" : ""}`}>
                    <label htmlFor="at-to">To</label>
                    <CitySelect
                      id="at-to"
                      name="to"
                      value={form.to}
                      other={form.from}
                      groups={groups}
                      placeholder="Select destination"
                      onChange={handleInput}
                    />
                    {err("to")}
                  </div>

                  <div className={`at-field ${errors.depart ? "has-error" : ""}`}>
                    <label htmlFor="at-depart">Departure</label>
                    <input id="at-depart" name="depart" type="date" min={today} value={form.depart} onChange={handleInput} />
                    {err("depart")}
                  </div>

                  {form.trip === "round" && (
                    <div className={`at-field ${errors.ret ? "has-error" : ""}`}>
                      <label htmlFor="at-ret">Return</label>
                      <input
                        id="at-ret"
                        name="ret"
                        type="date"
                        min={form.depart || today}
                        value={form.ret}
                        onChange={handleInput}
                      />
                      {err("ret")}
                    </div>
                  )}

                  <div className={`at-field ${errors.travelers ? "has-error" : ""}`}>
                    <label htmlFor="at-travelers">Travelers</label>
                    <select id="at-travelers" name="travelers" value={form.travelers} onChange={handleInput}>
                      {travelerOptions.map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "person" : "people"}
                        </option>
                      ))}
                    </select>
                    {err("travelers")}
                  </div>
                </div>

                {/* Row 2: contact + submit */}
                <div className="at-grid at-grid--contact">
                  <div className={`at-field ${errors.name ? "has-error" : ""}`}>
                    <label htmlFor="at-name">Your Name</label>
                    <input
                      id="at-name"
                      name="name"
                      type="text"
                      placeholder="Full name"
                      maxLength={80}
                      autoComplete="name"
                      value={form.name}
                      onChange={handleInput}
                    />
                    {err("name")}
                  </div>

                  <div className={`at-field ${errors.phone ? "has-error" : ""}`}>
                    <label htmlFor="at-phone">Phone</label>
                    <input
                      id="at-phone"
                      name="phone"
                      type="tel"
                      placeholder="+880 1XXX-XXXXXX"
                      maxLength={30}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleInput}
                    />
                    {err("phone")}
                  </div>

                  <label className="at-check">
                    <input type="checkbox" name="assist" checked={form.assist} onChange={handleInput} />
                    <span className="at-check-box">
                      <Icon name="check" size={12} />
                    </span>
                    Need wheelchair / special assistance
                  </label>

                  <button type="submit" className="at-btn at-btn--submit" disabled={status === "sending"}>
                    {status === "sending" ? (
                      <>
                        <span className="at-spinner" aria-hidden="true" /> Sending...
                      </>
                    ) : (
                      <>
                        Get Flight Options <ArrowIcon />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ================= POPULAR ROUTES ================= */}
      {routes.length > 0 && (
        <section className="at-section at-section--soft">
          <div className="at-container">
            {(settings.routes_label || settings.routes_title || settings.routes_text) && (
              <Reveal className="at-head">
                {settings.routes_label && <span className="at-label">{settings.routes_label}</span>}
                {settings.routes_title && <h2 className="at-title">{settings.routes_title}</h2>}
                {settings.routes_text && <p className="at-sub">{settings.routes_text}</p>}
              </Reveal>
            )}

            <div className="at-routes">
              {routes.map((r, i) => (
                <Reveal key={r.id} delay={(i % 3) * 0.08} className="at-route-wrap">
                  <button type="button" className="at-route" onClick={() => pickRoute(r.city)}>
                    <span className="at-route-icon">
                      <Icon name="plane" size={22} />
                    </span>
                    <span className="at-route-text">
                      <small>{routeFrom} to</small>
                      <strong>{r.city}</strong>
                      {r.country && <em>{r.country}</em>}
                    </span>
                    <span className="at-route-go">
                      <ArrowIcon />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= PROCESS ================= */}
      {steps.length > 0 && (
        <section className="at-section">
          <div className="at-container">
            {(settings.steps_label || settings.steps_title) && (
              <Reveal className="at-head">
                {settings.steps_label && <span className="at-label">{settings.steps_label}</span>}
                {settings.steps_title && <h2 className="at-title">{settings.steps_title}</h2>}
              </Reveal>
            )}

            <ol className="at-steps">
              {steps.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.1} className="at-step">
                  <span className="at-step-no">{i + 1}</span>
                  <h3>{s.title}</h3>
                  {s.text && <p>{s.text}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="at-cta-wrap">
        <div className="at-container">
          <Reveal className="at-cta">
            <div>
              {settings.cta_title && <h2>{settings.cta_title}</h2>}
              {settings.cta_text && <p>{settings.cta_text}</p>}
            </div>
            <div className="at-cta-actions">
              <Link to="/contact" className="at-btn at-btn--white">
                Contact Us <ArrowIcon />
              </Link>
              <Link to="/services/medical-visa-assistance" className="at-btn at-btn--outline-white">
                Visa Assistance
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default AirTicket;