import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../components/api";
import "../../Css/LocalGuide.css";

/* =====================================================================
   LOCAL GUIDE — Medical Tourism design (API-driven)
   Content: GET {API_URL}/local-guide/content
   Booking: POST {API_URL}/local-guide-bookings
   ===================================================================== */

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
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  sim: <><path d="M7 3h7l4 4v14H7z" /><rect x="9.5" y="11" width="6" height="6" rx="1" /></>,
  food: <><path d="M4 3v8a2 2 0 0 0 2 2h1v8M7 3v6M10 3v8a2 2 0 0 1-2 2" /><path d="M17 21V3c-2 1-3.5 3.5-3.5 7 0 2 1.5 3 3.5 3" /></>,
  map: <><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  lang: <><path d="M4 5h9M8.5 3v2M6 5c.6 3 2.6 5.6 5 7M11 5c-.8 3.6-3.4 6.5-7 8" /><path d="M13 21l4-9 4 9M14.5 18h5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  plane: <path d="M10.5 3.5c.6-.6 1.6-.6 2.2 0 .4.5.5 1.2.2 1.8L11 9l6 2 2 2-5 1-2 5-2-6-4 4-2-.2.8-3.3-2.6-1.7.6-1.6 3.4.5 3.6-3.6z" />,
  bed: <><path d="M3 7v11M3 12h18v6M21 18v-4a3 3 0 0 0-3-3h-7v4" /><circle cx="6.5" cy="10" r="1.6" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  star: <path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.3 19.5l1.1-6L3 9.3l6-.8z" />,
  passport: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 16h6" /></>,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.compass}
  </svg>
);

const WhatsAppIcon = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
  </svg>
);

/* ------------------- Scroll reveal ------------------- */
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
    <Tag ref={ref} className={`lg-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </Tag>
  );
};

/* Image fallback */
const Pic = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => { setFailed(!src); }, [src]);
  return (
    <div className={`lg-pic ${failed ? "lg-pic--empty" : ""} ${className}`}>
      {failed ? <Icon name="globe" size={50} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

const SectionHead = ({ eyebrow, title, text, light = false, center = true }) => (
  <Reveal className={`lg-head ${light ? "lg-head--light" : ""} ${center ? "" : "lg-head--left"}`}>
    <span className="lg-eyebrow">{eyebrow}</span>
    <h2>{title}</h2>
    {text ? <p>{text}</p> : null}
  </Reveal>
);

const today = () => new Date().toISOString().slice(0, 10);

/* ---------------------------- PAGE ---------------------------- */
const LocalGuide = () => {
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(null);

  const [form, setForm] = useState({ name: "", phone: "", city: "", language: "Bangla", plan: "", date: "", days: "1", hospital: "", female: false, guide: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const formRef = useRef(null);

  /* ---------- fetch content ---------- */
  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/local-guide/content`)
      .then((r) => r.json())
      .then((res) => {
        if (!alive) return;
        const data = res && res.data ? res.data : {};
        setContent(data);
        const plans = data.plans || [];
        if (plans.length) setForm((f) => ({ ...f, plan: f.plan || plans[0].name }));
      })
      .catch(() => { if (alive) setContent({}); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const s = (content && content.settings) || {};
  const destinations = (content && content.cities) || [];
  const journey = (content && content.journey) || [];
  const trust = (content && content.trust) || [];
  const helps = (content && content.helps) || [];
  const day = (content && content.day) || [];
  const plans = (content && content.plans) || [];
  const faqs = (content && content.faqs) || [];
  const floatLangs = s.float_langs || [];
  const bookPoints = s.book_points || [];

  const cityNames = useMemo(() => destinations.map((d) => d.city), [destinations]);

  const setField = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const goToForm = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setSent(false);
    setError("");
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    fetch(`${API_URL}/local-guide-bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(form),
    })
      .then((r) => r.json().then((body) => ({ ok: r.ok, body })))
      .then(({ ok, body }) => {
        if (!ok) throw new Error(body && body.message ? body.message : "Something went wrong. Please try again.");
        setSent(true);
      })
      .catch((err) => setError(err.message || "Something went wrong."))
      .finally(() => setSubmitting(false));
  };

  const whatsapp = s.contact_whatsapp || "#";
  const phoneLink = s.contact_phone_link || "#";

  if (loading) {
    return (
      <main className="lg-page">
        <div className="lg-container" style={{ padding: "120px 20px", textAlign: "center" }}>
          <Icon name="globe" size={44} />
          <p style={{ marginTop: 14 }}>Loading…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="lg-page">
      {/* ================= HERO ================= */}
      <section className="lg-hero">
        <span className="lg-hero-glow" aria-hidden="true" />
        <div className="lg-container lg-hero-grid">
          <div className="lg-hero-text">
            <span className="lg-badge">
              <Icon name="passport" size={16} /> {s.hero_badge || "Medical Travel Companion"}
            </span>
            <h1>
              {s.hero_title || "Treatment abroad,"}{" "}
              <em>{s.hero_highlight || "with a Bangla-speaking friend"}</em> beside you
            </h1>
            <p>{s.hero_text}</p>

            <div className="lg-hero-actions">
              <button type="button" className="lg-btn" onClick={() => goToForm({})}>
                Book a Guide <Icon name="arrow" size={18} />
              </button>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="lg-btn lg-btn--wa">
                <WhatsAppIcon /> Ask on WhatsApp
              </a>
            </div>

            {destinations.length ? (
              <div className="lg-dest">
                <span className="lg-dest-label">{s.dest_label || "Destinations"}</span>
                <div className="lg-dest-flags">
                  {destinations.map((d) => (
                    <span key={d.city} className="lg-flag-chip" title={`${d.city}, ${d.country || ""}`}>
                      <span className="lg-flag">{d.flag || "🏥"}</span> {d.city}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <ul className="lg-trust">
              {trust.map((t) => (
                <li key={t.label}>
                  <strong>{t.value}</strong>
                  <span>{t.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* hero visual: journey card */}
          <div className="lg-hero-media">
            <Reveal className="lg-journey">
              <div className="lg-journey-top">
                <span className="lg-journey-tag"><Icon name="globe" size={16} /> {s.journey_tag || "Your care journey"}</span>
                <span className="lg-journey-live"><i /> Guided</span>
              </div>
              <ul className="lg-journey-steps">
                {journey.map((j, i) => (
                  <li key={j.label} style={{ "--i": i }}>
                    <span className="lg-journey-ic"><Icon name={j.icon} size={18} /></span>
                    <span className="lg-journey-label">{j.label}</span>
                    <Icon name="check" size={16} />
                  </li>
                ))}
              </ul>
            </Reveal>

            <div className="lg-float lg-float--guide">
              <span className="lg-avatar lg-avatar--sm">{s.float_init || "RA"}</span>
              <div>
                <strong>{s.float_name || "Your guide is ready"}</strong>
                <small>{s.float_sub || ""}</small>
              </div>
              <span className="lg-online" aria-hidden="true" />
            </div>

            <div className="lg-float lg-float--lang">
              <Icon name="lang" size={18} />
              {floatLangs.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>

            <div className="lg-float lg-float--verified">
              <Icon name="shield" size={20} />
              <div>
                <strong>{s.float_verified_title || "Verified & trained"}</strong>
                <small>{s.float_verified_sub || "Hospital-ready guides"}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW THEY HELP ================= */}
      <section className="lg-section">
        <div className="lg-container">
          <SectionHead
            eyebrow={s.helps_eyebrow || "How a guide helps"}
            title={s.helps_title || "Real, everyday help — far beyond directions"}
            text={s.helps_text}
          />
          <div className="lg-helps">
            {helps.map((h, i) => (
              <Reveal key={h.title} className="lg-help" delay={(i % 3) * 0.08}>
                <span className="lg-help-icon">
                  <Icon name={h.icon} size={24} />
                </span>
                <div>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </div>
                <span className="lg-help-no">{String(i + 1).padStart(2, "0")}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CARE DAY TIMELINE ================= */}
      <section className="lg-section lg-section--dark">
        <span className="lg-dark-grid" aria-hidden="true" />
        <div className="lg-container lg-day">
          <div className="lg-day-intro">
            <SectionHead
              light
              center={false}
              eyebrow={s.day_eyebrow || "A day with your guide"}
              title={s.day_title || "What a typical hospital day looks like"}
              text={s.day_text}
            />
            <Reveal className="lg-day-card">
              <Pic src={s.day_image} alt="Planning the day with a city map" className="lg-day-img" />
              <div className="lg-day-note">
                <Icon name="shield" size={22} />
                <span>{s.day_note || "Every guide is background-checked and trained to support patients."}</span>
              </div>
            </Reveal>
          </div>

          <ol className="lg-timeline">
            {day.map((d, i) => (
              <Reveal as="li" key={d.title} className="lg-tl-item" delay={i * 0.06}>
                <span className="lg-tl-time">{d.time}</span>
                <span className="lg-tl-dot" aria-hidden="true" />
                <div className="lg-tl-body">
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= BOOKING ================= */}
      <section className="lg-section lg-section--soft lg-book-wrap" ref={formRef} id="book">
        <div className="lg-container lg-book">
          <div className="lg-book-info">
            <SectionHead
              center={false}
              eyebrow={s.book_eyebrow || "Book a guide"}
              title={s.book_title || "Tell us when and where you need help"}
              text={s.book_text}
            />
            <ul className="lg-book-points">
              {bookPoints.map((pt, i) => (
                <li key={i}>
                  <span><Icon name={i === 0 ? "users" : i === 1 ? "heart" : "shield"} size={20} /></span> {pt}
                </li>
              ))}
            </ul>
            <a href={phoneLink} className="lg-book-call">
              <span>
                <Icon name="phone" size={18} />
              </span>
              <div>
                <small>Prefer to talk?</small>
                {s.contact_phone}
              </div>
            </a>
          </div>

          {sent ? (
            <div className="lg-form lg-form--done" role="status">
              <span className="lg-done-icon">
                <Icon name="check" size={34} />
              </span>
              <h3>Request sent!</h3>
              <p>
                Thank you{form.name ? `, ${form.name.split(" ")[0]}` : ""}. We will match you with
                {form.guide ? ` ${form.guide}` : " the right guide"} and confirm on WhatsApp soon.
              </p>
              <button type="button" className="lg-btn lg-btn--ghost" onClick={() => setSent(false)}>
                Send another request
              </button>
            </div>
          ) : (
            <form className="lg-form" onSubmit={handleSubmit}>
              {form.guide ? (
                <div className="lg-picked">
                  <span>
                    Requested guide: <b>{form.guide}</b>
                  </span>
                  <button type="button" onClick={() => setForm((f) => ({ ...f, guide: "" }))} aria-label="Remove requested guide">
                    ×
                  </button>
                </div>
              ) : null}
              <div className="lg-fields">
                <label className="lg-field">
                  <span>Patient name</span>
                  <input type="text" value={form.name} onChange={setField("name")} placeholder="Full name" required />
                </label>
                <label className="lg-field">
                  <span>Phone / WhatsApp</span>
                  <input type="tel" value={form.phone} onChange={setField("phone")} placeholder="+880 1XXX-XXXXXX" required />
                </label>
                <label className="lg-field">
                  <span>City</span>
                  <select value={form.city} onChange={setField("city")} required>
                    <option value="" disabled>
                      Select city
                    </option>
                    {cityNames.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="lg-field">
                  <span>Preferred language</span>
                  <select value={form.language} onChange={setField("language")}>
                    <option>Bangla</option>
                    <option>English</option>
                    <option>Hindi</option>
                  </select>
                </label>
                <label className="lg-field">
                  <span>Start date</span>
                  <input type="date" min={today()} value={form.date} onChange={setField("date")} required />
                </label>
                <label className="lg-field">
                  <span>Number of days</span>
                  <select value={form.days} onChange={setField("days")}>
                    {["1", "2", "3", "5", "7", "14", "21", "30"].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === "1" ? "day" : "days"}
                      </option>
                    ))}
                  </select>
                </label>
                {plans.length ? (
                  <label className="lg-field">
                    <span>Plan</span>
                    <select value={form.plan} onChange={setField("plan")}>
                      {plans.map((p) => (
                        <option key={p.name}>{p.name}</option>
                      ))}
                    </select>
                  </label>
                ) : null}
                <label className="lg-field">
                  <span>Hospital (optional)</span>
                  <input type="text" value={form.hospital} onChange={setField("hospital")} placeholder="e.g. Apollo Hospitals" />
                </label>
              </div>
              <label className="lg-check">
                <input type="checkbox" checked={form.female} onChange={setField("female")} />
                <span className="lg-check-box" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
                I would prefer a female guide
              </label>
              {error ? <p className="lg-form-note" style={{ color: "#f1503f" }}>{error}</p> : null}
              <button type="submit" className="lg-btn lg-btn--full" disabled={submitting}>
                {submitting ? "Sending…" : "Request a Local Guide"} <Icon name="arrow" size={18} />
              </button>
              <p className="lg-form-note">No payment now. We confirm the guide and price first.</p>
            </form>
          )}
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="lg-section">
        <div className="lg-container lg-faq-wrap">
          <SectionHead eyebrow={s.faq_eyebrow || "FAQ"} title={s.faq_title || "Good to know before you travel"} />
          <div className="lg-faqs">
            {faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className={`lg-faq ${open ? "is-open" : ""}`}>
                  <button type="button" aria-expanded={open} aria-controls={`lg-faq-${i}`} onClick={() => setOpenFaq(open ? -1 : i)}>
                    {f.q}
                    <span className="lg-faq-icon">
                      <Icon name="plus" size={18} />
                    </span>
                  </button>
                  <div className="lg-faq-body" id={`lg-faq-${i}`}>
                    <div>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Related services */}
          <div className="lg-related">
            <Link to="/services/interpreter" className="lg-rel">
              <span className="lg-rel-icon">
                <Icon name="lang" size={22} />
              </span>
              <div>
                <strong>Medical Interpreter</strong>
                <small>For detailed talks with doctors</small>
              </div>
              <Icon name="arrow" size={18} />
            </Link>
            <Link to="/services/pick-and-drop" className="lg-rel">
              <span className="lg-rel-icon">
                <Icon name="map" size={22} />
              </span>
              <div>
                <strong>Airport Pick &amp; Drop</strong>
                <small>A ride from the airport</small>
              </div>
              <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default LocalGuide;
