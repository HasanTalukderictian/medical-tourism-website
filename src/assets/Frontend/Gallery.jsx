import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Gallery.css";
import { API_URL } from "../../components/api";

import image from "../Image/Banner/banner2.jpg.jpg";
import image1 from "../Image/Banner/imagebanner1.jpg.jpg";
import image2 from "../Image/Banner/banner3.jpg.jpg";
import image3 from "../Image/team/Team.jfif";
import image4 from "../Image/Offer/image10.jpeg";
import image5 from "../Image/Offer/image1.jpeg";
import image6 from "../Image/Offer/image11.jpeg";
import image7 from "../Image/Offer/image12.jpeg";

/* =====================================================================
   GALLERY PAGE
   ---------------------------------------------------------------------
   - Data ashe admin panel (Media > Gallery) theke: GET /api/gallery
   - Server bondho thakle ba error hole nicher FALLBACK (nijer photo) dekhay.
   - Admin e kono photo na thakle "No photos yet" dekhay.
   ===================================================================== */
const FALLBACK = {
  settings: {
    hero_badge: "Gallery",
    hero_title: "Moments of",
    hero_highlight: "care & trust",
    hero_text: "A look at our work, our partner hospitals, and the patient journeys we are proud to support.",
    cta_title: "Ready to start your treatment journey?",
    cta_text: "Talk to our team and get clear guidance on hospitals, cost, and next steps.",
    cta_btn_label: "Contact Us",
    cta_btn_link: "/contact",
  },
  categories: ["Hospitals", "Patient Care", "Events"],
  photos: [
    { id: 1, src: image, title: "World-class medical facilities", category: "Hospitals" },
    { id: 2, src: image1, title: "Guided care at every step", category: "Patient Care" },
    { id: 3, src: image2, title: "Our team in action", category: "Events" },
    { id: 4, src: image3, title: "Our team in action", category: "Events" },
    { id: 5, src: image4, title: "Our team in action", category: "Events" },
    { id: 6, src: image5, title: "Our team in action", category: "Events" },
    { id: 7, src: image6, title: "Our team in action", category: "Events" },
    { id: 8, src: image7, title: "Our team in action", category: "Events" },
  ],
};

/* ---------------------------- ICONS ---------------------------- */
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const ZoomIcon = () => (
  <svg {...base} width="20" height="20">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />
  </svg>
);

const CloseIcon = () => (
  <svg {...base} width="22" height="22">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const PrevIcon = () => (
  <svg {...base} width="22" height="22">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

const NextIcon = () => (
  <svg {...base} width="22" height="22">
    <path d="M9 5l7 7-7 7" />
  </svg>
);

const ArrowIcon = () => (
  <svg {...base} width="14" height="14">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

/* ------------------- Helpers ------------------- */
const hasText = (v) => typeof v === "string" && v.trim() !== "";

/* Button: "/..." React Router, "https://..." notun tab, baki (#, mailto, tel) shadharon link */
const SmartLink = ({ to, className, children }) => {
  const link = to.trim();
  if (link.charAt(0) === "/") {
    return (
      <Link to={link} className={className}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(link);
  return (
    <a href={link} className={className} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  );
};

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
      { threshold: 0.1 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`gl-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </div>
  );
};

/* API theke data ane; na pele FALLBACK */
const useGalleryData = () => {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/gallery`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        setData({
          settings: { ...FALLBACK.settings, ...d.settings },
          categories: Array.isArray(d.categories) ? d.categories.map((c) => c.name) : [],
          photos: Array.isArray(d.photos)
            ? d.photos
                .filter((p) => p.image_url)
                .map((p) => ({ id: p.id, src: p.image_url, title: p.title, category: p.category || "", width: p.width, height: p.height }))
            : [],
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Gallery page: API theke data pawa jayni, demo photo dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return data;
};

/* ---------------------------- PAGE ---------------------------- */
const Gallery = () => {
  const { settings: s, categories: cats, photos } = useGalleryData();
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState(null); // lightbox e kon photo khola (index)
  const closeBtnRef = useRef(null);
  const touchStartX = useRef(null);

  const categories = ["All"].concat(cats);

  // Data bodlale (API ashle) bachai kora category na thakle "All" e fire jay
  useEffect(() => {
    if (category !== "All" && cats.indexOf(category) === -1) setCategory("All");
    setActive(null);
  }, [cats, category]);

  const filtered = category === "All" ? photos : photos.filter((p) => p.category === category);

  const close = useCallback(() => setActive(null), []);
  const prev = useCallback(() => setActive((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length)), [filtered.length]);
  const next = useCallback(() => setActive((i) => (i === null ? i : (i + 1) % filtered.length)), [filtered.length]);

  // Keyboard: Esc, Left, Right
  useEffect(() => {
    if (active === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, close, prev, next]);

  // Lightbox khola thakle background scroll bondho + close button e focus
  const isOpen = active !== null;
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (closeBtnRef.current) closeBtnRef.current.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) (diff > 0 ? prev : next)();
    touchStartX.current = null;
  };

  const current = active !== null ? filtered[active] : null;
  const ctaButton = hasText(s.cta_btn_label) && hasText(s.cta_btn_link);
  const showCta = hasText(s.cta_title) || hasText(s.cta_text) || ctaButton;

  return (
    <main className="gl-page">
      {/* ================= HERO ================= */}
      <section className="gl-hero">
        <div className="gl-blob gl-blob--one" aria-hidden="true" />
        <div className="gl-blob gl-blob--two" aria-hidden="true" />

        <div className="gl-container gl-hero-inner">
          {hasText(s.hero_badge) && (
            <span className="gl-badge gl-in" style={{ "--d": "0s" }}>
              {s.hero_badge}
            </span>
          )}
          <h1 className="gl-hero-title gl-in" style={{ "--d": "0.1s" }}>
            {s.hero_title}
            {hasText(s.hero_highlight) && (
              <>
                {" "}
                <em>{s.hero_highlight}</em>
              </>
            )}
          </h1>
          {hasText(s.hero_text) && (
            <p className="gl-hero-desc gl-in" style={{ "--d": "0.2s" }}>
              {s.hero_text}
            </p>
          )}
        </div>
      </section>

      {/* ================= GALLERY ================= */}
      <section className="gl-section">
        <div className="gl-container">
          {cats.length > 1 && (
            <div className="gl-chips" role="tablist" aria-label="Gallery categories">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={category === c}
                  className={`gl-chip ${category === c ? "is-active" : ""}`}
                  onClick={() => {
                    setCategory(c);
                    setActive(null);
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="gl-grid" key={category}>
              {filtered.map((photo, i) => (
                <Reveal key={photo.id} delay={Math.min(i, 5) * 0.08} className="gl-item">
                  <button type="button" className="gl-tile" onClick={() => setActive(i)} aria-label={`Open photo: ${photo.title}`}>
                    <img src={photo.src} alt={photo.title} loading="lazy" />
                    <span className="gl-overlay">
                      <span className="gl-zoom">
                        <ZoomIcon />
                      </span>
                      <span className="gl-caption">
                        {hasText(photo.category) && <small>{photo.category}</small>}
                        <strong>{photo.title}</strong>
                      </span>
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="gl-empty">{photos.length === 0 ? "No photos yet. Please check back soon." : "No photos in this category yet."}</p>
          )}
        </div>
      </section>

      {/* ================= CTA ================= */}
      {showCta && (
        <section className="gl-cta-wrap">
          <div className="gl-container">
            <Reveal className="gl-cta">
              <div>
                {hasText(s.cta_title) && <h2>{s.cta_title}</h2>}
                {hasText(s.cta_text) && <p>{s.cta_text}</p>}
              </div>
              {ctaButton && (
                <SmartLink to={s.cta_btn_link} className="gl-btn">
                  {s.cta_btn_label} <ArrowIcon />
                </SmartLink>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= LIGHTBOX ================= */}
      {current && (
        <div
          className="gl-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={close}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button ref={closeBtnRef} type="button" className="gl-lb-btn gl-lb-close" aria-label="Close" onClick={close}>
            <CloseIcon />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                className="gl-lb-btn gl-lb-prev"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
              >
                <PrevIcon />
              </button>
              <button
                type="button"
                className="gl-lb-btn gl-lb-next"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
              >
                <NextIcon />
              </button>
            </>
          )}

          <figure className="gl-lb-figure" onClick={(e) => e.stopPropagation()}>
            <img key={current.id} src={current.src} alt={current.title} />
            <figcaption>
              <span>{current.title}</span>
              <em>
                {active + 1} / {filtered.length}
              </em>
            </figcaption>
          </figure>
        </div>
      )}
    </main>
  );
};

export default Gallery;
