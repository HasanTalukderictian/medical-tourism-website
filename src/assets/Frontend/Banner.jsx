import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Banner.css";
import { API_URL } from "../../components/api";

// API te kono slide na thakle ba server bondho thakle ei chobi gula dekhabe
import bg1 from "../Image/Banner/imagebanner1.jpg.jpg";
import bg2 from "../Image/Banner/banner2.jpg.jpg";
import bg3 from "../Image/Banner/banner3.jpg.jpg";

/* =====================================================
   WEBSITE HOME BANNER
   Shob data ashe: GET /api/banner  (Admin > Home Page > Banner Slider theke)
   Server na pele nicher FALLBACK data dekhay, tai page kokhono faka thake na.
   ===================================================== */

const FALLBACK = {
  slides: [
    { id: "f1", image_url: bg1, alt_text: "" },
    { id: "f2", image_url: bg2, alt_text: "" },
    { id: "f3", image_url: bg3, alt_text: "" },
  ],
  settings: {
    tag_text: "Akashbari Medical Tourism",
    title: "Saving lives by",
    typed_words: ["EMPOWERING PEOPLE", "CONNECTING HOSPITALS", "CARING ACROSS BORDERS"],
    description:
      "We create a shared space for patients, doctors, and hospitals, providing quality, accessible, and affordable medical care across the globe.",
    trust_points: ["Free medical opinion", "Visa & travel support", "Bangla-speaking team"],
    buttons: [
      { label: "Explore Packages", url: "/packages", style: "green" },
      { label: "Plan Your Treatment", url: "/plan/treatment", style: "green" },
      { label: "Contact Us", url: "/contact", style: "glass" },
    ],
    stats: [
      { value: "40+", label: "Partner hospitals" },
      { value: "6", label: "Countries" },
      { value: "24/7", label: "Patient support" },
    ],
    slide_interval: 5000,
    contact: {
      address: "House 43, Road 7, Block G, Banani Dhaka 1213",
      map_link: "https://maps.google.com/?q=House+43,+Road+7,+Block+G,+Banani,+Dhaka+1213",
      email: "medicalservice.akbh@gmail.com",
      phones: ["+8801335-075563", "+8801335-146058"],
    },
  },
};

/* Server er data te kono field faka/bhul thakle fallback theke ney */
const list = (v, fb) => (Array.isArray(v) ? v : fb);

const normalize = (data) => {
  const d = data || {};
  const s = d.settings || {};
  const fb = FALLBACK.settings;
  const c = s.contact || {};
  const slides = list(d.slides, []).filter((x) => x && x.image_url);

  return {
    slides: slides.length ? slides : FALLBACK.slides,
    settings: {
      tag_text: s.tag_text || "",
      title: s.title || fb.title,
      typed_words: list(s.typed_words, []).length ? s.typed_words : fb.typed_words,
      description: s.description || "",
      trust_points: list(s.trust_points, []),
      buttons: list(s.buttons, []).filter((b) => b && b.label && b.url),
      stats: list(s.stats, []).filter((x) => x && x.value),
      slide_interval: Math.min(Math.max(Number(s.slide_interval) || 5000, 3000), 20000),
      contact: {
        address: c.address || "",
        map_link: c.map_link || "",
        email: c.email || "",
        phones: list(c.phones, []),
      },
    },
  };
};

/* ---------------------------- ICONS ---------------------------- */
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const Icon = ({ name, size = 20 }) => {
  const p = { ...base, width: size, height: size };
  switch (name) {
    case "pin":
      return <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "mail":
      return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>;
    case "phone":
      return <svg {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>;
    case "arrow":
      return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "left":
      return <svg {...p}><path d="M15 6l-6 6 6 6" /></svg>;
    case "right":
      return <svg {...p}><path d="M9 6l6 6-6 6" /></svg>;
    case "cross":
      return <svg {...p}><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg>;
    default:
      return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
  }
};

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------- Typing effect ------------------- */
const Typewriter = ({ words }) => {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    // Reduced motion hole shudhu prothom word, typing chara
    if (reducedMotion()) {
      setText(words[0]);
      return undefined;
    }
    const word = words[index % words.length];
    let delay = deleting ? 45 : 90;
    if (!deleting && text === word) delay = 1800; // puro lekha hole ektu thame
    if (deleting && text === "") delay = 300;

    const t = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => i + 1);
      } else {
        setText(word.slice(0, text.length + (deleting ? -1 : 1)));
      }
    }, delay);
    return () => clearTimeout(t);
  }, [text, deleting, index, words]);

  return (
    <span className="bn-typed">
      {/* Screen reader puro lekha pore */}
      <span className="bn-sr">{words[0]}</span>
      <span aria-hidden="true">{text}</span>
      <span className="bn-cursor" aria-hidden="true" />
    </span>
  );
};

/* "/packages" hole Link, "https://..." hole notun tab e */
const BannerButton = ({ button }) => {
  const glass = button.style === "glass";
  const className = `bn-btn ${glass ? "bn-btn--glass" : "bn-btn--green"}`;
  const inner = (
    <>
      {button.label} {!glass && <Icon name="arrow" size={17} />}
    </>
  );

  if (/^https?:\/\//i.test(button.url)) {
    return (
      <a href={button.url} className={className} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link to={button.url} className={className}>
      {inner}
    </Link>
  );
};

/* ---------------------------- BANNER ---------------------------- */
const Banner = () => {
  const [data, setData] = useState(() => normalize(FALLBACK));
  const [ready, setReady] = useState(false);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const { slides, settings } = data;
  const contact = settings.contact;
  const SLIDE_TIME = settings.slide_interval;

  /* ---------- API theke data ---------- */
  useEffect(() => {
    const ctrl = new AbortController();
    // Server dhire hole 2.5 sec por fallback dekhiye dey (page faka thakbe na)
    const giveUp = setTimeout(() => setReady(true), 2500);

    fetch(`${API_URL}/banner`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json) => {
        setData(normalize(json && json.data));
        setCurrent(0);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Banner API load hoy ni, default data dekhacchi:", err.message);
      })
      .finally(() => {
        clearTimeout(giveUp);
        if (!ctrl.signal.aborted) setReady(true);
      });

    return () => {
      clearTimeout(giveUp);
      ctrl.abort();
    };
  }, []);

  /* Notun chobi gula age theke load kore rakhe (slide bodlale jhilik dey na) */
  useEffect(() => {
    slides.forEach((s) => {
      const img = new Image();
      img.src = s.image_url;
    });
  }, [slides]);

  const go = useCallback((i) => setCurrent((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    const timer = setInterval(() => setCurrent((prev) => (prev + 1) % slides.length), SLIDE_TIME);
    return () => clearInterval(timer);
  }, [paused, current, slides.length, SLIDE_TIME]);

  // Typewriter notun word pele abar shuru theke
  const words = settings.typed_words;
  const wordsKey = useMemo(() => words.join("|"), [words]);

  // Kon kon contact card dekhabe (faka gula lukay)
  const cardCount = (contact.address ? 1 : 0) + (contact.email ? 1 : 0) + (contact.phones.length ? 1 : 0);

  return (
    <section
      className={`bn ${ready ? "is-ready" : ""}`}
      aria-label={settings.tag_text || "Home banner"}
      aria-busy={!ready}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ===== Background slideshow ===== */}
      <div className="bn-slides" aria-hidden="true">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className={`bn-slide ${i === current ? "is-active" : ""}`}
            style={{ backgroundImage: `url("${s.image_url}")` }}
          />
        ))}
      </div>
      <div className="bn-overlay" aria-hidden="true" />

      {/* ===== Content ===== */}
      <div className="bn-wrap bn-main">
        <div className="bn-content">
          {settings.tag_text && (
            <span className="bn-tag bn-in" style={{ "--d": "0s" }}>
              <Icon name="cross" size={14} /> {settings.tag_text}
            </span>
          )}

          <h1 className="bn-title bn-in" style={{ "--d": "0.1s" }}>
            {settings.title}
            <br />
            <Typewriter key={wordsKey} words={words} />
          </h1>

          {settings.description && (
            <p className="bn-text bn-in" style={{ "--d": "0.2s" }}>
              {settings.description}
            </p>
          )}

          {settings.trust_points.length > 0 && (
            <ul className="bn-trust bn-in" style={{ "--d": "0.3s" }}>
              {settings.trust_points.map((t) => (
                <li key={t}>
                  <span><Icon name="check" size={12} /></span> {t}
                </li>
              ))}
            </ul>
          )}

          {settings.buttons.length > 0 && (
            <div className="bn-buttons bn-in" style={{ "--d": "0.4s" }}>
              {settings.buttons.map((b, i) => (
                <BannerButton key={`${b.label}-${i}`} button={b} />
              ))}
            </div>
          )}
        </div>

        {/* Stats + slider controls (dan pashe) */}
        <div className="bn-side bn-in" style={{ "--d": "0.5s" }}>
          {settings.stats.length > 0 && (
            <ul className="bn-stats">
              {settings.stats.map((s, i) => (
                <li key={`${s.label}-${i}`}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
          )}

          {slides.length > 1 && (
            <div className="bn-controls">
              <button type="button" className="bn-arrow" aria-label="Previous slide" onClick={() => go(current - 1)}>
                <Icon name="left" size={18} />
              </button>
              <div className="bn-dots" role="group" aria-label="Choose slide">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={s.alt_text ? `Slide ${i + 1}: ${s.alt_text}` : `Slide ${i + 1}`}
                    aria-current={i === current}
                    className={`bn-dot ${i === current ? "is-active" : ""} ${paused ? "is-paused" : ""}`}
                    style={{ "--t": `${SLIDE_TIME}ms` }}
                    onClick={() => go(i)}
                  >
                    <i />
                  </button>
                ))}
              </div>
              <button type="button" className="bn-arrow" aria-label="Next slide" onClick={() => go(current + 1)}>
                <Icon name="right" size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ===== Info cards ===== */}
      {cardCount > 0 && (
        <div className="bn-wrap">
          <div className={`bn-cards bn-cards--${cardCount}`}>
            {contact.address &&
              (contact.map_link ? (
                <a href={contact.map_link} target="_blank" rel="noopener noreferrer" className="bn-card bn-card--green">
                  <span className="bn-card-icon"><Icon name="pin" size={22} /></span>
                  <span className="bn-card-body">
                    <small>Our Location</small>
                    <strong>{contact.address}</strong>
                  </span>
                  <span className="bn-card-go" aria-hidden="true"><Icon name="arrow" size={16} /></span>
                </a>
              ) : (
                <div className="bn-card bn-card--green">
                  <span className="bn-card-icon"><Icon name="pin" size={22} /></span>
                  <span className="bn-card-body">
                    <small>Our Location</small>
                    <strong>{contact.address}</strong>
                  </span>
                </div>
              ))}

            {contact.email && (
              <a href={`mailto:${contact.email}`} className="bn-card bn-card--orange">
                <span className="bn-card-icon"><Icon name="mail" size={22} /></span>
                <span className="bn-card-body">
                  <small>Any Inquiries?</small>
                  {/* @ er por line bhangte pare, majhkhane na */}
                  <strong className="bn-email">
                    {contact.email.split("@")[0]}@<wbr />
                    {contact.email.split("@")[1]}
                  </strong>
                </span>
                <span className="bn-card-go" aria-hidden="true"><Icon name="arrow" size={16} /></span>
              </a>
            )}

            {contact.phones.length > 0 && (
              <div className="bn-card bn-card--white">
                <span className="bn-card-icon"><Icon name="phone" size={22} /></span>
                <span className="bn-card-body">
                  <small>
                    <span className="bn-live" aria-hidden="true" /> Emergency Call (24/7)
                  </small>
                  {contact.phones.map((p) => (
                    <a key={p} href={`tel:${p.replace(/[^\d+]/g, "")}`}>{p}</a>
                  ))}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Banner;