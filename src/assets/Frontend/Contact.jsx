import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../components/api";
import "../../Css/Contact.css";

/* =====================================================
   CONTACT PAGE ("ct-" class) — tomar ager design-i
   Lekha, phone, WhatsApp, email, address, service list ar nicher card
   ashe admin panel theke (Contact Page).
   API na pele nicher FALLBACK dekhay (phone/email/address khali = lukano).
   Form: POST /api/contact/messages -> admin e "Contact messages" e jay.
   ===================================================== */

const FALLBACK = {
  settings: {
    phone: "",
    phone_link: "",
    whatsapp: "",
    whatsapp_link: "",
    email: "",
    address: "",
    hours: ["Sat - Thu: 9:00 AM - 8:00 PM"],
    hero_badge: "Contact Us",
    hero_title: "We're here to help you",
    hero_highlight: "get the right care",
    hero_text: "Have a question about treatment, hospitals, visa, or travel? Send us a message and our team will guide you.",
    info_title: "Get in touch",
    info_text: "Reach us directly or fill in the form. We will get back to you shortly.",
    wa_label: "Chat on WhatsApp",
    form_title: "Send us a message",
    form_text: "Fields marked with * are required.",
    services: [
      "Health Card",
      "Medical Consultation",
      "Tele Consultation",
      "Doctor Appointment",
      "Medical Visa Assistance",
      "Air Ticket",
      "Medical Accommodation",
      "Patient Support Service",
      "Air Ambulance Service",
      "Transport",
      "Training & Development",
      "Other",
    ],
    success_title: "Message sent!",
    success_text: "Thank you for contacting us. Our team will reach out to you very soon.",
  },
  perks: [
    { id: "p1", title: "Quick Response", text: "We reply to every message as soon as possible." },
    { id: "p2", title: "Free Guidance", text: "Get clear advice on hospitals, cost, and next steps." },
    { id: "p3", title: "Fully Confidential", text: "Your medical information stays private and safe." },
  ],
};

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/* "+880 1XXX-XXXXXX" -> "tel:+8801XXXXXXXXX" */
const telLink = (phone) => {
  const digits = String(phone || "").replace(/[^0-9+]/g, "");
  return digits ? `tel:${digits}` : "";
};

/* "+880 1XXX-XXXXXX" -> "https://wa.me/8801XXXXXXXXX" */
const waLink = (phone) => {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  return digits ? `https://wa.me/${digits}` : "";
};

/* API theke lekha ane; na pele FALLBACK */
const useContactData = () => {
  const [data, setData] = useState(FALLBACK);
  const [live, setLive] = useState(false); // API theke ashle true (tokhon form server e jay)

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/contact`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        // Admin e khali rakha lekha = website e lukano, tai API er value-i boshbe
        const settings = { ...FALLBACK.settings, ...d.settings };
        ["hours", "services"].forEach((k) => {
          settings[k] = list(d.settings[k]);
        });
        setData({ settings, perks: list(d.perks) });
        setLive(true);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Contact page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return { data, live };
};

/* ---------------------------- ICONS ---------------------------- */
const base = {
  viewBox: "0 0 24 24",
  width: 20,
  height: 20,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const Icon = ({ name, size }) => {
  const props = size ? { ...base, width: size, height: size } : base;
  switch (name) {
    case "phone":
      return (
        <svg {...props}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      );
    case "mail":
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case "pin":
      return (
        <svg {...props}>
          <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "clock":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "send":
      return (
        <svg {...props}>
          <path d="M21 3L10 14" />
          <path d="M21 3l-7 18-4-7-7-4 18-7z" />
        </svg>
      );
    case "chat":
      return (
        <svg {...props}>
          <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
  }
};

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", direction = "up", delay = 0 }) => {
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
      className={`ct-reveal ct-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`}
      style={{ "--d": `${delay}s` }}
    >
      {children}
    </div>
  );
};

/* ---------------------------- PAGE ---------------------------- */
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,24}$/;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

const emptyForm = { name: "", phone: "", email: "", service: "", message: "", ct_trap: "" };

const Contact = () => {
  const { data, live } = useContactData();
  const { settings: s, perks } = data;

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [sendError, setSendError] = useState("");
  const [sentRef, setSentRef] = useState("");

  const phone = has(s.phone) ? s.phone.trim() : "";
  const phoneLink = has(s.phone_link) ? s.phone_link : telLink(phone);
  const email = has(s.email) ? s.email.trim() : "";
  const address = has(s.address) ? s.address.trim() : "";
  const hours = list(s.hours).filter(has);
  const whatsappLink = has(s.whatsapp_link) ? s.whatsapp_link : waLink(s.whatsapp);
  const services = list(s.services).filter(has);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Please enter your name";
    if (!PHONE_RE.test(form.phone.trim())) er.phone = "Please enter a valid phone number";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = "Please enter a valid email";
    if (form.message.trim().length < MESSAGE_MIN) er.message = `Please write at least ${MESSAGE_MIN} characters`;
    return er;
  };

  const failText = (base) => (phone ? `${base} Please try again or call us at ${phone}.` : `${base} Please try again in a minute.`);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    setSendError("");
    if (Object.keys(er).length) return;

    if (!live) {
      setSendError(failText("We could not send your message right now."));
      setStatus("error");
      return;
    }

    const body = new FormData();
    body.append("name", form.name.trim());
    body.append("phone", form.phone.trim());
    body.append("email", form.email.trim());
    body.append("subject", form.service); // server e "subject" naame save hoy
    body.append("message", form.message.trim());
    body.append("ct_trap", form.ct_trap);

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/contact/messages`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 422 && json.errors) {
        const next = {};
        Object.keys(json.errors).forEach((k) => {
          const key = k === "subject" ? "service" : k;
          if (!next[key]) next[key] = json.errors[k][0];
        });
        setErrors(next);
        setStatus("idle");
        return;
      }
      if (res.status === 429) {
        setSendError("Too many messages. Please wait a minute and try again.");
        setStatus("error");
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setSentRef(json.data && json.data.ref_code ? json.data.ref_code : "");
      setStatus("success");
      setForm(emptyForm);
    } catch (err) {
      setSendError(failText("Something went wrong."));
      setStatus("error");
    }
  };

  const again = () => {
    setStatus("idle");
    setSentRef("");
    setSendError("");
  };

  const showInfoList = phone || email || address || hours.length > 0;

  return (
    <main className="ct-page">
      {/* ================= HERO ================= */}
      <section className="ct-hero">
        <div className="ct-blob ct-blob--one" aria-hidden="true" />
        <div className="ct-blob ct-blob--two" aria-hidden="true" />

        <div className="ct-container ct-hero-inner">
          {has(s.hero_badge) && (
            <span className="ct-badge ct-in" style={{ "--d": "0s" }}>
              {s.hero_badge}
            </span>
          )}
          <h1 className="ct-hero-title ct-in" style={{ "--d": "0.1s" }}>
            {s.hero_title} {has(s.hero_highlight) && <em>{s.hero_highlight}</em>}
          </h1>
          {has(s.hero_text) && (
            <p className="ct-hero-desc ct-in" style={{ "--d": "0.2s" }}>
              {s.hero_text}
            </p>
          )}
        </div>
      </section>

      {/* ================= MAIN CARD ================= */}
      <section className="ct-main">
        <div className="ct-container">
          <div className="ct-card">
            {/* ---- Info panel ---- */}
            <Reveal direction="left" className="ct-info">
              {has(s.info_title) && <h2>{s.info_title}</h2>}
              {has(s.info_text) && <p>{s.info_text}</p>}

              {showInfoList && (
                <ul className="ct-info-list">
                  {phone && (
                    <li>
                      <span className="ct-ico"><Icon name="phone" /></span>
                      <div>
                        <small>Phone</small>
                        <a href={phoneLink}>{phone}</a>
                      </div>
                    </li>
                  )}
                  {email && (
                    <li>
                      <span className="ct-ico"><Icon name="mail" /></span>
                      <div>
                        <small>Email</small>
                        <a href={`mailto:${email}`}>{email}</a>
                      </div>
                    </li>
                  )}
                  {address && (
                    <li>
                      <span className="ct-ico"><Icon name="pin" /></span>
                      <div>
                        <small>Address</small>
                        <span>{address}</span>
                      </div>
                    </li>
                  )}
                  {hours.length > 0 && (
                    <li>
                      <span className="ct-ico"><Icon name="clock" /></span>
                      <div>
                        <small>Working Hours</small>
                        {hours.map((h, i) => (
                          <span key={h}>
                            {i > 0 && <br />}
                            {h}
                          </span>
                        ))}
                      </div>
                    </li>
                  )}
                </ul>
              )}

              {whatsappLink && has(s.wa_label) && (
                <a href={whatsappLink} target="_blank" rel="noreferrer" className="ct-wa">
                  <Icon name="chat" /> {s.wa_label}
                </a>
              )}

              <span className="ct-ring ct-ring--one" aria-hidden="true" />
              <span className="ct-ring ct-ring--two" aria-hidden="true" />
            </Reveal>

            {/* ---- Form ---- */}
            <Reveal direction="right" className="ct-form-wrap">
              {status === "success" ? (
                <div className="ct-success" role="status">
                  <span className="ct-success-icon"><Icon name="check" size={34} /></span>
                  <h3>{has(s.success_title) ? s.success_title : "Message sent!"}</h3>
                  {has(s.success_text) && <p>{s.success_text}</p>}
                  {sentRef && (
                    <p>
                      Reference: <b>{sentRef}</b>
                    </p>
                  )}
                  <button type="button" className="ct-btn" onClick={again}>
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  {has(s.form_title) && <h2>{s.form_title}</h2>}
                  {has(s.form_text) && <p className="ct-form-sub">{s.form_text}</p>}

                  {/* Bot dhorar lukano field: manush dekhe na */}
                  <input
                    type="text"
                    name="ct_trap"
                    value={form.ct_trap}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
                  />

                  <div className="ct-row">
                    <div className={`ct-field ${errors.name ? "has-error" : ""}`}>
                      <label htmlFor="ct-name">Full Name *</label>
                      <input
                        id="ct-name"
                        name="name"
                        type="text"
                        maxLength={80}
                        placeholder="Your full name"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                      />
                      {errors.name && <span className="ct-error">{errors.name}</span>}
                    </div>

                    <div className={`ct-field ${errors.phone ? "has-error" : ""}`}>
                      <label htmlFor="ct-phone">Phone *</label>
                      <input
                        id="ct-phone"
                        name="phone"
                        type="tel"
                        maxLength={30}
                        placeholder="+880 1XXX-XXXXXX"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={handleChange}
                      />
                      {errors.phone && <span className="ct-error">{errors.phone}</span>}
                    </div>
                  </div>

                  <div className="ct-row">
                    <div className={`ct-field ${errors.email ? "has-error" : ""}`}>
                      <label htmlFor="ct-email">Email</label>
                      <input
                        id="ct-email"
                        name="email"
                        type="email"
                        maxLength={120}
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange}
                      />
                      {errors.email && <span className="ct-error">{errors.email}</span>}
                    </div>

                    {services.length > 0 && (
                      <div className={`ct-field ${errors.service ? "has-error" : ""}`}>
                        <label htmlFor="ct-service">Service</label>
                        <select id="ct-service" name="service" value={form.service} onChange={handleChange}>
                          <option value="">Select a service</option>
                          {services.map((x) => (
                            <option key={x} value={x}>
                              {x}
                            </option>
                          ))}
                        </select>
                        {errors.service && <span className="ct-error">{errors.service}</span>}
                      </div>
                    )}
                  </div>

                  <div className={`ct-field ${errors.message ? "has-error" : ""}`}>
                    <label htmlFor="ct-message">Message *</label>
                    <textarea
                      id="ct-message"
                      name="message"
                      rows="5"
                      maxLength={MESSAGE_MAX}
                      placeholder="Tell us about your condition or what you need help with"
                      value={form.message}
                      onChange={handleChange}
                    />
                    {errors.message && <span className="ct-error">{errors.message}</span>}
                  </div>

                  {status === "error" && sendError && (
                    <p className="ct-alert" role="alert">
                      {sendError}
                    </p>
                  )}

                  <button type="submit" className="ct-btn ct-btn--block" disabled={status === "sending"}>
                    {status === "sending" ? (
                      <>
                        <span className="ct-spinner" aria-hidden="true" /> Sending...
                      </>
                    ) : (
                      <>
                        Send Message <Icon name="send" size={16} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= PERKS ================= */}
      {perks.length > 0 && (
        <section className="ct-perks">
          <div className="ct-container ct-perks-grid">
            {perks.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.1} className="ct-perk">
                <span className="ct-perk-tick"><Icon name="check" size={16} /></span>
                <div>
                  <h3>{p.title}</h3>
                  {has(p.text) && <p>{p.text}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default Contact;