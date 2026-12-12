import { useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import "../Backend/Css/HomeAdmin.css";

/* =====================================================
   ADMIN > MEDIA (layout) - "hma-" class (Home Page er CSS)
   Rakhbe: src/assets/Backend/AdminMedia.jsx

   /admin/media           -> /admin/media/blog e chole jay (App.jsx e)
   /admin/media/blog      -> AdminBlog.jsx
   /admin/media/events    -> AdminEvents.jsx
   /admin/media/gallery   -> AdminGallery.jsx

   Notun page add korte:
   1. Nicher MEDIA_SECTIONS e ekta line add koro
   2. App.jsx e "media" route er bhitore route add koro
   ===================================================== */
export const MEDIA_SECTIONS = [
  { path: "blog", site: "/blog", label: "Blog Posts", icon: "doc" },
  { path: "events", site: "/events", label: "Events", icon: "calendar" },
  { path: "gallery", site: "/gallery", label: "Gallery", icon: "image" },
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
  media: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M10 9.5v5l4-2.5z" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
};

const Icon = ({ name, size = 17 }) => (
  <svg {...iconBase} width={size} height={size}>
    {ICONS[name] || ICONS.doc}
  </svg>
);

const AdminMedia = () => {
  const { pathname } = useLocation();
  const tabsRef = useRef(null);

  // Khola tab ta lukano thakle scroll kore chokher shamne ane
  useEffect(() => {
    const el = tabsRef.current ? tabsRef.current.querySelector(".hma-tab.active") : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [pathname]);

  const current = MEDIA_SECTIONS.find((s) => pathname.startsWith(`/admin/media/${s.path}`));

  return (
    <div className="hma">
      {/* ---------- Header ---------- */}
      <section className="hma-head">
        <div className="hma-head-text">
          <span className="hma-kicker">
            <Icon name="media" size={15} /> Website Pages
          </span>
          <h2>Media</h2>
          <p>Manage the Blog, Events and Gallery pages. Pick a page below to edit it.</p>
        </div>
        <a href={current ? current.site : "/"} target="_blank" rel="noopener noreferrer" className="hma-btn hma-btn--ghost">
          <Icon name="globe" size={17} /> View on website
        </a>
      </section>

      {/* ---------- Page tabs ---------- */}
      <nav className="hma-tabs" aria-label="Media pages" ref={tabsRef}>
        {MEDIA_SECTIONS.map((s, i) => (
          <NavLink key={s.path} to={`/admin/media/${s.path}`} className="hma-tab">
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

export default AdminMedia;