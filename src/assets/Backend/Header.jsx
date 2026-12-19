// import  { useEffect, useRef, useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import "../Backend/Css/AdminHeader.css";

// /* =====================================================
//    ADMIN HEADER ("adh-" class)
//    Bam e: menu button + page er naam + chhoto path
//    Dan e: website link + notification + profile
//    (Logo sidebar e ache, tai header e abar dewa hoy nai)
//    ===================================================== */

// // DEMO notification. Asol data API theke ano.
// const NOTIFICATIONS = [
//   { id: 1, title: "New patient query", text: "Rahim Uddin · Cardiology", time: "2 min ago", unread: true },
//   { id: 2, title: "Treatment plan request", text: "Oncology · Apollo Hospitals", time: "18 min ago", unread: true },
//   { id: 3, title: "Appointment confirmed", text: "Dr. Meera Iyer · 24 Nov, 10:30 AM", time: "Yesterday", unread: false },
// ];

// /* ---------------------------- ICONS ---------------------------- */
// const base = {
//   viewBox: "0 0 24 24",
//   fill: "none",
//   stroke: "currentColor",
//   strokeWidth: 1.8,
//   strokeLinecap: "round",
//   strokeLinejoin: "round",
//   "aria-hidden": true,
// };

// const paths = {
//   menu: <path d="M4 6h16M4 12h16M4 18h10" />,
//   bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
//   globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
//   chevron: <path d="M6 9l6 6 6-6" />,
//   user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
//   settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
//   logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></>,
// };

// const Icon = ({ name, size = 20 }) => (
//   <svg {...base} width={size} height={size}>
//     {paths[name]}
//   </svg>
// );

// /* URL theke page er naam (jemon /admin/patient-queries -> "Patient Queries") */
// const toTitle = (slug) =>
//   slug
//     .split("-")
//     .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
//     .join(" ");

// /* Bahire click / Escape korle dropdown bondho */
// const useDropdown = () => {
//   const ref = useRef(null);
//   const [open, setOpen] = useState(false);
//   useEffect(() => {
//     if (!open) return;
//     const onDown = (e) => {
//       if (ref.current && !ref.current.contains(e.target)) setOpen(false);
//     };
//     const onKey = (e) => {
//       if (e.key === "Escape") setOpen(false);
//     };
//     document.addEventListener("mousedown", onDown);
//     document.addEventListener("keydown", onKey);
//     return () => {
//       document.removeEventListener("mousedown", onDown);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [open]);
//   return [ref, open, setOpen];
// };

// /* ---------------------------- HEADER ----------------------------
//    Props (AdminLayout theke ashe):
//    onToggleMenu = menu button e click
//    user         = { name, role, photo }
//    onLogout     = logout function
// ------------------------------------------------------------------- */
// const Header = ({
//   onToggleMenu = () => {},
//   user = { name: "Admin User", role: "Super Admin", photo: null },
//   onLogout = () => {},
// }) => {
//   const { pathname } = useLocation();
//   const [notes, setNotes] = useState(NOTIFICATIONS);
//   const [bellRef, bellOpen, setBellOpen] = useDropdown();
//   const [userRef, userOpen, setUserOpen] = useDropdown();

//   const unread = notes.filter((n) => n.unread).length;

//   // Page er naam (URL er shesh ongsho)
//   const parts = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
//   const title = parts.length ? toTitle(parts[parts.length - 1]) : "Dashboard";
//   const crumbs = ["Admin"].concat(parts.map(toTitle));

//   // Page bodlale dropdown bondho
//   useEffect(() => {
//     setBellOpen(false);
//     setUserOpen(false);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [pathname]);

//   const initials = user.name
//     .split(" ")
//     .map((w) => w[0])
//     .slice(0, 2)
//     .join("")
//     .toUpperCase();

//   return (
//     <header className="adh">
//       {/* Bam: menu button + page er naam */}
//       <div className="adh-left">
//         <button type="button" className="adh-icon-btn" onClick={onToggleMenu} aria-label="Toggle menu">
//           <Icon name="menu" size={22} />
//         </button>
//         <div className="adh-heading">
//           <h1 className="adh-title">{title}</h1>
         
//         </div>
//       </div>

//       {/* Dan: website + notification + profile */}
//       <div className="adh-right">
//         <a href="/" target="_blank" rel="noopener noreferrer" className="adh-icon-btn adh-site" aria-label="View website" title="View website">
//           <Icon name="globe" />
//         </a>

//         <div className="adh-dd" ref={bellRef}>
//           <button
//             type="button"
//             className="adh-icon-btn"
//             aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
//             aria-expanded={bellOpen}
//             onClick={() => setBellOpen((v) => !v)}
//           >
//             <Icon name="bell" />
//             {unread > 0 && <span className="adh-dot">{unread}</span>}
//           </button>
//           {bellOpen && (
//             <div className="adh-menu adh-menu--notes">
//               <div className="adh-notes-head">
//                 <strong>Notifications</strong>
//                 {unread > 0 && (
//                   <button type="button" onClick={() => setNotes((list) => list.map((n) => ({ ...n, unread: false })))}>
//                     Mark all read
//                   </button>
//                 )}
//               </div>
//               <ul className="adh-notes">
//                 {notes.map((n) => (
//                   <li key={n.id} className={n.unread ? "is-unread" : ""}>
//                     <strong>{n.title}</strong>
//                     <p>{n.text}</p>
//                     <small>{n.time}</small>
//                   </li>
//                 ))}
//               </ul>
//               <Link to="/admin/notifications" className="adh-notes-all">
//                 View all notifications
//               </Link>
//             </div>
//           )}
//         </div>

//         <span className="adh-sep" aria-hidden="true" />

//         <div className="adh-dd" ref={userRef}>
//           <button
//             type="button"
//             className="adh-user"
//             aria-expanded={userOpen}
//             aria-haspopup="menu"
//             onClick={() => setUserOpen((v) => !v)}
//           >
//             <span className="adh-avatar">{user.photo ? <img src={user.photo} alt="" /> : initials}</span>
//             <span className="adh-user-text">
//               <strong>{user.name}</strong>
//               <small>{user.role}</small>
//             </span>
//             <span className="adh-user-caret">
//               <Icon name="chevron" size={16} />
//             </span>
//           </button>
//           {userOpen && (
//             <div className="adh-menu adh-menu--user" role="menu">
//               <div className="adh-menu-head">
//                 <strong>{user.name}</strong>
//                 <small>{user.role}</small>
//               </div>
//               <Link to="/admin/profile" className="adh-menu-item" role="menuitem">
//                 <Icon name="user" size={17} /> My Profile
//               </Link>
//               <Link to="/admin/settings" className="adh-menu-item" role="menuitem">
//                 <Icon name="settings" size={17} /> Settings
//               </Link>
//               <button type="button" className="adh-menu-item adh-menu-item--danger" role="menuitem" onClick={onLogout}>
//                 <Icon name="logout" size={17} /> Log out
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </header>
//   );
// };

// export default Header;

import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../Backend/Css/AdminHeader.css";
import "../Backend/Css/AdminHeader-live.css";
import { apiRequest } from "../../components/api";
import { can } from "./permissions";

/* =====================================================
   ADMIN HEADER ("adh-" class)
   Bam e: menu button + page er naam
   Dan e: website link + notification + profile
   Notification ashe real API theke: notun (status "new") Patient Query
   ar Medicine Request. "Mark all read" ei browser e mone rakhe.
   ===================================================== */

/* Notification er source. Notun form er API hole ekhane add korun. */
const NOTE_SOURCES = [
  {
    key: "queries",
    perm: "queries",
    path: "/admin/contact-page/messages?status=new&page=1",
    to: "/admin/queries",
    title: (m) => "New patient query",
    text: (m) => [m.name, m.subject].filter(Boolean).join(" · "),
    icon: "chat",
  },
  {
    key: "medicine",
    perm: "medicine_requests",
    path: "/admin/medicine/requests?status=new&page=1",
    to: "/admin/medirequests",
    title: (m) => (m.urgency === "urgent" ? "Urgent medicine request" : "New medicine request"),
    text: (m) => [m.name, m.district].filter(Boolean).join(" · "),
    icon: "pill",
  },
];

const NOTE_REFRESH_MS = 60 * 1000;
const NOTE_LIMIT = 8;
const SEEN_KEY = "akbh_admin_notes_seen";

/* URL er naam bodle sundor naam */
const TITLES = {
  queries: "Patient Queries",
  medirequests: "Medicine Requests",
  "medicine-requests": "Medicine Requests",
  profile: "My Profile",
  settings: "Settings",
  messages: "Contact Messages",
  "plan-setup": "Treatment Plan Setup",
  "career-page": "Career / Jobs",
};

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
  menu: <path d="M4 6h16M4 12h16M4 18h10" />,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
  chevron: <path d="M6 9l6 6 6-6" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></>,
  chat: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name]}
  </svg>
);

const toTitle = (slug) =>
  TITLES[slug] ||
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const timeAgo = (iso) => {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  const s = Math.max(0, Math.round((Date.now() - d.getTime()) / 1000));
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 172800) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/* "Mark all read" er shomoy (localStorage na thakleo kaj kore) */
const readSeen = () => {
  try {
    return Number(window.localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
};
const writeSeen = (t) => {
  try {
    window.localStorage.setItem(SEEN_KEY, String(t));
  } catch {
    /* private window: shudhu ei page e mone thakbe */
  }
};

/* Bahire click / Escape korle dropdown bondho */
const useDropdown = () => {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return [ref, open, setOpen];
};

/* API theke notification */
const useNotifications = () => {
  const [notes, setNotes] = useState([]);
  const [waiting, setWaiting] = useState({}); // { queries: 5, medicine: 2 }
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [seen, setSeen] = useState(readSeen);
  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const sources = NOTE_SOURCES.filter((s) => can(s.perm));
    const results = await Promise.all(
      sources.map((s) =>
        apiRequest(s.path)
          .then((res) => ({ s, data: (res && res.data) || {} }))
          .catch(() => ({ s, data: null }))
      )
    );
    busy.current = false;
    if (!alive.current) return;

    const list = [];
    const counts = {};
    let anyOk = !sources.length;
    results.forEach(({ s, data }) => {
      if (!data) return;
      anyOk = true;
      const items = Array.isArray(data.items) ? data.items : [];
      counts[s.key] = data.counts && data.counts.new !== undefined ? Number(data.counts.new) || 0 : items.length;
      items
        .filter((m) => m.status === "new") // backend status filter na bujhle o thik thake
        .forEach((m) => {
          const at = new Date(m.created_at).getTime() || 0;
          list.push({
            id: `${s.key}-${m.id}`,
            source: s.key,
            icon: s.icon,
            to: s.to,
            title: s.title(m),
            text: s.text(m),
            ref: m.ref_code,
            at,
            iso: m.created_at,
            urgent: m.urgency === "urgent",
          });
        });
    });
    list.sort((a, b) => b.at - a.at);
    setNotes(list.slice(0, NOTE_LIMIT));
    setWaiting(counts);
    setFailed(!anyOk);
    setLoading(false);
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const tick = () => {
      if (document.visibilityState === "visible") load();
    };
    const t = setInterval(tick, NOTE_REFRESH_MS);
    window.addEventListener("admin:badges", load); // panel e save korle shathe shathe
    document.addEventListener("visibilitychange", tick);
    return () => {
      alive.current = false;
      clearInterval(t);
      window.removeEventListener("admin:badges", load);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  const markAllRead = () => {
    const newest = notes.reduce((m, n) => Math.max(m, n.at), 0);
    const t = Math.max(Date.now(), newest);
    writeSeen(t);
    setSeen(t);
  };

  const unread = notes.filter((n) => n.at > seen).length;
  return { notes, waiting, loading, failed, seen, unread, markAllRead, reload: load };
};

/* ---------------------------- HEADER ----------------------------
   Props (AdminLayout theke ashe):
   onToggleMenu = menu button e click
   user         = { name, role, photo }
   onLogout     = logout function
------------------------------------------------------------------- */
const Header = ({
  onToggleMenu = () => {},
  user = { name: "Admin User", role: "Super Admin", photo: null },
  onLogout = () => {},
}) => {
  const { pathname } = useLocation();
  const { notes, waiting, loading, failed, seen, unread, markAllRead, reload } = useNotifications();
  const [bellRef, bellOpen, setBellOpen] = useDropdown();
  const [userRef, userOpen, setUserOpen] = useDropdown();

  // Page er naam (URL er shesh ongsho)
  const parts = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
  const title = parts.length ? toTitle(parts[parts.length - 1]) : "Dashboard";

  // Page bodlale dropdown bondho
  useEffect(() => {
    setBellOpen(false);
    setUserOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Bell khulle notun kore ane
  useEffect(() => {
    if (bellOpen) reload();
  }, [bellOpen, reload]);

  const name = (user && user.name) || "Admin";
  const role = (user && user.role) || "";
  const initials = name
    .split(" ")
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const summary = [];
  if (waiting.queries) summary.push(`${waiting.queries} ${waiting.queries === 1 ? "query" : "queries"}`);
  if (waiting.medicine) summary.push(`${waiting.medicine} medicine ${waiting.medicine === 1 ? "request" : "requests"}`);

  return (
    <header className="adh">
      {/* Bam: menu button + page er naam */}
      <div className="adh-left">
        <button type="button" className="adh-icon-btn" onClick={onToggleMenu} aria-label="Toggle menu">
          <Icon name="menu" size={22} />
        </button>
        <div className="adh-heading">
          <h1 className="adh-title">{title}</h1>
        </div>
      </div>

      {/* Dan: website + notification + profile */}
      <div className="adh-right">
        <a href="/" target="_blank" rel="noopener noreferrer" className="adh-icon-btn adh-site" aria-label="View website" title="View website">
          <Icon name="globe" />
        </a>

        <div className="adh-dd" ref={bellRef}>
          <button
            type="button"
            className="adh-icon-btn"
            aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
            aria-expanded={bellOpen}
            onClick={() => setBellOpen((v) => !v)}
          >
            <Icon name="bell" />
            {unread > 0 && <span className="adh-dot">{unread > 9 ? "9+" : unread}</span>}
          </button>
          {bellOpen && (
            <div className="adh-menu adh-menu--notes">
              <div className="adh-notes-head">
                <strong>Notifications</strong>
                {unread > 0 && (
                  <button type="button" onClick={markAllRead}>
                    Mark all read
                  </button>
                )}
              </div>

              {summary.length > 0 && <p className="adh-notes-summary">Waiting: {summary.join(" · ")}</p>}

              {loading && !notes.length ? (
                <div className="adh-notes-state">
                  <span className="adh-notes-skel" />
                  <span className="adh-notes-skel" />
                </div>
              ) : failed ? (
                <div className="adh-notes-state">
                  <p>Could not load notifications.</p>
                  <button type="button" onClick={reload}>Try again</button>
                </div>
              ) : !notes.length ? (
                <div className="adh-notes-state">
                  <span className="adh-notes-ok"><Icon name="check" size={18} /></span>
                  <p>You are all caught up.</p>
                </div>
              ) : (
                <ul className="adh-notes">
                  {notes.map((n) => (
                    <li key={n.id} className={n.at > seen ? "is-unread" : ""}>
                      <Link to={n.to} className="adh-note-link" onClick={() => setBellOpen(false)}>
                        <span className={`adh-note-icon adh-note-icon--${n.source} ${n.urgent ? "is-urgent" : ""}`}>
                          <Icon name={n.icon} size={16} />
                        </span>
                        <span className="adh-note-body">
                          <strong>{n.title}</strong>
                          <p>{n.text}</p>
                          <small>
                            {timeAgo(n.iso)}
                            {n.ref ? ` · ${n.ref}` : ""}
                          </small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <Link to="/admin/dashboard" className="adh-notes-all" onClick={() => setBellOpen(false)}>
                Open dashboard
              </Link>
            </div>
          )}
        </div>

        <span className="adh-sep" aria-hidden="true" />

        <div className="adh-dd" ref={userRef}>
          <button
            type="button"
            className="adh-user"
            aria-expanded={userOpen}
            aria-haspopup="menu"
            onClick={() => setUserOpen((v) => !v)}
          >
            <span className="adh-avatar">{user && user.photo ? <img src={user.photo} alt="" /> : initials}</span>
            <span className="adh-user-text">
              <strong>{name}</strong>
              <small>{role}</small>
            </span>
            <span className="adh-user-caret">
              <Icon name="chevron" size={16} />
            </span>
          </button>
          {userOpen && (
            <div className="adh-menu adh-menu--user" role="menu">
              <div className="adh-menu-head">
                <strong>{name}</strong>
                <small>{role}</small>
              </div>
              <Link to="/admin/profile" className="adh-menu-item" role="menuitem">
                <Icon name="user" size={17} /> My Profile
              </Link>
              {can("settings") && (
                <Link to="/admin/settings" className="adh-menu-item" role="menuitem">
                  <Icon name="settings" size={17} /> Settings
                </Link>
              )}
              <button type="button" className="adh-menu-item adh-menu-item--danger" role="menuitem" onClick={onLogout}>
                <Icon name="logout" size={17} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

