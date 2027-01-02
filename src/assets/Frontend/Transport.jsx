import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Transport.css";
import { API_URL } from "../../components/api";

/* =====================================================
   TRANSPORT — shob content ekhon API theke ashe
   GET  /api/transport/content       -> settings + shob section
   POST /api/transport-bookings      -> booking form submit
   Admin: AdminTransport.jsx theke shob edit hoy
   ===================================================== */

/* form er trip type static (config, content noy) */
const tripTypes = [
  ["airport", "Airport pickup"],
  ["hospital", "Hospital visits"],
  ["discharge", "Discharge & airport"],
  ["other", "Other ride"],
];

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
    case "plane":
      return <svg {...p}><path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" /></svg>;
    case "hospital":
      return <svg {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></svg>;
    case "hotel":
      return <svg {...p}><path d="M3 21V8l9-5 9 5v13" /><path d="M9 21v-5h6v5M8 11h.01M12 11h.01M16 11h.01" /></svg>;
    case "home":
      return <svg {...p}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></svg>;
    case "wheelchair":
      return <svg {...p}><circle cx="11" cy="4" r="1.8" /><path d="M11 7v6h5l2 5h2" /><path d="M8.5 10.5a5 5 0 1 0 7 6.3" /></svg>;
    case "cross":
      return <svg {...p}><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg>;
    case "map":
      return <svg {...p}><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></svg>;
    case "pin":
      return <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "car":
      return <svg {...p}><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></svg>;
    case "users":
      return <svg {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></svg>;
    case "bag":
      return <svg {...p}><rect x="4" y="7" width="16" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>;
    case "shield":
      return <svg {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>;
    case "chat":
      return <svg {...p}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></svg>;
    case "clock":
      return <svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>;
    case "calendar":
      return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
    case "stetho":
      return <svg {...p}><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></svg>;
    case "snow":
      return <svg {...p}><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5" /></svg>;
    case "wallet":
      return <svg {...p}><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1" fill="currentColor" /></svg>;
    case "phone":
      return <svg {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>;
    case "arrow":
      return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "chevron":
      return <svg {...p}><path d="M6 9l6 6 6-6" /></svg>;
    case "minus":
      return <svg {...p}><path d="M5 12h14" /></svg>;
    case "plus":
      return <svg {...p}><path d="M12 5v14M5 12h14" /></svg>;
    case "image":
      return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></svg>;
    default:
      return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
  }
};

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", delay = 0, direction = "up", as: Tag = "div", style, ...rest }) => {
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
      className={`tr-reveal tr-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);
  return (
    <div className={`tr-pic ${failed ? "tr-pic--empty" : ""} ${className}`}>
      {failed ? <Icon name="image" size={44} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

/* ------------------- Flag (flagcdn image + emoji fallback) ------------------- */
const Flag = ({ code, emoji, size = 30 }) => {
  const [failed, setFailed] = useState(false);
  if (!code || failed) return <span>{emoji}</span>;
  return (
    <img
      src={`https://flagcdn.com/w80/${code}.png`}
      srcSet={`https://flagcdn.com/w160/${code}.png 2x`}
      width={size}
      height={Math.round(size * 0.72)}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      style={{ borderRadius: 4, objectFit: "cover" }}
    />
  );
};

/* ---------------------------- PAGE ---------------------------- */
const initial = {
  trip: "airport",
  patient: "",
  phone: "",
  city: "",
  hospital: "",
  pickup: "",
  drop: "",
  date: "",
  time: "",
  flight: "",
  mobility: "walk",
  vehicle: "sedan",
  companions: 1,
  notes: "",
};

const emptyContent = {
  settings: {},
  stats: [],
  services: [],
  journey: [],
  cities: [],
  fleet: [],
  mobility: [],
  perks: [],
  related: [],
  faqs: [],
};

const Transport = () => {
  const [content, setContent] = useState(null);
  const [loadingContent, setLoadingContent] = useState(true);

  const [active, setActive] = useState("");
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [sentRef, setSentRef] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const formRef = useRef(null);

  /* ---------- content load ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/transport/content`, { headers: { Accept: "application/json" } });
        const json = await res.json();
        const data = (json && json.data) || emptyContent;
        if (!alive) return;
        setContent(data);
        if (data.services && data.services.length) setActive(data.services[0].id);
        // default mobility/vehicle form value content theke
        if (data.mobility && data.mobility.length) {
          const m = data.mobility[0];
          setForm((f) => ({ ...f, mobility: m.id, vehicle: m.vehicle || f.vehicle }));
        }
      } catch (e) {
        if (alive) setContent(emptyContent);
      } finally {
        if (alive) setLoadingContent(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const data = content || emptyContent;
  const settings = data.settings || {};
  const stats = data.stats || [];
  const services = data.services || [];
  const journey = data.journey || [];
  const cities = data.cities || [];
  const fleet = data.fleet || [];
  const mobilityOptions = data.mobility || [];
  const perks = data.perks || [];
  const relatedServices = data.related || [];
  const faqs = data.faqs || [];

  const HOTLINE = settings.hotline || "";
  const HOTLINE_LINK = settings.hotline_link || "#";

  const current = services.find((s) => s.id === active) || services[0];
  const today = new Date().toISOString().split("T")[0];

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleInput = (e) => {
    const { name, value } = e.target;
    set(name, value);
  };

  const chooseMobility = (m) => {
    const opt = mobilityOptions.find((o) => o.id === m);
    setForm((f) => ({ ...f, mobility: m, vehicle: (opt && opt.vehicle) || f.vehicle }));
  };

  const goToForm = (patch = {}) => {
    setForm((f) => ({ ...f, ...patch }));
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const bookService = (id) => {
    const map = {
      airport: { trip: "airport" },
      hospital: { trip: "hospital" },
      wheelchair: { mobility: "wheelchair", vehicle: "van" },
      stretcher: { mobility: "stretcher", vehicle: "ambulance" },
      escort: { trip: "hospital" },
      discharge: { trip: "discharge" },
    };
    goToForm(map[id] || {});
  };

  const changeCompanions = (n) => set("companions", Math.min(6, Math.max(0, form.companions + n)));

  const validate = () => {
    const er = {};
    if (!form.patient.trim()) er.patient = "Please enter patient name";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = "Enter a valid phone / WhatsApp";
    if (!form.city) er.city = "Choose treatment city";
    if (!form.pickup.trim()) er.pickup = "Enter pick-up location";
    if (!form.drop.trim()) er.drop = "Enter drop location";
    if (!form.date) er.date = "Choose a date";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/transport-bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Request failed");
      setSentRef(json.ref || "");
      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setErrors({ submit: "Request pathano jayni. Abar try koro ba WhatsApp e jogajog koro." });
    }
  };

  const reset = () => {
    setForm(initial);
    setErrors({});
    setStatus("idle");
    setSentRef("");
  };

  const err = (name) => errors[name] && <span className="tr-error">{errors[name]}</span>;

  const pickupPh = form.trip === "airport" ? "e.g. Chennai Airport" : form.trip === "discharge" ? "Hospital name" : "Hotel or address";
  const dropPh = form.trip === "airport" ? "Hotel or hospital" : form.trip === "discharge" ? "Airport or hotel" : "Hospital name";

  const routeItems = Array.isArray(settings.route_items) ? settings.route_items : [];
  const bookPoints = Array.isArray(settings.book_points) ? settings.book_points : [];

  if (loadingContent) {
    return (
      <main className="tr-page">
        <div className="tr-container" style={{ padding: "90px 20px", textAlign: "center", color: "#6b7280" }}>
          Loading…
        </div>
      </main>
    );
  }

  return (
    <main className="tr-page">
      {/* ================= HERO ================= */}
      <section className="tr-hero">
        <Pic src={settings.hero_image} alt="" className="tr-hero-bg" />
        <div className="tr-hero-overlay" aria-hidden="true" />

        <div className="tr-container tr-hero-grid">
          <div className="tr-hero-text">
            {settings.hero_chip && (
              <span className="tr-chip tr-in" style={{ "--d": "0s" }}>
                <Icon name="cross" size={16} /> {settings.hero_chip}
              </span>
            )}
            <h1 className="tr-in" style={{ "--d": "0.1s" }}>
              {settings.hero_title} {settings.hero_highlight && <span>{settings.hero_highlight}</span>}
            </h1>
            {settings.hero_text && (
              <p className="tr-in" style={{ "--d": "0.2s" }}>{settings.hero_text}</p>
            )}
            <div className="tr-hero-actions tr-in" style={{ "--d": "0.3s" }}>
              <a href="#tr-book" className="tr-btn">
                Book Patient Transport <Icon name="arrow" size={16} />
              </a>
              {HOTLINE && (
                <a href={HOTLINE_LINK} className="tr-btn tr-btn--glass">
                  <Icon name="phone" size={16} /> {HOTLINE}
                </a>
              )}
            </div>
          </div>

          {/* Route card */}
          {routeItems.length > 0 && (
            <div className="tr-route tr-in" style={{ "--d": "0.35s" }} aria-label="Sample patient ride plan">
              <div className="tr-route-head">
                <span className="tr-live" /> {settings.route_head || "Patient ride plan"}
              </div>
              <ol className="tr-route-list">
                {routeItems.map((it, i) => (
                  <li key={i}>
                    <span className={`tr-route-dot ${i === routeItems.length - 1 ? "tr-route-dot--end" : ""}`}>
                      <Icon name={it.icon || "pin"} size={18} />
                    </span>
                    <div>
                      <strong>{it.title}</strong>
                      <small>{it.sub}</small>
                    </div>
                    <em>{it.time}</em>
                  </li>
                ))}
              </ol>
              <div className="tr-route-car" aria-hidden="true"><Icon name="car" size={16} /></div>
            </div>
          )}
        </div>
      </section>

      {/* ================= STATS ================= */}
      {stats.length > 0 && (
        <div className="tr-container">
          <Reveal className="tr-stats">
            {stats.map((s, i) => (
              <div key={`${s.label}-${i}`} className="tr-stat">
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      )}

      {/* ================= SERVICES (tabs) ================= */}
      {services.length > 0 && current && (
        <section className="tr-section">
          <div className="tr-container">
            <Reveal className="tr-head">
              <span className="tr-label">{settings.services_label}</span>
              <h2 className="tr-title">{settings.services_title}</h2>
            </Reveal>

            <div className="tr-tabs">
              <Reveal direction="left" className="tr-tab-list" role="tablist" aria-label="Transport services">
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    id={`tr-tab-${s.id}`}
                    aria-selected={active === s.id}
                    aria-controls="tr-tab-panel"
                    className={`tr-tab ${active === s.id ? "is-active" : ""}`}
                    onClick={() => setActive(s.id)}
                  >
                    <span className="tr-tab-icon"><Icon name={s.icon} size={20} /></span>
                    {s.tab}
                    <span className="tr-tab-arrow"><Icon name="arrow" size={16} /></span>
                  </button>
                ))}
              </Reveal>

              <Reveal direction="right" className="tr-panel-wrap">
                <div key={current.id} className="tr-panel" role="tabpanel" id="tr-tab-panel" aria-labelledby={`tr-tab-${current.id}`}>
                  <Pic src={current.img} alt={current.title} className="tr-panel-pic" />
                  <div className="tr-panel-body">
                    <h3>{current.title}</h3>
                    <p>{current.text}</p>
                    <ul>
                      {(current.points || []).map((pt) => (
                        <li key={pt}>
                          <span className="tr-tick"><Icon name="check" size={12} /></span>
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <button type="button" className="tr-btn" onClick={() => bookService(current.id)}>
                      Book {current.tab} <Icon name="arrow" size={16} />
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* ================= JOURNEY TIMELINE ================= */}
      {journey.length > 0 && (
        <section className="tr-section tr-section--soft">
          <div className="tr-container">
            <Reveal className="tr-head">
              <span className="tr-label">{settings.journey_label}</span>
              <h2 className="tr-title">{settings.journey_title}</h2>
            </Reveal>

            <ol className="tr-journey">
              {journey.map((j, i) => (
                <Reveal as="li" key={`${j.title}-${i}`} delay={i * 0.08} className="tr-journey-step">
                  <span className="tr-journey-icon">
                    <Icon name={j.icon} size={24} />
                    <b>{i + 1}</b>
                  </span>
                  <h3>{j.title}</h3>
                  <p>{j.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= TREATMENT CITIES ================= */}
      {cities.length > 0 && (
        <section className="tr-section">
          <div className="tr-container">
            <Reveal className="tr-head">
              <span className="tr-label">{settings.cities_label}</span>
              <h2 className="tr-title">{settings.cities_title}</h2>
              {settings.cities_sub && <p className="tr-sub">{settings.cities_sub}</p>}
            </Reveal>

            <div className="tr-cities">
              {cities.map((c, i) => (
                <Reveal key={`${c.city}-${i}`} delay={i * 0.07} className="tr-city">
                  <div className="tr-city-top">
                    <span className="tr-city-flag" aria-hidden="true"><Flag code={c.code} emoji={c.flag} size={30} /></span>
                    <div>
                      <h3>{c.city}</h3>
                      <small>{c.country}</small>
                    </div>
                  </div>
                  <p className="tr-city-row"><Icon name="plane" size={15} /> {c.airport}</p>
                  <ul className="tr-city-hosp">
                    {(c.hospitals || []).map((h) => (
                      <li key={h}><Icon name="hospital" size={14} /> {h}</li>
                    ))}
                  </ul>
                  <div className="tr-city-actions">
                    <button type="button" className="tr-city-btn" onClick={() => goToForm({ city: c.city })}>
                      Book a ride <Icon name="arrow" size={15} />
                    </button>
                    <Link to={c.link || "#"} className="tr-city-link">Hospitals</Link>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= PERKS (dark band) ================= */}
      {perks.length > 0 && (
        <section className="tr-dark">
          <div className="tr-container">
            <Reveal className="tr-head">
              <span className="tr-label tr-label--light">{settings.perks_label}</span>
              <h2 className="tr-title tr-title--light">{settings.perks_title}</h2>
            </Reveal>

            <div className="tr-perks">
              {perks.map((p, i) => (
                <Reveal key={`${p.title}-${i}`} delay={(i % 3) * 0.1} className="tr-perk">
                  <span className="tr-perk-icon"><Icon name={p.icon} size={22} /></span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= BOOKING FORM ================= */}
      <section className="tr-section" id="tr-book">
        <div className="tr-container" ref={formRef}>
          <Reveal className="tr-book">
            <aside className="tr-book-side">
              <span className="tr-label tr-label--light">{settings.book_label}</span>
              <h2>{settings.book_title}</h2>
              {settings.book_text && <p>{settings.book_text}</p>}
              {bookPoints.length > 0 && (
                <ul>
                  {bookPoints.map((pt) => (
                    <li key={pt}><Icon name="check" size={16} /> {pt}</li>
                  ))}
                </ul>
              )}
              {HOTLINE && (
                <a href={HOTLINE_LINK} className="tr-book-call">
                  <Icon name="phone" size={18} />
                  <span>
                    <small>Urgent or need help?</small>
                    {HOTLINE}
                  </span>
                </a>
              )}
            </aside>

            <div className="tr-book-form">
              {status === "success" ? (
                <div className="tr-success" role="status">
                  <span className="tr-success-icon"><Icon name="check" size={34} /></span>
                  <h3>Request received!</h3>
                  <p>
                    Thank you. Our coordinator will contact you on WhatsApp to confirm the ride for{" "}
                    <b>{form.patient}</b> in <b>{form.city}</b>, from <b>{form.pickup}</b> to <b>{form.drop}</b>.
                  </p>
                  {sentRef && <p className="tr-success-ref">Reference: <b>{sentRef}</b></p>}
                  <button type="button" className="tr-btn" onClick={reset}>Book another ride</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  {/* Trip type */}
                  <div className="tr-toggle" role="radiogroup" aria-label="Ride type">
                    {tripTypes.map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        aria-checked={form.trip === val}
                        className={form.trip === val ? "is-on" : ""}
                        onClick={() => set("trip", val)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="tr-row">
                    <div className={`tr-field ${errors.patient ? "has-error" : ""}`}>
                      <label htmlFor="tr-patient">Patient name *</label>
                      <input id="tr-patient" name="patient" placeholder="Patient's full name" value={form.patient} onChange={handleInput} />
                      {err("patient")}
                    </div>
                    <div className={`tr-field ${errors.phone ? "has-error" : ""}`}>
                      <label htmlFor="tr-phone">Phone / WhatsApp *</label>
                      <input id="tr-phone" name="phone" type="tel" placeholder="+880 1XXX-XXXXXX" value={form.phone} onChange={handleInput} />
                      {err("phone")}
                    </div>
                  </div>

                  <div className="tr-row">
                    <div className={`tr-field ${errors.city ? "has-error" : ""}`}>
                      <label htmlFor="tr-city">Treatment city *</label>
                      <select id="tr-city" name="city" value={form.city} onChange={handleInput}>
                        <option value="">Select city</option>
                        {cities.map((c) => (
                          <option key={c.city} value={c.city}>{c.city}, {c.country}</option>
                        ))}
                        <option value="Other">Other city</option>
                      </select>
                      {err("city")}
                    </div>
                    <div className="tr-field">
                      <label htmlFor="tr-hospital">Hospital name</label>
                      <input id="tr-hospital" name="hospital" placeholder="e.g. Apollo Hospitals" value={form.hospital} onChange={handleInput} />
                    </div>
                  </div>

                  <div className="tr-row tr-row--route">
                    <div className={`tr-field ${errors.pickup ? "has-error" : ""}`}>
                      <label htmlFor="tr-pickup">Pick-up *</label>
                      <input id="tr-pickup" name="pickup" placeholder={pickupPh} value={form.pickup} onChange={handleInput} />
                      {err("pickup")}
                    </div>
                    <button
                      type="button"
                      className="tr-swap"
                      aria-label="Swap pick-up and drop"
                      onClick={() => setForm((f) => ({ ...f, pickup: f.drop, drop: f.pickup }))}
                    >
                      <Icon name="arrow" size={16} />
                    </button>
                    <div className={`tr-field ${errors.drop ? "has-error" : ""}`}>
                      <label htmlFor="tr-drop">Drop *</label>
                      <input id="tr-drop" name="drop" placeholder={dropPh} value={form.drop} onChange={handleInput} />
                      {err("drop")}
                    </div>
                  </div>

                  <div className="tr-row tr-row--3">
                    <div className={`tr-field ${errors.date ? "has-error" : ""}`}>
                      <label htmlFor="tr-date">{form.trip === "airport" ? "Arrival date *" : "Date *"}</label>
                      <input id="tr-date" name="date" type="date" min={today} value={form.date} onChange={handleInput} />
                      {err("date")}
                    </div>
                    <div className="tr-field">
                      <label htmlFor="tr-time">{form.trip === "hospital" ? "Appointment time" : "Time"}</label>
                      <input id="tr-time" name="time" type="time" value={form.time} onChange={handleInput} />
                    </div>
                    {form.trip === "airport" || form.trip === "discharge" ? (
                      <div className="tr-field">
                        <label htmlFor="tr-flight">Flight no. (optional)</label>
                        <input id="tr-flight" name="flight" placeholder="e.g. BG 097" value={form.flight} onChange={handleInput} />
                      </div>
                    ) : (
                      <div className="tr-field">
                        <span className="tr-field-label" id="tr-comp-label">Companions</span>
                        <div className="tr-stepper" role="group" aria-labelledby="tr-comp-label">
                          <button type="button" aria-label="Fewer companions" onClick={() => changeCompanions(-1)} disabled={form.companions <= 0}>
                            <Icon name="minus" size={16} />
                          </button>
                          <output aria-live="polite">{form.companions}</output>
                          <button type="button" aria-label="More companions" onClick={() => changeCompanions(1)} disabled={form.companions >= 6}>
                            <Icon name="plus" size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Patient mobility */}
                  {mobilityOptions.length > 0 && (
                    <fieldset className="tr-vehicles">
                      <legend>Patient's condition</legend>
                      <div className="tr-vehicle-grid">
                        {mobilityOptions.map((m) => (
                          <label key={m.id} className={`tr-vehicle ${form.mobility === m.id ? "is-on" : ""}`}>
                            <input type="radio" name="mobility" value={m.id} checked={form.mobility === m.id} onChange={() => chooseMobility(m.id)} />
                            <Icon name={m.icon} size={22} />
                            <strong>{m.label}</strong>
                            <small>{m.hint}</small>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  {/* Vehicle */}
                  {fleet.length > 0 && (
                    <fieldset className="tr-vehicles">
                      <legend>Vehicle <span className="tr-legend-hint">(suggested from patient's condition)</span></legend>
                      <div className="tr-vehicle-grid tr-vehicle-grid--4">
                        {fleet.map((f) => (
                          <label key={f.id} className={`tr-vehicle ${form.vehicle === f.id ? "is-on" : ""}`}>
                            <input type="radio" name="vehicle" value={f.id} checked={form.vehicle === f.id} onChange={handleInput} />
                            <Icon name={f.icon} size={22} />
                            <strong>{f.name}</strong>
                            <small>{f.seats}</small>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  <div className="tr-field">
                    <label htmlFor="tr-notes">Medical notes (optional)</label>
                    <textarea
                      id="tr-notes"
                      name="notes"
                      rows="3"
                      placeholder="e.g. after knee surgery, needs oxygen, nurse needed, number of bags"
                      value={form.notes}
                      onChange={handleInput}
                    />
                  </div>

                  {errors.submit && <p className="tr-submit-error">{errors.submit}</p>}

                  <button type="submit" className="tr-btn tr-btn--block" disabled={status === "sending"}>
                    {status === "sending" ? (
                      <>
                        <span className="tr-spinner" aria-hidden="true" /> Sending...
                      </>
                    ) : (
                      <>
                        Request Patient Transport <Icon name="arrow" size={16} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      {faqs.length > 0 && (
        <section className="tr-section tr-section--soft">
          <div className="tr-container tr-faq-grid">
            <Reveal direction="left" className="tr-faq-intro">
              <span className="tr-label">{settings.faq_label}</span>
              <h2 className="tr-title">{settings.faq_title}</h2>
              {settings.faq_text && <p>{settings.faq_text}</p>}
              <Link to="/contact" className="tr-btn tr-btn--ghost">
                Ask a question <Icon name="arrow" size={16} />
              </Link>
            </Reveal>

            <div className="tr-faq">
              {faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <Reveal key={`${f.q}-${i}`} delay={i * 0.06} className={`tr-faq-item ${open ? "is-open" : ""}`}>
                    <h3>
                      <button
                        type="button"
                        className="tr-faq-q"
                        aria-expanded={open}
                        aria-controls={`tr-faq-a-${i}`}
                        onClick={() => setOpenFaq(open ? null : i)}
                      >
                        <span className="tr-faq-no">{String(i + 1).padStart(2, "0")}</span>
                        <span className="tr-faq-text">{f.q}</span>
                        <span className="tr-chevron"><Icon name="chevron" size={18} /></span>
                      </button>
                    </h3>
                    <div className="tr-faq-a" id={`tr-faq-a-${i}`} role="region">
                      <div className="tr-faq-inner">
                        <p>{f.a}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================= RELATED SERVICES ================= */}
      {relatedServices.length > 0 && (
        <section className="tr-section tr-section--tight">
          <div className="tr-container">
            <Reveal className="tr-head">
              <span className="tr-label">{settings.related_label}</span>
              <h2 className="tr-title">{settings.related_title}</h2>
            </Reveal>
            <div className="tr-related">
              {relatedServices.map((r, i) => (
                <Reveal key={`${r.title}-${i}`} delay={i * 0.07}>
                  <Link to={r.to || "#"} className="tr-rel">
                    <span className="tr-rel-icon"><Icon name={r.icon} size={22} /></span>
                    <span className="tr-rel-text">
                      <strong>{r.title}</strong>
                      <small>{r.text}</small>
                    </span>
                    <Icon name="arrow" size={16} />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      {(settings.cta_title || settings.cta_text) && (
        <section className="tr-cta-wrap">
          <div className="tr-container">
            <Reveal className="tr-cta">
              <div className="tr-cta-road" aria-hidden="true" />
              <div className="tr-cta-text">
                <h2>{settings.cta_title}</h2>
                <p>{settings.cta_text}</p>
              </div>
              <div className="tr-cta-actions">
                <a href="#tr-book" className="tr-btn tr-btn--white">
                  Book Airport Pickup <Icon name="arrow" size={16} />
                </a>
                <Link to="/contact" className="tr-btn tr-btn--outline-white">
                  Contact Us
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
};

export default Transport;
