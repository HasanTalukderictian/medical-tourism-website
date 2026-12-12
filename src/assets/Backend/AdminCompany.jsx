import { useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import "../Backend/Css/HomeAdmin.css";

/* =====================================================
   ADMIN > COMPANY (layout) - "hma-" class (Home Page er CSS)
   Rakhbe: src/assets/Backend/AdminCompany.jsx

   /admin/company            -> /admin/company/about e chole jay (App.jsx e)
   /admin/company/about      -> CompanyAbout.jsx
   /admin/company/team       -> AdminTeam.jsx
   /admin/company/sisters    -> AdminSister.jsx

   Notun page add korte:
   1. Nicher COMPANY_SECTIONS e ekta line add koro
   2. App.jsx e "company" route er bhitore route add koro
   ===================================================== */
export const COMPANY_SECTIONS = [
  { path: "about", site: "/about", label: "About Us", icon: "info" },
  { path: "team", site: "/team", label: "Team", icon: "team" },
  { path: "sisters", site: "/sister-concern", label: "Sister Concerns", icon: "handshake" },
];

/* ---------- Icons ---------- */
const iconBase = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const ICONS = {
  building: <><path d="M4 21V5l8-2v18M12 7l8 2v12M2 21h20" /><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></>,
  team: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5" /><circle cx="17" cy="9" r="2.5" /><path d="M17 13.5c2.5 0 4.5 2 4.5 5" /></>,
  handshake: <><path d="M2 11l4-4 4 2 3-2 4 1 5 4" /><path d="M6 13l4 4c.8.8 2 .8 2.8 0l4.2-4.2" /><path d="M9 14l2 2M12 12l2 2" /></>,
};

const Icon = ({ name, size = 17 }) => (
  <svg {...iconBase} width={size} height={size}>
    {ICONS[name] || ICONS.info}
  </svg>
);

const AdminCompany = () => {
  const { pathname } = useLocation();
  const tabsRef = useRef(null);

  // Khola tab ta lukano thakle scroll kore chokher shamne ane
  useEffect(() => {
    const el = tabsRef.current ? tabsRef.current.querySelector(".hma-tab.active") : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [pathname]);

  const current = COMPANY_SECTIONS.find((s) => pathname.startsWith(`/admin/company/${s.path}`));

  return (
    <div className="hma">
      {/* ---------- Header ---------- */}
      <section className="hma-head">
        <div className="hma-head-text">
          <span className="hma-kicker">
            <Icon name="building" size={15} /> Website Pages
          </span>
          <h2>Company</h2>
          <p>Manage the About Us, Team and Sister Concerns pages. Pick a page below to edit it.</p>
        </div>
        <a href={current ? current.site : "/"} target="_blank" rel="noopener noreferrer" className="hma-btn hma-btn--ghost">
          <Icon name="globe" size={17} /> View on website
        </a>
      </section>

      {/* ---------- Page tabs ---------- */}
      <nav className="hma-tabs" aria-label="Company pages" ref={tabsRef}>
        {COMPANY_SECTIONS.map((s, i) => (
          <NavLink key={s.path} to={`/admin/company/${s.path}`} className="hma-tab">
            <span className="hma-tab-no">{i + 1}</span>
            <Icon name={s.icon} />
            <span>{s.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ---------- Je page khola ---------- */}
      <div className="hma-body" key={current ? current.path : "none"}>
        <Outlet />
      </div>
    </div>
  );
};

export default AdminCompany;