import { useEffect, useRef, useState } from "react";
import "../../Css/Interpreter.css";
import { API_URL } from "../../components/api";

/* =====================================================
   INTERPRETER — shob content ekhon API theke ashe
   GET  /api/interpreter/content      -> settings + sob section
   POST /api/interpreter-bookings     -> booking form submit
   Admin: AdminInterpreter.jsx theke shob edit hoy
   ===================================================== */

/* form er duration list static (config) */
const DURATIONS = ["30 minutes", "1-2 hours", "Half day (4 hours)", "Full day (8 hours)", "Several days"];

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
  lang: <><path d="M4 5h9M8.5 3v2M6 5c.6 3 2.6 5.6 5 7M11 5c-.8 3.6-3.4 6.5-7 8" /><path d="M13 21l4-9 4 9M14.5 18h5" /></>,
  stetho: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  lab: <><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" /><path d="M7.5 15h9" /></>,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  bill: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  siren: <><path d="M7 17v-5a5 5 0 0 1 10 0v5" /><path d="M4 21h16v-4H4zM12 3v2M4.5 6.5l1.4 1.4M19.5 6.5l-1.4 1.4" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  swap: <><path d="M7 4L3 8l4 4" /><path d="M3 8h14" /><path d="M17 20l4-4-4-4" /><path d="M21 16H7" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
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
      { threshold: 0.1 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`ip-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </Tag>
  );
};

const SectionHead = ({ eyebrow, title, text }) => (
  <Reveal className="ip-head">
    <span className="ip-eyebrow">{eyebrow}</span>
    <h2>{title}</h2>
    {text && <p>{text}</p>}
  </Reveal>
);

const today = () => new Date().toISOString().slice(0, 10);

/* ---------------------------- PAGE ---------------------------- */
const emptyForm = {
  name: "", phone: "", from: "Bangla", to: "", mode: "person",
  city: "", hospital: "", date: "", duration: "Half day (4 hours)", female: false, notes: "",
};

const emptyContent = {
  settings: {}, languages: [], helps: [], modes: [], cities: [], promises: [], faqs: [], chat: [],
};

const Interpreter = () => {
  const [content, setContent] = useState(null);
  const [loadingContent, setLoadingContent] = useState(true);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const formRef = useRef(null);

  /* ---------- content load ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/interpreter/content`, { headers: { Accept: "application/json" } });
        const json = await res.json();
        const data = (json && json.data) || emptyContent;
        if (!alive) return;
        setContent(data);
        // default from/to/mode content theke
        const langs = data.languages || [];
        const mainLang = langs.find((l) => l.main);
        const otherLang = langs.find((l) => !l.main);
        const firstMode = (data.modes || [])[0];
        setForm((f) => ({
          ...f,
          from: mainLang ? mainLang.name : f.from,
          to: otherLang ? otherLang.name : f.to,
          mode: firstMode ? firstMode.id : f.mode,
        }));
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
  const languages = data.languages || [];
  const helps = data.helps || [];
  const modes = data.modes || [];
  const cities = data.cities || [];
  const promises = data.promises || [];
  const faqs = data.faqs || [];
  const chat = data.chat || [];

  const CONTACT = {
    phone: settings.contact_phone || "",
    phoneLink: settings.contact_phone_link || "#",
    whatsapp: settings.contact_whatsapp || "#",
  };

  const langOptions = languages.map((l) => l.name);
  const langPoints = Array.isArray(settings.lang_points) ? settings.lang_points : [];
  const bookPoints = Array.isArray(settings.book_points) ? settings.book_points : [];

  const setField = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: "" }));
  };

  const goToForm = (patch = {}) => {
    setForm((f) => ({ ...f, ...patch }));
    setSent(false);
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const swapLang = () => setForm((f) => ({ ...f, from: f.to, to: f.from }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = "Please enter the patient's name.";
    if (form.phone.replace(/\D/g, "").length < 10) er.phone = "Please enter a valid phone number.";
    if (!form.city) er.city = "Please select a city.";
    if (!form.date) er.date = "Please select a date.";
    if (form.from === form.to) er.to = "Please choose two different languages.";
    setErrors(er);
    if (Object.keys(er).length) return;

    setSending(true);
    try {
      const res = await fetch(`${API_URL}/interpreter-bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Request failed");
      setSent(true);
    } catch (err) {
      setErrors({ submit: "Request pathano jayni. Abar try koro ba WhatsApp e jogajog koro." });
    } finally {
      setSending(false);
    }
  };

  const mode = modes.find((m) => m.id === form.mode) || modes[0] || { icon: "users", title: "", price: 0, unit: "" };

  if (loadingContent) {
    return (
      <main className="ip-page">
        <div className="ip-container" style={{ padding: "90px 20px", textAlign: "center", color: "#6b7280" }}>
          Loading…
        </div>
      </main>
    );
  }

  return (
    <main className="ip-page">
      {/* ================= HERO ================= */}
      <section className="ip-hero">
        <div className="ip-container ip-hero-grid">
          <div className="ip-hero-text">
            {settings.hero_badge && (
              <span className="ip-badge">
                <Icon name="lang" size={16} /> {settings.hero_badge}
              </span>
            )}
            <h1>
              {settings.hero_title} {settings.hero_highlight && <em>{settings.hero_highlight}</em>}
            </h1>
            {settings.hero_text && <p>{settings.hero_text}</p>}

            {languages.length > 0 && (
              <div className="ip-hero-langs" aria-label="Languages">
                {languages.slice(0, 6).map((l) => (
                  <span key={l.name} className={l.main ? "is-main" : ""} lang={l.name === "Bangla" ? "bn" : undefined}>
                    {l.native}
                  </span>
                ))}
                {languages.length > 6 && <span className="is-more">+{languages.length - 6} more</span>}
              </div>
            )}

            <div className="ip-hero-actions">
              <button type="button" className="ip-btn" onClick={() => goToForm()}>
                Book an Interpreter <Icon name="arrow" size={18} />
              </button>
              {CONTACT.whatsapp !== "#" && (
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="ip-btn ip-btn--wa">
                  <WhatsAppIcon /> WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Kotha bolar card */}
          {chat.length > 0 && (
            <div className="ip-chat" aria-label="Example conversation with an interpreter">
              <div className="ip-chat-top">
                <span className="ip-chat-live" aria-hidden="true" />
                <strong>{settings.chat_title || "Consultation"}</strong>
                <span className="ip-chat-pair">
                  {settings.chat_pair_left || "EN"} <Icon name="swap" size={14} /> {settings.chat_pair_right || "বাং"}
                </span>
              </div>
              <ul className="ip-chat-list">
                {chat.map((m, i) => (
                  <li key={i} className={`ip-msg ip-msg--${m.who}`} style={{ "--i": i }}>
                    <span className="ip-msg-meta">{m.name} · {m.lang}</span>
                    <p lang={m.lang === "বাংলা" ? "bn" : "en"}>{m.text}</p>
                  </li>
                ))}
              </ul>
              <div className="ip-chat-typing" aria-hidden="true"><i /><i /><i /></div>
            </div>
          )}
        </div>
      </section>

      {/* ================= PROMISE STRIP ================= */}
      {promises.length > 0 && (
        <div className="ip-container">
          <Reveal className="ip-promise">
            {promises.map((p, i) => (
              <div key={`${p.label}-${i}`}>
                <strong>{p.value}</strong>
                <span>{p.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      )}

      {/* ================= WHERE THEY HELP ================= */}
      {helps.length > 0 && (
        <section className="ip-section">
          <div className="ip-container">
            <SectionHead eyebrow={settings.helps_eyebrow} title={settings.helps_title} text={settings.helps_text} />
            <div className="ip-helps">
              {helps.map((h, i) => (
                <Reveal key={`${h.title}-${i}`} className="ip-help" delay={(i % 3) * 0.08}>
                  <span className="ip-help-icon"><Icon name={h.icon} size={26} /></span>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= LANGUAGES ================= */}
      {languages.length > 0 && (
        <section className="ip-section ip-section--soft">
          <div className="ip-container ip-lang-wrap">
            <div className="ip-lang-text">
              <SectionHead eyebrow={settings.lang_eyebrow} title={settings.lang_title} text={settings.lang_text} />
              {langPoints.length > 0 && (
                <ul className="ip-lang-points">
                  {langPoints.map((pt) => (
                    <li key={pt}><Icon name="check" size={16} /> {pt}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="ip-langs">
              {languages.map((l, i) => (
                <Reveal key={`${l.name}-${i}`} className={`ip-lang ${l.main ? "is-main" : ""}`} delay={(i % 3) * 0.06}>
                  <strong lang={l.name === "Bangla" ? "bn" : undefined}>{l.native}</strong>
                  <span>{l.name}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= BOOKING ================= */}
      <section className="ip-section ip-book-wrap" ref={formRef} id="book">
        <div className="ip-container ip-book">
          <div className="ip-book-info">
            <span className="ip-eyebrow ip-eyebrow--light">{settings.book_eyebrow || "Book an interpreter"}</span>
            <h2>{settings.book_title}</h2>
            {settings.book_text && <p>{settings.book_text}</p>}

            <div className="ip-book-summary">
              <span className="ip-book-icon"><Icon name={mode.icon} size={24} /></span>
              <div>
                <small>Your booking</small>
                <strong>{form.from} <Icon name="swap" size={14} /> {form.to}</strong>
                <span>{mode.title} · from ${mode.price} {mode.unit}</span>
              </div>
            </div>

            {bookPoints.length > 0 && (
              <ul className="ip-book-points">
                {bookPoints.map((pt, i) => (
                  <li key={pt}><Icon name={["shield", "users", "siren"][i] || "check"} size={18} /> {pt}</li>
                ))}
              </ul>
            )}

            {CONTACT.phone && (
              <a href={CONTACT.phoneLink} className="ip-book-call">
                <Icon name="phone" size={18} /> {CONTACT.phone}
              </a>
            )}
          </div>

          {sent ? (
            <div className="ip-form ip-form--done" role="status">
              <span className="ip-done-icon"><Icon name="check" size={34} /></span>
              <h3>Booking request sent!</h3>
              <p>
                Thank you, {form.name.split(" ")[0]}. We will confirm your {form.from}–{form.to} interpreter for{" "}
                {form.date} on WhatsApp soon.
              </p>
              <button type="button" className="ip-btn ip-btn--ghost" onClick={() => setSent(false)}>
                Make another booking
              </button>
            </div>
          ) : (
            <form className="ip-form" onSubmit={handleSubmit} noValidate>
              {/* Language pair */}
              <div className={`ip-pair ${errors.to ? "has-error" : ""}`}>
                <label className="ip-field">
                  <span>Patient speaks</span>
                  <select value={form.from} onChange={setField("from")}>
                    {langOptions.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </label>
                <button type="button" className="ip-swap" onClick={swapLang} aria-label="Swap languages">
                  <Icon name="swap" size={18} />
                </button>
                <label className="ip-field">
                  <span>Doctor speaks</span>
                  <select value={form.to} onChange={setField("to")}>
                    {langOptions.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </label>
              </div>
              {errors.to && <em className="ip-pair-error">{errors.to}</em>}

              {/* Mode */}
              {modes.length > 0 && (
                <div className="ip-field ip-field--full">
                  <span>Type of interpreting</span>
                  <div className="ip-mode-pick" role="radiogroup" aria-label="Type of interpreting">
                    {modes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={form.mode === m.id}
                        className={form.mode === m.id ? "is-on" : ""}
                        onClick={() => setForm((f) => ({ ...f, mode: m.id }))}
                      >
                        <Icon name={m.icon} size={17} /> {m.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="ip-fields">
                <label className={`ip-field ${errors.name ? "has-error" : ""}`}>
                  <span>Patient name <i>*</i></span>
                  <input type="text" value={form.name} onChange={setField("name")} placeholder="Full name" autoComplete="name" />
                  {errors.name && <em>{errors.name}</em>}
                </label>
                <label className={`ip-field ${errors.phone ? "has-error" : ""}`}>
                  <span>Phone / WhatsApp <i>*</i></span>
                  <input type="tel" value={form.phone} onChange={setField("phone")} placeholder="+880 1XXX-XXXXXX" autoComplete="tel" />
                  {errors.phone && <em>{errors.phone}</em>}
                </label>
                <label className={`ip-field ${errors.city ? "has-error" : ""}`}>
                  <span>City <i>*</i></span>
                  <select value={form.city} onChange={setField("city")}>
                    <option value="">Select city</option>
                    {cities.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  {errors.city && <em>{errors.city}</em>}
                </label>
                <label className="ip-field">
                  <span>Hospital (optional)</span>
                  <input type="text" value={form.hospital} onChange={setField("hospital")} placeholder="e.g. Apollo Hospitals" />
                </label>
                <label className={`ip-field ${errors.date ? "has-error" : ""}`}>
                  <span>Date <i>*</i></span>
                  <input type="date" min={today()} value={form.date} onChange={setField("date")} />
                  {errors.date && <em>{errors.date}</em>}
                </label>
                <label className="ip-field">
                  <span>How long?</span>
                  <select value={form.duration} onChange={setField("duration")}>
                    {DURATIONS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </label>
                <label className="ip-field ip-field--full">
                  <span>Anything we should know? (optional)</span>
                  <textarea rows="3" value={form.notes} onChange={setField("notes")} placeholder="e.g. appointment time, department, type of treatment" />
                </label>
              </div>

              <label className="ip-check">
                <input type="checkbox" checked={form.female} onChange={setField("female")} />
                <span className="ip-check-box" aria-hidden="true"><Icon name="check" size={14} /></span>
                I would prefer a female interpreter
              </label>

              {errors.submit && <p className="ip-form-note" style={{ color: "#c0392b" }}>{errors.submit}</p>}

              <button type="submit" className="ip-btn ip-btn--full" disabled={sending}>
                {sending ? "Sending…" : <>Request Interpreter <Icon name="arrow" size={18} /></>}
              </button>
              <p className="ip-form-note">No payment now. We confirm the interpreter and price first.</p>
            </form>
          )}
        </div>
      </section>

    </main>
  );
};

export default Interpreter;
