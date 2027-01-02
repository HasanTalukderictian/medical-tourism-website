import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "../Css/Header.css";
import logo from "../assets/Image/AKBH MEDICAL-01.png";
import { API_URL } from "../components/api";

/* ---------------------------- DATA ----------------------------
   Menu, contact info ekhane bodlao
---------------------------------------------------------------- */
const CONTACT = {
  phone: "+880 1XXX-XXXXXX",
  phoneLink: "tel:+8801XXXXXXXXX",
  email: "info@example.com",
  whatsapp: "https://wa.me/8801XXXXXXXXX",
};

// Mobile drawer kon width e chalu hobe (CSS er @media er sathe mil rakho)
const MOBILE_BP = 1150;

/* Services: bam e Medical, dane Non Medical.
   `sub` thakle oi item er sub-menu hobe (desktop e pashe khole, mobile e niche) */
const medicalServices = [
  { to: "/services/medical-consultation", label: "Medical Consultation", icon: "stetho" },
  { to: "/services/doctor-appointment", label: "Doctor Appointment", icon: "calendar" },
  { to: "/services/tele-consultation", label: "Tele Consultation", icon: "video" },
  { to: "/services/medical-accommodation", label: "Hospitalizations (IPD)", icon: "home" },
  { to: "/services/air-ambulance-service", label: "Air Ambulance Service", icon: "cross" },
  { to: "/services/medicine", label: "Overseas Pharmacy Support", icon: "pill" },
];

const nonMedicalServices = [
  {
    to: "/services/patient-support-service",
    label: "Patient Support Service",
    icon: "heart",
    sub: [
      { to: "/services/pick-and-drop", label: "Pick & Drop", icon: "pin" },
      { to: "/services/transport", label: "Transport", icon: "car" },
      { to: "/services/interpreter", label: "Interpreter", icon: "chat" },
      { to: "/services/local-guide", label: "Local Guide", icon: "map" },
         { to: "/services/Hotels", label: "Hotels", icon: "home" },
    ],
  },
  { to: "/services/medical-visa-assistance", label: "Medical Visa", icon: "doc" },
  { to: "/services/air-ticket", label: "Air Ticket", icon: "plane" },
  // { to: "/services/hotel", label: "Hotel", icon: "bed" },
];

/* Hospitals menu: desh + hospital er naam ashe backend theke (GET /api/hospitals).
   Admin > Hospitals e add / hide korle menu o bodlay. */
const FLAGS = { india: "🇮🇳", thailand: "🇹🇭", malaysia: "🇲🇾", singapore: "🇸🇬", china: "🇨🇳" };

// API ashar age / API bondho thakle shudhu desh gula dekhay (hospital er list chara)
const FALLBACK_COUNTRIES = [
  { slug: "india", name: "India", hospitals: [], count: 0 },
  { slug: "thailand", name: "Thailand", hospitals: [], count: 0 },
  { slug: "malaysia", name: "Malaysia", hospitals: [], count: 0 },
  { slug: "china", name: "China", hospitals: [], count: 0 },
];

// Ek deshe menu te koyta hospital dekhabe (beshi hole "View all N")
const MENU_PER_COUNTRY = 6;

/* API data -> [{ slug, name, count, hospitals: [{ slug, name }] }] */
const groupByCountry = (data) => {
  const items = data && Array.isArray(data.items) ? data.items : [];
  const order = data && Array.isArray(data.countries) ? data.countries : [];
  const map = {};
  items.forEach((h) => {
    const slug = h && h.countrySlug;
    if (!slug || !h.slug || !h.name) return;
    if (!map[slug]) map[slug] = { slug, name: h.country || slug, hospitals: [], count: 0 };
    map[slug].hospitals.push({ slug: h.slug, name: h.name });
    map[slug].count += 1;
  });
  // API er countries er order e (na thakle je order e ashlo)
  const out = [];
  order.forEach((c) => {
    if (c && map[c.slug]) {
      map[c.slug].name = c.name || map[c.slug].name;
      out.push(map[c.slug]);
      delete map[c.slug];
    }
  });
  return out.concat(Object.values(map));
};

// Ek page load e ekbar-i API call (Header bar bar mount holeo)
let hospitalMenuRequest = null;
const loadHospitalMenu = () => {
  if (!hospitalMenuRequest) {
    hospitalMenuRequest = fetch(`${API_URL}/hospitals`, { headers: { Accept: "application/json" } })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => groupByCountry(json && json.data))
      .catch((err) => {
        hospitalMenuRequest = null; // porer bar abar try korbe
        throw err;
      });
  }
  return hospitalMenuRequest;
};

/* Packages menu: Admin > Home Page > Treatment Packages theke ashe (GET /api/home-packages).
   Admin e add / hide / order bodlale menu o bodlay.
   API ashar age / bondho thakle ei list dekhay. */
const FALLBACK_PACKAGES = [
  { to: "/packages/health-checkup", label: "Health Checkup", icon: "pulse" },
  { to: "/packages/cardiac-care", label: "Cardiac Care", icon: "heart" },
  { to: "/packages/cancer-treatment", label: "Cancer Treatment", icon: "ribbon" },
];

// Menu te koyta package dekhabe (beshi hole "View all N packages")
const MENU_PACKAGES = 8;

/* API data -> [{ key, to, label, icon, hasPage }] */
const toPackageLinks = (data) => {
  const list = data && Array.isArray(data.packages) ? data.packages : [];
  return list
    .filter((p) => p && p.title && p.is_active !== false)
    .map((p) => {
      const link = (p.link || "").trim();
      return {
        key: String(p.id != null ? p.id : p.slug),
        // Nijer page thakle sekhane, na thakle All Packages page e oi package e
        to: link || `/packages${p.slug ? `#${p.slug}` : ""}`,
        label: p.title,
        icon: p.icon || "heart",
        hasPage: !!link,
      };
    });
};

let packageMenuRequest = null;
const loadPackageMenu = () => {
  if (!packageMenuRequest) {
    packageMenuRequest = fetch(`${API_URL}/home-packages`, { headers: { Accept: "application/json" } })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => toPackageLinks(json && json.data))
      .catch((err) => {
        packageMenuRequest = null; // porer bar abar try korbe
        throw err;
      });
  }
  return packageMenuRequest;
};

const more = [
  { to: "/about", label: "About Us", icon: "info" },
  { to: "/doctors", label: "Doctors", icon: "stetho" },
  { to: "/team", label: "Our Team", icon: "users" },
  // { to: "/partners", label: "Partners", icon: "handshake" },
  // { to: "/blog", label: "Blog", icon: "doc" },
  { to: "/events", label: "Events", icon: "calendar" },
  // Header choto rakhte Gallery ar Sister Concern ekhane (More er bhitore)
  { to: "/gallery", label: "Gallery", icon: "image" },
  { to: "/sister-concern", label: "Sister Concern", icon: "link" },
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

const paths = {
  stetho: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  bed: <><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="2" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  chat: <><path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" /><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2.5L16 18h-3" /></>,
  map: <><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  cap: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c2 2 10 2 12 0v-5" /></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  ribbon: <><path d="M12 3a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4z" /><path d="M10 13l-4 8 3-1 1.5 2.5L13 15M14 13l4 8-3-1-1.5 2.5L11 15" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  handshake: <><path d="M3 11l4-4 4 2 3-2 7 5" /><path d="M7 7v6l5 5 2-2M11 13l3 3M13 11l3 3" /></>,
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  chevron: <path d="M6 9l6 6 6-6" />,
  right: <path d="M9 6l6 6-6 6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,

  /* Package er icon (Admin > Treatment Packages er icon er sathe eki) */
  bone: <path d="M7 4a2.5 2.5 0 0 0-2.4 3.2A2.5 2.5 0 1 0 7.8 10L14 16.2a2.5 2.5 0 1 0 2.8 3.2A2.5 2.5 0 1 0 20 16.6 2.5 2.5 0 1 0 16.2 14L10 7.8A2.5 2.5 0 0 0 7 4z" />,
  brain: <><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  female: <><circle cx="12" cy="9" r="5" /><path d="M12 14v7M9 18h6" /></>,
  tooth: <path d="M8 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.5 1 6 2.5 6s1.8-4 3.5-4 2 4 3.5 4 2.1-3.5 2.5-6c.5-3 2-4.5 2-7.5C20 5 18.5 3 16 3c-1.8 0-2.6 1-4 1S9.8 3 8 3z" />,
  kidney: <><path d="M9 4C5.5 4 4 7.5 4 11s1.5 8 5 8c2 0 3-1.5 3-3.5 0-1.6-1.5-2.3-1.5-4s1.5-2.3 1.5-4C12 5.5 11 4 9 4z" /><path d="M15 4c3.5 0 5 3.5 5 7s-1.5 8-5 8" /><path d="M12 11.5h3" /></>,
  lungs: <><path d="M12 4v8M12 10l-3 2M12 10l3 2" /><path d="M8.5 7C6 7 4 11 4 15.5 4 18 5 20 7 20c2 0 2.5-1.5 2.5-3.5V8.5C9.5 7.6 9.1 7 8.5 7zM15.5 7C18 7 20 11 20 15.5c0 2.5-1 4.5-3 4.5s-2.5-1.5-2.5-3.5V8.5c0-.9.4-1.5 1-1.5z" /></>,
  baby: <><circle cx="12" cy="12" r="8.5" /><path d="M9 11h.01M15 11h.01M9.5 15a3.5 3.5 0 0 0 5 0" /><path d="M12 3.5c-1 1.3-1 2.5 0 3.5" /></>,
  stomach: <path d="M9 3v4c0 1.5-1 2-2.5 2.5C4.5 10.2 4 12 4 14c0 4 3 7 7.5 7 4 0 8.5-2.5 8.5-7 0-2.5-1.5-4-3.5-4-1.8 0-2.5 1.3-4 1.3-1.2 0-1.5-.8-1.5-2.3V3" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.heart}
  </svg>
);

const WhatsAppIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
  </svg>
);

/* ---------------------------- DROPDOWN ---------------------------- */
function Dropdown({ id, label, active, openId, setOpenId, wide, children }) {
  const isOpen = openId === id;
  return (
    <li className={`nv-item nv-dd ${isOpen ? "is-open" : ""} ${active ? "is-active" : ""}`}>
      <button
        type="button"
        className="nv-link nv-dd-btn"
        aria-expanded={isOpen}
        aria-controls={`nv-menu-${id}`}
        onClick={() => setOpenId(isOpen ? null : id)}
      >
        {label}
        <span className="nv-caret"><Icon name="chevron" size={15} /></span>
      </button>
      <div className={`nv-menu ${wide ? "nv-menu--wide" : ""}`} id={`nv-menu-${id}`}>
        {children}
      </div>
    </li>
  );
}

const MenuLinks = ({ items, cols }) => (
  <ul className={`nv-list ${cols ? "nv-list--2" : ""}`}>
    {items.map((item) => (
      <li key={item.to}>
        <NavLink to={item.to} end className="nv-mlink">
          <span className="nv-micon"><Icon name={item.icon} size={17} /></span>
          {item.label}
        </NavLink>
      </li>
    ))}
  </ul>
);

/* Packages dropdown: All Packages + admin er package gula */
const PackageLinks = ({ items }) => {
  const shown = items.slice(0, MENU_PACKAGES);
  return (
    <ul className="nv-list">
      <li>
        <NavLink to="/packages" end className="nv-mlink">
          <span className="nv-micon"><Icon name="grid" size={17} /></span>
          All Packages
        </NavLink>
      </li>
      {shown.map((item) => (
        <li key={item.key || item.to}>
          {/* Nijer page thakle NavLink (active highlight), na thakle shadharon Link */}
          {item.hasPage === false ? (
            <Link to={item.to} className="nv-mlink">
              <span className="nv-micon"><Icon name={item.icon} size={17} /></span>
              {item.label}
            </Link>
          ) : (
            <NavLink to={item.to} end className="nv-mlink">
              <span className="nv-micon"><Icon name={item.icon} size={17} /></span>
              {item.label}
            </NavLink>
          )}
        </li>
      ))}
      {items.length > MENU_PACKAGES && (
        <li className="nv-all">
          <Link to="/packages">
            View all {items.length} packages <Icon name="arrow" size={14} />
          </Link>
        </li>
      )}
    </ul>
  );
};

/* Service er list (sub-menu thakle pashe / niche khole) */
const ServiceLinks = ({ items, openSub, setOpenSub }) => (
  <ul className="nv-list">
    {items.map((item) => {
      if (!item.sub) {
        return (
          <li key={item.to}>
            <NavLink to={item.to} end className="nv-mlink">
              <span className="nv-micon"><Icon name={item.icon} size={17} /></span>
              {item.label}
            </NavLink>
          </li>
        );
      }
      const open = openSub === item.to;
      return (
        <li key={item.to} className={`nv-has-sub ${open ? "is-open" : ""}`}>
          <div className="nv-sub-row">
            <NavLink to={item.to} end className="nv-mlink">
              <span className="nv-micon"><Icon name={item.icon} size={17} /></span>
              {item.label}
              <span className="nv-right"><Icon name="right" size={14} /></span>
            </NavLink>
            <button
              type="button"
              className="nv-sub-toggle"
              aria-label={`Show ${item.label} options`}
              aria-expanded={open}
              onClick={() => setOpenSub(open ? null : item.to)}
            >
              <Icon name="chevron" size={15} />
            </button>
          </div>
          <ul className="nv-sub nv-sub--service">
            <li className="nv-sub-title">{item.label}</li>
            {item.sub.map((s) => (
              <li key={s.to}>
                <NavLink to={s.to} end className="nv-slink">
                  <Icon name={s.icon} size={15} /> {s.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </li>
      );
    })}
  </ul>
);

/* Hospitals dropdown: desh -> hospital (backend theke) */
const HospitalLinks = ({ countries, openCountry, setOpenCountry }) => (
  <ul className="nv-list nv-countries">
    {countries.map((c) => {
      const open = openCountry === c.slug;
      const hasList = c.hospitals.length > 0;
      const flag = FLAGS[c.slug] || "";

      // Hospital er list nai (API ashar age / bondho): shudhu desher link
      if (!hasList) {
        return (
          <li key={c.slug}>
            <NavLink to={`/hospitals/${c.slug}`} end className="nv-mlink">
              <span className="nv-flag" aria-hidden="true">{flag}</span>
              {c.name}
            </NavLink>
          </li>
        );
      }

      return (
        <li key={c.slug} className={`nv-has-sub ${open ? "is-open" : ""}`}>
          <div className="nv-sub-row">
            <NavLink to={`/hospitals/${c.slug}`} end className="nv-mlink">
              <span className="nv-flag" aria-hidden="true">{flag}</span>
              {c.name}
              <span className="nv-right"><Icon name="right" size={14} /></span>
            </NavLink>
            <button
              type="button"
              className="nv-sub-toggle"
              aria-label={`Show ${c.name} hospitals`}
              aria-expanded={open}
              onClick={() => setOpenCountry(open ? null : c.slug)}
            >
              <Icon name="chevron" size={15} />
            </button>
          </div>
          <ul className="nv-sub">
            <li className="nv-sub-title">{c.name} hospitals</li>
            {c.hospitals.slice(0, MENU_PER_COUNTRY).map((h) => (
              <li key={h.slug}>
                <NavLink to={`/hospitals/${c.slug}/${h.slug}`} className="nv-slink">
                  <Icon name="hospital" size={15} /> {h.name}
                </NavLink>
              </li>
            ))}
            {c.count > MENU_PER_COUNTRY && (
              <li>
                <NavLink to={`/hospitals/${c.slug}`} end className="nv-slink">
                  <Icon name="arrow" size={15} /> View all {c.count} in {c.name}
                </NavLink>
              </li>
            )}
          </ul>
        </li>
      );
    })}
    <li className="nv-all">
      <Link to="/hospitals">
        View all hospitals <Icon name="arrow" size={14} />
      </Link>
    </li>
  </ul>
);

/* ---------------------------- HEADER ---------------------------- */
function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [openCountry, setOpenCountry] = useState(null);
  const [openSub, setOpenSub] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [hospitalMenu, setHospitalMenu] = useState(FALLBACK_COUNTRIES);
  const [packageMenu, setPackageMenu] = useState(FALLBACK_PACKAGES);
  const location = useLocation();
  const navRef = useRef(null);
  const path = location.pathname;

  // Backend theke desh + hospital er naam
  useEffect(() => {
    let alive = true;
    loadHospitalMenu()
      .then((list) => {
        if (alive && list.length) setHospitalMenu(list);
      })
      .catch((err) => {
        console.warn("Hospital menu could not load, showing countries only.", err);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Backend theke package er naam (Admin > Home Page > Treatment Packages)
  useEffect(() => {
    let alive = true;
    loadPackageMenu()
      .then((list) => {
        if (alive && list.length) setPackageMenu(list);
      })
      .catch((err) => {
        console.warn("Package menu could not load, showing the default list.", err);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Page bodlale shob bondho
  useEffect(() => {
    setMenuOpen(false);
    setOpenId(null);
    setOpenCountry(null);
    setOpenSub(null);
  }, [path]);

  // Mobile menu khola thakle page scroll bondho
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Boro screen e gele mobile menu bondho
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > MOBILE_BP) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Scroll korle header chhoto + shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape ba bahire click korle dropdown/menu bondho
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenId(null);
        setMenuOpen(false);
      }
    };
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const ddProps = { openId, setOpenId };
  const isIn = (list) => list.some((i) => path === i.to);

  return (
    <header className={`nv ${scrolled ? "is-scrolled" : ""}`}>
      {/* ===== Main bar ===== */}
      <nav className="nv-bar" ref={navRef} aria-label="Main">
        <div className="nv-wrap nv-bar-in">
          <Link to="/" className="nv-logo">
            <img src={logo} alt="Akashbari Medical" />
          </Link>

          <button
            type="button"
            className={`nv-burger ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="nv-panel"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          {/* Mobile overlay */}
          <div className={`nv-overlay ${menuOpen ? "is-open" : ""}`} onClick={() => setMenuOpen(false)} aria-hidden="true" />

          <div className={`nv-panel ${menuOpen ? "is-open" : ""}`} id="nv-panel">
            <ul className="nv-menu-bar">
              <li className="nv-item">
                <NavLink to="/" end className="nv-link">Home</NavLink>
              </li>

              <li className="nv-item">
                <NavLink to="/plan/treatment" end className="nv-link">Treatment Plan</NavLink>
              </li>

              {/* Services: bam e Medical, dane Non Medical */}
              <Dropdown id="services" label="Services" active={path.startsWith("/services")} wide {...ddProps}>
                <div className="nv-mega">
                  <div className="nv-col nv-col--medical">
                    <p className="nv-col-head">
                      <span className="nv-col-dot" aria-hidden="true" /> Medical Services
                    </p>
                    <ServiceLinks items={medicalServices} openSub={openSub} setOpenSub={setOpenSub} />
                  </div>
                  <div className="nv-col nv-col--non">
                    <p className="nv-col-head">
                      <span className="nv-col-dot" aria-hidden="true" /> Non Medical Services
                    </p>
                    <ServiceLinks items={nonMedicalServices} openSub={openSub} setOpenSub={setOpenSub} />
                  </div>
                </div>
              </Dropdown>

              {/* Hospitals: country -> hospitals (backend theke) */}
              <Dropdown id="hospitals" label="Hospitals" active={path.startsWith("/hospitals")} {...ddProps}>
                <HospitalLinks countries={hospitalMenu} openCountry={openCountry} setOpenCountry={setOpenCountry} />
              </Dropdown>

              {/* Packages: All Packages + admin er package (backend theke) */}
              <li className="nv-item">
                <NavLink to="/packages" className="nv-link">Packages</NavLink>
              </li>

              <Dropdown id="more" label="More" active={isIn(more)} {...ddProps}>
                <MenuLinks items={more} />
              </Dropdown>

              <li className="nv-item">
                <NavLink to="/career" end className="nv-link">Career</NavLink>
              </li>
              <li className="nv-item">
                <NavLink to="/contact" end className="nv-link">Contact</NavLink>
              </li>
            </ul>

            <div className="nv-actions">
              <Link to="/services/doctor-appointment" className="nv-cta">
                Book Appointment <Icon name="arrow" size={16} />
              </Link>
            </div>

            {/* Mobile drawer er niche contact */}
            <div className="nv-panel-foot">
              <a href={`mailto:${CONTACT.email}`}><Icon name="mail" size={16} /> {CONTACT.email}</a>
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={16} /> Chat on WhatsApp</a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;
