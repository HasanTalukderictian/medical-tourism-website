import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Packages.css";
import { API_URL } from "../../components/api";

// Admin e chobi upload na kora thakle ei local chobi gula dekhabe (slug diye mil kore)
import imgCardiology from "../Image/Offer/image9.jpeg";
import imgOncology from "../Image/Offer/image10.jpeg";
import imgOrtho from "../Image/Offer/image11.jpeg";
import imgNeurology from "../Image/Offer/image12.jpeg";
import imgOphthalmology from "../Image/Offer/image13.jpeg";
import imgFertility from "../Image/Offer/image14.jpeg";

/* =====================================================
   WEBSITE > HOME > TREATMENT PACKAGES
   Shob data ashe: GET /api/home-packages  (Admin > Home Page > Home Packages theke)
   Server na pele nicher FALLBACK dekhay, tai section kokhono faka thake na.
   ===================================================== */

/* slug -> local chobi (Laravel seeder er slug er sathe mil) */
const LOCAL_IMAGES = {
  cardiology: imgCardiology,
  oncology: imgOncology,
  orthopaedics: imgOrtho,
  neurology: imgNeurology,
  ophthalmology: imgOphthalmology,
  fertility: imgFertility,
};

const FALLBACK_SETTINGS = {
  label: "Medical Packages",
  heading: "Our",
  highlight: "Treatment Packages",
  subtitle: "Compare our treatment packages and pricing, structured to match your medical needs and budget.",
  note: "Costs are estimates. The final price depends on your medical reports and the hospital you choose.",
  button_label: "View All Packages",
  button_link: "/packages",
  quote_link: "/services/medical-consultation",
};

const FALLBACK_PACKAGES = [
  { slug: "cardiology", title: "Cardiology", icon: "heart", link: "/packages/cardiac-care", is_popular: true,
    items: ["Bypass Surgery", "Angioplasty", "Valve Replacement", "ECG & Echo"] },
  { slug: "oncology", title: "Oncology", icon: "ribbon", link: "/packages/cancer-treatment",
    items: ["Chemotherapy", "Radiation Therapy", "Bone Marrow Transplant", "Tumor Surgery"] },
  { slug: "orthopaedics", title: "Orthopaedics", icon: "bone", link: "/packages/knee-replacement",
    items: ["Knee Replacement", "Hip Replacement", "Spine Surgery", "Sports Injury"] },
  { slug: "neurology", title: "Neurology", icon: "brain", link: null,
    items: ["Brain Tumour Surgery", "Epilepsy Treatment", "Stroke Rehab", "Parkinson's Care"] },
  { slug: "ophthalmology", title: "Ophthalmology", icon: "eye", link: null,
    items: ["LASIK Surgery", "Cataract Surgery", "Retina Treatment", "Glaucoma Care"] },
  { slug: "fertility", title: "Fertility & IVF", icon: "female", link: "/packages/ivf-fertility",
    items: ["IVF Treatment", "IUI", "Egg Freezing", "Surrogacy Support"] },
];

/* Server er card ke website er card banay. Chobi na thakle local chobi. */
const toCard = (p) => ({
  id: p.slug || String(p.id),
  title: p.title || "",
  icon: p.icon || "heart",
  image: p.image_url || LOCAL_IMAGES[p.slug] || "",
  items: Array.isArray(p.items) ? p.items : [],
  link: p.link || null,
  popular: !!p.is_popular,
});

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
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  ribbon: <><path d="M12 3a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4z" /><path d="M10 13l-4 8 3-1 1.5 2.5L13 15M14 13l4 8-3-1-1.5 2.5L11 15" /></>,
  bone: <path d="M7 4a2.5 2.5 0 0 0-2.4 3.2A2.5 2.5 0 1 0 7.8 10L14 16.2a2.5 2.5 0 1 0 2.8 3.2A2.5 2.5 0 1 0 20 16.6 2.5 2.5 0 1 0 16.2 14L10 7.8A2.5 2.5 0 0 0 7 4z" />,
  brain: <><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  female: <><circle cx="12" cy="9" r="5" /><path d="M12 14v7M9 18h6" /></>,
  tooth: <path d="M8 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.5 1 6 2.5 6s1.8-4 3.5-4 2 4 3.5 4 2.1-3.5 2.5-6c.5-3 2-4.5 2-7.5C20 5 18.5 3 16 3c-1.8 0-2.6 1-4 1S9.8 3 8 3z" />,
  kidney: <><path d="M9 4C5.5 4 4 7.5 4 11s1.5 8 5 8c2 0 3-1.5 3-3.5 0-1.6-1.5-2.3-1.5-4s1.5-2.3 1.5-4C12 5.5 11 4 9 4z" /><path d="M15 4c3.5 0 5 3.5 5 7s-1.5 8-5 8" /><path d="M12 11.5h3" /></>,
  lungs: <><path d="M12 4v8M12 10l-3 2M12 10l3 2" /><path d="M8.5 7C6 7 4 11 4 15.5 4 18 5 20 7 20c2 0 2.5-1.5 2.5-3.5V8.5C9.5 7.6 9.1 7 8.5 7zM15.5 7C18 7 20 11 20 15.5c0 2.5-1 4.5-3 4.5s-2.5-1.5-2.5-3.5V8.5c0-.9.4-1.5 1-1.5z" /></>,
  baby: <><circle cx="12" cy="12" r="8.5" /><path d="M9 11h.01M15 11h.01M9.5 15a3.5 3.5 0 0 0 5 0" /><path d="M12 3.5c-1 1.3-1 2.5 0 3.5" /></>,
  stomach: <path d="M9 3v4c0 1.5-1 2-2.5 2.5C4.5 10.2 4 12 4 14c0 4 3 7 7.5 7 4 0 8.5-2.5 8.5-7 0-2.5-1.5-4-3.5-4-1.8 0-2.5 1.3-4 1.3-1.2 0-1.5-.8-1.5-2.3V3" />,
  stetho: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* "/packages/..." hole Link, "https://..." hole notun tab e */
const SmartLink = ({ to, children, ...rest }) =>
  /^https?:\/\//i.test(to) ? (
    <a href={to} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ) : (
    <Link to={to} {...rest}>
      {children}
    </Link>
  );

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", delay = 0, as: Tag = "div" }) => {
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
    <Tag ref={ref} className={`hpk-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </Tag>
  );
};

/* Image load na hole placeholder (admin e chobi bodlale abar try kore) */
const Pic = ({ src, alt }) => {
  const [failed, setFailed] = useState(!src);
  useEffect(() => {
    setFailed(!src);
  }, [src]);
  return failed ? (
    <div className="hpk-img-empty"><Icon name="image" size={38} /></div>
  ) : (
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
  );
};

/* ---------------------------- SECTION ---------------------------- */
const Packages = () => {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [packages, setPackages] = useState(() => FALLBACK_PACKAGES.map(toCard));

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/home-packages`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json) => {
        const data = (json && json.data) || {};
        const s = data.settings || {};
        setSettings({
          label: s.label || "",
          heading: s.heading || FALLBACK_SETTINGS.heading,
          highlight: s.highlight || "",
          subtitle: s.subtitle || "",
          note: s.note || "",
          button_label: s.button_label || "",
          button_link: s.button_link || "",
          quote_link: s.quote_link || FALLBACK_SETTINGS.quote_link,
        });
        if (Array.isArray(data.packages)) setPackages(data.packages.map(toCard));
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Packages API load hoy ni, default data dekhacchi:", err.message);
      });

    return () => ctrl.abort();
  }, []);

  // Admin shob card off kore dile section ta lukiye jay
  if (!packages.length) return null;

  const QUOTE_LINK = settings.quote_link;
  const showFoot = settings.note || (settings.button_label && settings.button_link);

  return (
    <section className="hpk">
      <div className="hpk-wrap">
        {/* Heading */}
        <Reveal className="hpk-head">
          {settings.label && <span className="hpk-label">{settings.label}</span>}
          <h2 className="hpk-title">
            {settings.heading} {settings.highlight && <span>{settings.highlight}</span>}
          </h2>
          {settings.subtitle && <p className="hpk-sub">{settings.subtitle}</p>}
        </Reveal>

        {/* Cards */}
        <div className="hpk-grid">
          {packages.map((p, i) => {
            const to = p.link || QUOTE_LINK;
            return (
              <Reveal as="article" key={p.id} delay={(i % 3) * 0.1} className={`hpk-card ${p.popular ? "is-popular" : ""}`}>
                <SmartLink to={to} className="hpk-media" tabIndex={-1} aria-hidden="true">
                  <Pic src={p.image} alt="" />
                  {p.popular && <span className="hpk-badge">Most Popular</span>}
                </SmartLink>

                <div className="hpk-body">
                  <div className="hpk-card-head">
                    <span className="hpk-icon"><Icon name={p.icon} size={24} /></span>
                    <div>
                      <h3>
                        <SmartLink to={to}>{p.title}</SmartLink>
                      </h3>
                      <small>
                        {p.items.length} {p.items.length === 1 ? "treatment" : "treatments"} included
                      </small>
                    </div>
                  </div>

                  <ul className="hpk-list">
                    {p.items.map((item) => (
                      <li key={item}>
                        <span><Icon name="check" size={12} /></span>
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="hpk-actions">
                    <SmartLink to={to} className="hpk-btn">
                      {p.link ? "View Details" : "Get Quote"} <Icon name="arrow" size={16} />
                    </SmartLink>
                    <SmartLink to={QUOTE_LINK} className="hpk-btn hpk-btn--soft">
                      Free Quote
                    </SmartLink>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Bottom */}
        {showFoot && (
          <Reveal className="hpk-foot">
            {settings.note && (
              <p className="hpk-note">
                <Icon name="info" size={16} /> {settings.note}
              </p>
            )}
            {settings.button_label && settings.button_link && (
              <SmartLink to={settings.button_link} className="hpk-btn hpk-btn--lg">
                {settings.button_label} <Icon name="arrow" size={17} />
              </SmartLink>
            )}
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default Packages;
