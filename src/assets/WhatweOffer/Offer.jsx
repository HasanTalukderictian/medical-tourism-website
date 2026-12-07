import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Offer.css";
import { API_URL } from "../../components/api";

// Admin e chobi upload na kora thakle ei local chobi gula dekhabe (slug diye mil kore)
import imgConsultation from "../Image/Offer/image1.jpeg";
import imgTourism from "../Image/Offer/image2.jpeg";
import imgAmbulance from "../Image/Offer/image3.jpeg";
import imgAccommodation from "../Image/Offer/image4.jpeg";
import imgSupport from "../Image/Offer/image5.jpeg";
import imgInterpreter from "../Image/Offer/image6.jpeg";
import imgTele from "../Image/Offer/image7.jpeg";
import imgTransport from "../Image/Offer/image8.jpeg";
import pickdrop from "../Image/Offer/car.jfif";
import hotel from "../Image/Offer/Hotel.jfif";
import Appointment from "../Image/Offer/Appoint.jfif";
import guide from "../Image/Offer/guide.png";

/* =====================================================
   WEBSITE > HOME > WHAT WE OFFER
   Shob data ashe: GET /api/offers  (Admin > Home Page > Offer theke)
   Server na pele nicher FALLBACK dekhay, tai section kokhono faka thake na.
   ===================================================== */

/* slug -> local chobi (Laravel seeder er slug er sathe mil) */
const LOCAL_IMAGES = {
  "medical-consultation": imgConsultation,
  "medical-tourism": imgTourism,
  "air-ambulance-service": imgAmbulance,
  "hospitalizations-ipd": imgAccommodation,
  "patient-support-service": imgSupport,
  "interpreter-service": imgInterpreter,
  "tele-consultation": imgTele,
  transport: imgTransport,
  "local-guide": guide,
  "pick-and-drop": pickdrop,
  hotel: hotel,
  "doctor-appointment": Appointment,
};

const FALLBACK_SETTINGS = {
  label: "Our Services",
  heading: "What We",
  highlight: "Offer",
  subtitle: "From the first medical opinion to your journey home, we take care of every step of your treatment abroad.",
};

const FALLBACK_OFFERS = [
  { slug: "medical-consultation", title: "Medical Consultation", icon: "stetho", link: "/services/medical-consultation",
    text: "Connect with leading international specialists for expert second opinions, diagnostic reviews, and comprehensive treatment planning tailored to your condition." },
  { slug: "medical-tourism", title: "Medical Tourism", icon: "globe", link: "/hospitals",
    text: "Along with international treatment assistance, we also provide support for visa assistance, Air Ticket Reservation, pick-up and drop-off, and other travel-related services for patients & their attendants." },
  { slug: "air-ambulance-service", title: "Air Ambulance Service", icon: "plane", link: "/services/air-ambulance-service",
    text: "Emergency air ambulance flight coordination equipped with advanced ICU setups and qualified medical crew for critical patient transfers across borders." },
  { slug: "hospitalizations-ipd", title: "Hospitalizations (IPD)", icon: "home", link: "/services/medical-accommodation",
    text: "Comfortable, sanitised and budget-friendly living options located close to partner hospitals for patients and their attendants during treatment." },
  { slug: "patient-support-service", title: "Patient Support Service", icon: "heart", link: "/services/patient-support-service",
    text: "We provide dedicated patient support with guidance, coordination, and compassionate care to ensure a smooth and stress-free treatment journey." },
  { slug: "interpreter-service", title: "Interpreter Service", icon: "language", link: "/services/interpreter",
    text: "We provide language interpretation services for patients in any country, as well as tour guide services. This helps patients communicate clearly with doctors and hospital staff." },
  { slug: "tele-consultation", title: "Tele Consultation", icon: "video", link: "/services/tele-consultation",
    text: "Convenient video consultations with specialist doctors abroad from the comfort of your home, allowing you to access expert advice without travelling." },
  { slug: "transport", title: "Transport", icon: "car", link: "/services/transport",
    text: "We provide safe, reliable, and comfortable transportation services to ensure patients reach their medical appointments and hospitals on time." },
  { slug: "local-guide", title: "Local Guide", icon: "map", link: "/services/local-guide",
    text: "A friendly local guide helps you find your way around the city, from hospitals and pharmacies to markets, money exchange and places to eat." },
  { slug: "pick-and-drop", title: "Pick & Drop", icon: "car", link: "/services/pick-and-drop",
    text: "Our team meets you at the airport and takes you to your hotel or hospital, and brings you back when your treatment is done." },
  { slug: "hotel", title: "Hotel", icon: "bed", link: "/services/hotel",
    text: "Clean, safe and affordable hotels near your hospital, booked for you and your attendants before you arrive." },
  { slug: "doctor-appointment", title: "Doctor Appointment", icon: "calendar", link: "/services/doctor-appointment",
    text: "We book your appointment with the right specialist at the right hospital, so you see the doctor without long waits." },
];

/* Server er card ke website er card banay. Chobi na thakle local chobi. */
const toCard = (o) => ({
  id: o.slug || String(o.id),
  title: o.title || "",
  icon: o.icon || "heart",
  link: o.link || "/",
  text: o.text || "",
  image: o.image_url || LOCAL_IMAGES[o.slug] || "",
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
  stetho: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  language: <><path d="M4 5h9M8.5 3v2M6 5c.5 4 3 7 6 8M11 5c-.5 3-3 6-6.5 8" /><path d="M13 21l4-10 4 10M14.5 18h5" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  map: <><path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5L9 4z" /><path d="M9 4v13.5M15 6.5V20" /></>,
  bed: <><path d="M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6" /><circle cx="7" cy="11" r="2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M8 14h3v3H8z" /></>,
  passport: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 17h6" /></>,
  ticket: <><path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3z" /><path d="M14 6v12" strokeDasharray="2 2" /></>,
  pill: <><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  support: <><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19a3 3 0 0 1-3 3h-3" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.heart}
  </svg>
);

/* "/services/hotel" hole Link, "https://..." hole notun tab e */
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
    <Tag ref={ref} className={`ofr-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </Tag>
  );
};

/* ---------------------------- CARD ---------------------------- */
function OfferCard({ item, index }) {
  const [expanded, setExpanded] = useState(false);
  const [imgFailed, setImgFailed] = useState(!item.image);
  const textId = `ofr-text-${item.id}`;

  // Admin e chobi bodlale notun chobi abar try kore
  useEffect(() => {
    setImgFailed(!item.image);
  }, [item.image]);

  return (
    <Reveal as="article" delay={(index % 4) * 0.08} className="ofr-card">
      <div className="ofr-media">
        {imgFailed ? (
          <div className="ofr-img-empty"><Icon name="image" size={34} /></div>
        ) : (
          <img src={item.image} alt={item.title} loading="lazy" onError={() => setImgFailed(true)} />
        )}
        <span className="ofr-no" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      </div>

      <div className="ofr-body">
        <span className="ofr-icon"><Icon name={item.icon} size={24} /></span>

        <h3 className="ofr-title">
          <SmartLink to={item.link}>{item.title}</SmartLink>
        </h3>

        <p id={textId} className={`ofr-text ${expanded ? "is-expanded" : ""}`}>
          {item.text}
        </p>

        <div className="ofr-foot">
          <button
            type="button"
            className="ofr-more"
            aria-expanded={expanded}
            aria-controls={textId}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "See Less" : "See More"}
            <span className="ofr-more-icon"><Icon name="chevron" size={14} /></span>
          </button>

          <SmartLink to={item.link} className="ofr-go" aria-label={`Learn more about ${item.title}`}>
            <Icon name="arrow" size={18} />
          </SmartLink>
        </div>
      </div>
    </Reveal>
  );
}

/* ---------------------------- SECTION ---------------------------- */
const Offer = () => {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [offers, setOffers] = useState(() => FALLBACK_OFFERS.map(toCard));

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/offers`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json) => {
        const data = (json && json.data) || {};
        const s = data.settings || {};
        setSettings({
          label: s.label || "",
          heading: s.heading || FALLBACK_SETTINGS.heading,
          highlight: s.highlight || "",
          subtitle: s.subtitle || "",
        });
        if (Array.isArray(data.offers)) setOffers(data.offers.map(toCard));
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Offer API load hoy ni, default data dekhacchi:", err.message);
      });

    return () => ctrl.abort();
  }, []);

  // Admin shob card off kore dile section ta lukiye jay
  if (!offers.length) return null;

  return (
    <section className="ofr">
      <div className="ofr-wrap">
        <Reveal className="ofr-head">
          {settings.label && <span className="ofr-label">{settings.label}</span>}
          <h2 className="ofr-heading">
            {settings.heading} {settings.highlight && <span>{settings.highlight}</span>}
          </h2>
          {settings.subtitle && <p className="ofr-sub">{settings.subtitle}</p>}
        </Reveal>

        <div className="ofr-grid">
          {offers.map((item, i) => (
            <OfferCard key={item.id} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Offer;
