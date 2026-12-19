// import  { useState } from "react";
// import { Link } from "react-router-dom";
// import "../Backend/Css/Dashboard.css";

// /* =====================================================
//    ADMIN DASHBOARD ("dsh-" class)
//    Shob sonkha DEMO. API theke asol data ene niche boshao.
//    ===================================================== */

// const KPIS = [
//   { label: "New Queries", value: "128", change: 12, note: "vs last month", icon: "inbox", to: "/admin/queries" },
//   { label: "Active Patients", value: "342", change: 6, note: "currently in treatment", icon: "users", to: "/admin/patients" },
//   { label: "Bookings", value: "86", change: -4, note: "this month", icon: "ticket", to: "/admin/bookings/hotels" },
//   { label: "Revenue", value: "৳48.6L", change: 18, note: "this month", icon: "wallet", to: "/admin/reports" },
// ];

// // Mashik patient query (shesh 12 mash)
// const MONTHLY = [
//   { m: "Dec", v: 64 }, { m: "Jan", v: 72 }, { m: "Feb", v: 58 }, { m: "Mar", v: 81 },
//   { m: "Apr", v: 77 }, { m: "May", v: 93 }, { m: "Jun", v: 88 }, { m: "Jul", v: 102 },
//   { m: "Aug", v: 97 }, { m: "Sep", v: 110 }, { m: "Oct", v: 114 }, { m: "Nov", v: 128 },
// ];

// const BY_TREATMENT = [
//   { name: "Cardiology", v: 34 },
//   { name: "Oncology", v: 27 },
//   { name: "Orthopedics", v: 21 },
//   { name: "Health Checkup", v: 18 },
//   { name: "Neurology", v: 15 },
//   { name: "Others", v: 13 },
// ];

// const RECENT = [
//   { id: "TP-482913", name: "Rahim Uddin", treatment: "Cardiology", country: "India", date: "19 Nov", status: "new" },
//   { id: "TP-482877", name: "Salma Begum", treatment: "Oncology", country: "Thailand", date: "19 Nov", status: "progress" },
//   { id: "TP-482810", name: "Karim Ahmed", treatment: "Orthopedics", country: "India", date: "18 Nov", status: "confirmed" },
//   { id: "TP-482754", name: "Nusrat Jahan", treatment: "Fertility & IVF", country: "Malaysia", date: "18 Nov", status: "progress" },
//   { id: "TP-482701", name: "Abdul Hakim", treatment: "Health Checkup", country: "India", date: "17 Nov", status: "closed" },
// ];

// const STATUS = {
//   new: { label: "New", icon: "dot" },
//   progress: { label: "In progress", icon: "clock" },
//   confirmed: { label: "Confirmed", icon: "check" },
//   closed: { label: "Closed", icon: "minus" },
// };

// const APPOINTMENTS = [
//   { time: "10:30", ampm: "AM", patient: "Karim Ahmed", doctor: "Dr. Meera Iyer", place: "Apollo, Chennai", mode: "In person" },
//   { time: "12:00", ampm: "PM", patient: "Salma Begum", doctor: "Dr. Somchai Wong", place: "Video call", mode: "Online" },
//   { time: "03:15", ampm: "PM", patient: "Nusrat Jahan", doctor: "Dr. Lim Mei Ling", place: "Prince Court, KL", mode: "In person" },
//   { time: "05:00", ampm: "PM", patient: "Rahim Uddin", doctor: "Dr. Arvind Rao", place: "Video call", mode: "Online" },
// ];

// const BOOKINGS = [
//   { label: "Hotels", value: 24, icon: "bed", to: "/admin/bookings/hotels" },
//   { label: "Pick & Drop", value: 31, icon: "car", to: "/admin/bookings/pick-drop" },
//   { label: "Interpreters", value: 12, icon: "lang", to: "/admin/bookings/interpreters" },
//   { label: "Medicine", value: 19, icon: "pill", to: "/admin/medicine-requests" },
// ];

// const COUNTRIES = [
//   { flag: "🇮🇳", name: "India", v: 58 },
//   { flag: "🇹🇭", name: "Thailand", v: 21 },
//   { flag: "🇲🇾", name: "Malaysia", v: 14 },
//   { flag: "🇨🇳", name: "China", v: 7 },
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
//   inbox: <><path d="M3 13l2.5-8h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M3 13h5l1.5 2.5h5L16 13h5" /></>,
//   users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
//   ticket: <><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" /></>,
//   wallet: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2" /></>,
//   up: <path d="M7 14l5-5 5 5" />,
//   down: <path d="M7 10l5 5 5-5" />,
//   arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
//   globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" /></>,
//   download: <><path d="M12 4v11M7 10l5 5 5-5" /><path d="M4 20h16" /></>,
//   bed: <><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="2" /></>,
//   car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
//   lang: <><path d="M4 5h9M8.5 3v2M6 5c.6 3 2.6 5.6 5 7M11 5c-.8 3.6-3.4 6.5-7 8" /><path d="M13 21l4-9 4 9M14.5 18h5" /></>,
//   pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
//   video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
//   pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
//   check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
//   clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
//   minus: <path d="M6 12h12" />,
//   dot: <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />,
// };

// const Icon = ({ name, size = 20 }) => (
//   <svg {...base} width={size} height={size}>
//     {paths[name]}
//   </svg>
// );

// /* ---------------------------- CHART: mashik query (column) ---------------------------- */
// const MonthlyChart = ({ data }) => {
//   const [hover, setHover] = useState(null);
//   const W = 640;
//   const H = 240;
//   const pad = { top: 16, right: 8, bottom: 28, left: 36 };
//   const innerW = W - pad.left - pad.right;
//   const innerH = H - pad.top - pad.bottom;
//   const max = 140; // y axis er upor shima
//   const ticks = [0, 35, 70, 105, 140];
//   const slot = innerW / data.length;
//   const barW = Math.min(26, slot - 10);
//   const y = (v) => pad.top + innerH - (v / max) * innerH;

//   // upore 4px gol, niche shoja
//   const barPath = (x, top, w, bottom) => {
//     const r = Math.min(4, w / 2, bottom - top);
//     return `M${x},${bottom} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${bottom} Z`;
//   };

//   return (
//     <div className="dsh-chart" onMouseLeave={() => setHover(null)}>
//       <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Patient queries per month for the last 12 months">
//         {/* grid */}
//         {ticks.map((t) => (
//           <g key={t}>
//             <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} className="dsh-grid" />
//             <text x={pad.left - 8} y={y(t) + 4} className="dsh-axis" textAnchor="end">
//               {t}
//             </text>
//           </g>
//         ))}
//         {data.map((d, i) => {
//           const x = pad.left + i * slot + (slot - barW) / 2;
//           const isLast = i === data.length - 1;
//           return (
//             <g key={d.m}>
//               <path
//                 d={barPath(x, y(d.v), barW, y(0))}
//                 className={`dsh-bar ${isLast ? "is-current" : ""} ${hover === i ? "is-hover" : ""}`}
//               />
//               <text x={x + barW / 2} y={H - 8} className="dsh-axis" textAnchor="middle">
//                 {d.m}
//               </text>
//               {/* boro hover er jayga */}
//               <rect
//                 x={pad.left + i * slot}
//                 y={pad.top}
//                 width={slot}
//                 height={innerH}
//                 fill="transparent"
//                 onMouseEnter={() => setHover(i)}
//                 onFocus={() => setHover(i)}
//                 onBlur={() => setHover(null)}
//                 tabIndex={0}
//                 aria-label={`${d.m}: ${d.v} queries`}
//               />
//             </g>
//           );
//         })}
//         {/* shudhu shesh mash er label */}
//         <text
//           x={pad.left + (data.length - 1) * slot + slot / 2}
//           y={y(data[data.length - 1].v) - 8}
//           className="dsh-bar-label"
//           textAnchor="middle"
//         >
//           {data[data.length - 1].v}
//         </text>
//       </svg>

//       {hover !== null && (
//         <div
//           className={`dsh-tip ${hover >= data.length - 2 ? "is-right" : ""}`}
//           style={{
//             left: `${((pad.left + hover * slot + slot / 2) / W) * 100}%`,
//             top: `${(y(data[hover].v) / H) * 100}%`,
//           }}
//           role="status"
//         >
//           <strong>{data[hover].v}</strong> queries
//           <small>{data[hover].m}</small>
//         </div>
//       )}
//     </div>
//   );
// };

// /* ---------------------------- PAGE ---------------------------- */
// const Dashboard = () => {
//   const total = MONTHLY.reduce((s, d) => s + d.v, 0);
//   const maxT = Math.max(...BY_TREATMENT.map((t) => t.v));
//   const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
//   const hour = new Date().getHours();
//   const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

//   return (
//     <div className="dsh">
//       {/* ================= WELCOME ================= */}
//       <section className="dsh-welcome">
//         <div>
//           <small>{today}</small>
//           <h2>{greet}, Admin 👋</h2>
//           <p>Here&apos;s what is happening with your patients and bookings today.</p>
//         </div>
//         <div className="dsh-welcome-actions">
         
//           <button type="button" className="dsh-btn">
//             <Icon name="download" size={17} /> Export report
//           </button>
//         </div>
//       </section>

//       {/* ================= KPI ================= */}
//       <section className="dsh-kpis">
//         {KPIS.map((k) => {
//           const up = k.change >= 0;
//           return (
//             <Link key={k.label} to={k.to} className="dsh-kpi">
//               <div className="dsh-kpi-top">
//                 <span className="dsh-kpi-icon">
//                   <Icon name={k.icon} size={22} />
//                 </span>
//                 <span className={`dsh-change ${up ? "is-up" : "is-down"}`}>
//                   <Icon name={up ? "up" : "down"} size={14} />
//                   {Math.abs(k.change)}%
//                 </span>
//               </div>
//               <strong className="dsh-kpi-value">{k.value}</strong>
//               <span className="dsh-kpi-label">{k.label}</span>
//               <small className="dsh-kpi-note">
//                 {up ? "Up" : "Down"} {Math.abs(k.change)}% {k.note}
//               </small>
//             </Link>
//           );
//         })}
//       </section>

//       {/* ================= CHARTS ================= */}
//       <section className="dsh-row dsh-row--charts">
//         <article className="dsh-card">
//           <header className="dsh-card-head">
//             <div>
//               <h3>Patient queries</h3>
//               <p>Last 12 months · {total.toLocaleString("en-US")} total</p>
//             </div>
//             <Link to="/admin/reports" className="dsh-link">
//               Full report <Icon name="arrow" size={15} />
//             </Link>
//           </header>
//           {/* Mobile e chart pashe scroll hoy, jate lekha chhoto na hoy */}
//           <div className="dsh-chart-scroll">
//             <MonthlyChart data={MONTHLY} />
//           </div>
//         </article>

//         <article className="dsh-card">
//           <header className="dsh-card-head">
//             <div>
//               <h3>Queries by treatment</h3>
//               <p>This month</p>
//             </div>
//           </header>
//           <ul className="dsh-hbars">
//             {BY_TREATMENT.map((t) => (
//               <li key={t.name} title={`${t.name}: ${t.v} queries`}>
//                 <div className="dsh-hbar-top">
//                   <span>{t.name}</span>
//                   <strong>{t.v}</strong>
//                 </div>
//                 <div className="dsh-hbar-track">
//                   <span style={{ width: `${(t.v / maxT) * 100}%` }} />
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </article>
//       </section>

//       {/* ================= TABLE + APPOINTMENTS ================= */}
//       <section className="dsh-row dsh-row--table">
//         <article className="dsh-card dsh-card--flush">
//           <header className="dsh-card-head">
//             <div>
//               <h3>Recent treatment queries</h3>
//               <p>Newest first</p>
//             </div>
//             <Link to="/admin/queries" className="dsh-link">
//               View all <Icon name="arrow" size={15} />
//             </Link>
//           </header>
//           <div className="dsh-table-wrap">
//             <table className="dsh-table">
//               <thead>
//                 <tr>
//                   <th>Patient</th>
//                   <th>Treatment</th>
//                   <th>Country</th>
//                   <th>Date</th>
//                   <th>Status</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {RECENT.map((r) => (
//                   <tr key={r.id}>
//                     <td>
//                       <div className="dsh-person">
//                         <span className="dsh-avatar">
//                           {r.name
//                             .split(" ")
//                             .map((w) => w[0])
//                             .slice(0, 2)
//                             .join("")}
//                         </span>
//                         <div>
//                           <strong>{r.name}</strong>
//                           <small>{r.id}</small>
//                         </div>
//                       </div>
//                     </td>
//                     <td>{r.treatment}</td>
//                     <td>{r.country}</td>
//                     <td>{r.date}</td>
//                     <td>
//                       <span className={`dsh-status dsh-status--${r.status}`}>
//                         <Icon name={STATUS[r.status].icon} size={13} />
//                         {STATUS[r.status].label}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </article>

//         <article className="dsh-card">
//           <header className="dsh-card-head">
//             <div>
//               <h3>Today&apos;s appointments</h3>
//               <p>{APPOINTMENTS.length} scheduled</p>
//             </div>
//             <Link to="/admin/appointments" className="dsh-link">
//               All <Icon name="arrow" size={15} />
//             </Link>
//           </header>
//           <ul className="dsh-appts">
//             {APPOINTMENTS.map((a) => (
//               <li key={a.time + a.patient}>
//                 <div className="dsh-appt-time">
//                   <strong>{a.time}</strong>
//                   <small>{a.ampm}</small>
//                 </div>
//                 <div className="dsh-appt-body">
//                   <strong>{a.patient}</strong>
//                   <span>{a.doctor}</span>
//                   <small>
//                     <Icon name={a.mode === "Online" ? "video" : "pin"} size={13} /> {a.place}
//                   </small>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </article>
//       </section>

//       {/* ================= BOOKINGS + COUNTRIES ================= */}
//       <section className="dsh-row dsh-row--bottom">
//         <article className="dsh-card">
//           <header className="dsh-card-head">
//             <div>
//               <h3>Service bookings</h3>
//               <p>This month</p>
//             </div>
//           </header>
//           <div className="dsh-services">
//             {BOOKINGS.map((b) => (
//               <Link key={b.label} to={b.to} className="dsh-service">
//                 <span className="dsh-service-icon">
//                   <Icon name={b.icon} size={20} />
//                 </span>
//                 <strong>{b.value}</strong>
//                 <span>{b.label}</span>
//               </Link>
//             ))}
//           </div>
//         </article>

//         <article className="dsh-card">
//           <header className="dsh-card-head">
//             <div>
//               <h3>Patients by country</h3>
//               <p>Share of active patients</p>
//             </div>
//           </header>
//           <ul className="dsh-countries">
//             {COUNTRIES.map((c) => (
//               <li key={c.name}>
//                 <span className="dsh-flag" aria-hidden="true">
//                   {c.flag}
//                 </span>
//                 <div className="dsh-country-body">
//                   <div className="dsh-hbar-top">
//                     <span>{c.name}</span>
//                     <strong>{c.v}%</strong>
//                   </div>
//                   <div className="dsh-hbar-track">
//                     <span style={{ width: `${c.v}%` }} />
//                   </div>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </article>
//       </section>
//     </div>
//   );
// };

// export default Dashboard;

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../Backend/Css/Dashboard.css";
import "../Backend/Css/Dashboard-live.css";
import { apiRequest } from "../../components/api";
import { can } from "./permissions";

/* =====================================================
   ADMIN DASHBOARD ("dsh-" class)
   Shob sonkha API theke ashe (kono demo data nai):
   - Patient Queries   : GET /api/admin/contact-page/messages
   - Medicine Requests : GET /api/admin/medicine/requests
   - Hospitals         : GET /api/hospitals
   User er role e je permission nai, sheta load hoy na, card o dekhay na.
   Notun API hole SOURCES e add korun.
   ===================================================== */

const SOURCES = {
  queries: { label: "Patient Queries", path: "/admin/contact-page/messages", perm: "queries", to: "/admin/queries" },
  medicine: { label: "Medicine Requests", path: "/admin/medicine/requests", perm: "medicine_requests", to: "/admin/medirequests" },
};
const HOSPITALS = { path: "/hospitals", perm: "hospitals", to: "/admin/hospitals" };

// List API 10 ta kore dey. Chart er jonno shesh 20 page (200 ta) porjonto ane.
const MAX_PAGES = 20;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const FLAGS = {
  india: "🇮🇳",
  thailand: "🇹🇭",
  malaysia: "🇲🇾",
  china: "🇨🇳",
  singapore: "🇸🇬",
  turkey: "🇹🇷",
  nepal: "🇳🇵",
  "united-arab-emirates": "🇦🇪",
  uae: "🇦🇪",
  bangladesh: "🇧🇩",
};

/* Table er status: dui source er status ke Dashboard.css er 4 rong e */
const STATUS = {
  new: { label: "New", icon: "dot", tone: "new" },
  replied: { label: "Replied", icon: "check", tone: "confirmed" },
  closed: { label: "Closed", icon: "minus", tone: "closed" },
  quoted: { label: "Quoted", icon: "clock", tone: "progress" },
  ordered: { label: "Ordered", icon: "clock", tone: "progress" },
  delivered: { label: "Delivered", icon: "check", tone: "confirmed" },
  cancelled: { label: "Cancelled", icon: "minus", tone: "closed" },
};
const statusOf = (s) => STATUS[s] || { label: String(s || "-"), icon: "dot", tone: "closed" };

const PIPELINES = {
  queries: ["new", "replied", "closed"],
  medicine: ["new", "quoted", "ordered", "delivered", "cancelled"],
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
  inbox: <><path d="M3 13l2.5-8h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M3 13h5l1.5 2.5h5L16 13h5" /></>,
  hospital: <><path d="M4 21V7l8-4 8 4v14" /><path d="M10 10h4M12 8v4M9 21v-5h6v5M2 21h20" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  up: <path d="M7 14l5-5 5 5" />,
  down: <path d="M7 10l5 5 5-5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  download: <><path d="M12 4v11M7 10l5 5 5-5" /><path d="M4 20h16" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  minus: <path d="M6 12h12" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  dot: <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name]}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const errorText = (err) => {
  if (err && err.status === 403) return "no permission";
  if (err && err.status === 404) return "API route not found";
  return (err && err.message) || "could not load";
};

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;

const parseDate = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
};

const shortDate = (iso) => {
  const d = parseDate(iso);
  return d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "-";
};

/* Ager mash er tulonay koto % */
const changeOf = (now, before) => {
  if (!before) return now ? null : 0; // null = "new" (ager mash e 0)
  return Math.round(((now - before) / before) * 100);
};

/* Chart er y axis: 4 bhag, sundor sonkha */
const niceMax = (v) => {
  if (v <= 4) return 4;
  const raw = v / 4;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((x) => x * pow).find((x) => x >= raw);
  return step * 4;
};

const initials = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

const medicineSummary = (list) => {
  const arr = Array.isArray(list) ? list : [];
  const names = arr
    .map((m) => (m && typeof m === "object" ? m.name || m.medicine || "" : String(m || "")))
    .filter(Boolean);
  if (!names.length) return "Prescription";
  return names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0];
};

/* Top N + "Others" */
const topCounts = (values, n = 6) => {
  const map = {};
  values.forEach((v) => {
    const k = String(v || "").trim() || "Not given";
    map[k] = (map[k] || 0) + 1;
  });
  const sorted = Object.keys(map)
    .map((k) => ({ name: k, v: map[k] }))
    .sort((a, b) => b.v - a.v);
  if (sorted.length <= n) return sorted;
  const rest = sorted.slice(n - 1).reduce((s, x) => s + x.v, 0);
  return sorted.slice(0, n - 1).concat([{ name: "Others", v: rest }]);
};

/* List API er shob page (MAX_PAGES porjonto) */
const fetchAll = async (path) => {
  const first = await apiRequest(`${path}?page=1`);
  const data = (first && first.data) || {};
  const meta = data.meta || {};
  const last = Math.max(1, Number(meta.last_page) || 1);
  const upto = Math.min(last, MAX_PAGES);
  let items = Array.isArray(data.items) ? data.items : [];
  if (upto > 1) {
    const pages = [];
    for (let p = 2; p <= upto; p += 1) pages.push(p);
    const rest = await Promise.all(pages.map((p) => apiRequest(`${path}?page=${p}`)));
    rest.forEach((r) => {
      const d = (r && r.data) || {};
      items = items.concat(Array.isArray(d.items) ? d.items : []);
    });
  }
  return {
    items,
    counts: data.counts || {},
    total: Number(meta.total) || items.length,
    partial: last > MAX_PAGES,
  };
};

const downloadCsv = (rows, name) => {
  const cell = (v) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = rows.map((r) => r.map(cell).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* ---------------------------- CHART: mashik request (stacked column) ---------------------------- */
const MonthlyChart = ({ data, series }) => {
  const [hover, setHover] = useState(null);
  const W = 640;
  const H = 240;
  const pad = { top: 22, right: 8, bottom: 28, left: 36 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const totals = data.map((d) => series.reduce((s, k) => s + (d[k.key] || 0), 0));
  const max = niceMax(Math.max(0, ...totals));
  const ticks = [0, 1, 2, 3, 4].map((i) => Math.round((max / 4) * i * 10) / 10);
  const slot = innerW / data.length;
  const barW = Math.min(26, slot - 10);
  const y = (v) => pad.top + innerH - (v / max) * innerH;

  // upore 4px gol, niche shoja
  const barPath = (x, top, w, bottom, round) => {
    const r = round ? Math.min(4, w / 2, bottom - top) : 0;
    return `M${x},${bottom} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${bottom} Z`;
  };

  const lastTotal = totals[totals.length - 1];

  return (
    <div className="dsh-chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Requests per month for the last 12 months">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} className="dsh-grid" />
            <text x={pad.left - 8} y={y(t) + 4} className="dsh-axis" textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.left + i * slot + (slot - barW) / 2;
          let acc = 0;
          const parts = series.filter((s) => d[s.key] > 0);
          return (
            <g key={d.key}>
              {parts.map((s, j) => {
                const bottom = y(acc);
                acc += d[s.key];
                return (
                  <path
                    key={s.key}
                    d={barPath(x, y(acc), barW, bottom, j === parts.length - 1)}
                    className={`dsh-bar dsh-bar--${s.key} ${hover === i ? "is-hover" : ""}`}
                  />
                );
              })}
              <text x={x + barW / 2} y={H - 8} className="dsh-axis" textAnchor="middle">
                {d.m}
              </text>
              <rect
                x={pad.left + i * slot}
                y={pad.top}
                width={slot}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${d.m}: ${series.map((s) => `${d[s.key] || 0} ${s.label}`).join(", ")}`}
              />
            </g>
          );
        })}
        {lastTotal > 0 && (
          <text
            x={pad.left + (data.length - 1) * slot + slot / 2}
            y={y(lastTotal) - 8}
            className="dsh-bar-label"
            textAnchor="middle"
          >
            {lastTotal}
          </text>
        )}
      </svg>

      {hover !== null && (
        <div
          className={`dsh-tip ${hover >= data.length - 2 ? "is-right" : ""}`}
          style={{
            left: `${((pad.left + hover * slot + slot / 2) / W) * 100}%`,
            top: `${(y(totals[hover]) / H) * 100}%`,
          }}
          role="status"
        >
          <strong>{totals[hover]}</strong> requests
          {series.map((s) => (
            <small key={s.key} className="dsh-tip-row">
              <i className={`dsh-dot dsh-dot--${s.key}`} /> {s.label}: {data[hover][s.key] || 0}
            </small>
          ))}
          <small>{data[hover].label}</small>
        </div>
      )}
    </div>
  );
};

/* ---------------------------- SMALL PARTS ---------------------------- */
const HBars = ({ rows, unit = "requests", suffix = "" }) => {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return (
    <ul className="dsh-hbars">
      {rows.map((t) => (
        <li key={t.name} title={`${t.name}: ${t.v} ${unit}`}>
          <div className="dsh-hbar-top">
            <span>{t.flag ? `${t.flag} ${t.name}` : t.name}</span>
            <strong>
              {t.v}
              {suffix}
            </strong>
          </div>
          <div className="dsh-hbar-track">
            <span style={{ width: `${(t.v / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
};

const Empty = ({ text }) => <p className="dsh-empty">{text}</p>;

const Skeleton = ({ h = 200 }) => <div className="dsh-skel" style={{ height: h }} aria-hidden="true" />;

/* ---------------------------- PAGE ---------------------------- */
const Dashboard = () => {
  const allowed = useMemo(() => Object.keys(SOURCES).filter((k) => can(SOURCES[k].perm)), []);
  const showHospitals = can(HOSPITALS.perm);

  const [src, setSrc] = useState({}); // { queries: {items,counts,total,partial}, ... }
  const [hospitals, setHospitals] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadedAt, setLoadedAt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const errs = {};
    const next = {};
    await Promise.all(
      allowed.map((k) =>
        fetchAll(SOURCES[k].path)
          .then((r) => {
            next[k] = r;
          })
          .catch((e) => {
            errs[k] = errorText(e);
          })
      ).concat(
        showHospitals
          ? [
              apiRequest(HOSPITALS.path)
                .then((r) => setHospitals((r && r.data) || {}))
                .catch((e) => {
                  errs.hospitals = errorText(e);
                }),
            ]
          : []
      )
    );
    setSrc(next);
    setErrors(errs);
    setLoading(false);
    setLoadedAt(new Date());
  }, [allowed, showHospitals]);

  useEffect(() => {
    load();
  }, [load]);

  /* ---------- Hishab ---------- */
  const now = new Date();
  const thisKey = monthKey(now);
  const lastKey = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));

  const months = useMemo(() => {
    const out = [];
    const d = new Date();
    for (let i = 11; i >= 0; i -= 1) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      out.push({ key: monthKey(m), m: MONTHS[m.getMonth()], label: `${MONTHS[m.getMonth()]} ${m.getFullYear()}` });
    }
    return out;
  }, []);

  const series = allowed
    .filter((k) => src[k])
    .map((k) => ({ key: k, label: SOURCES[k].label }));

  const monthly = useMemo(
    () =>
      months.map((mo) => {
        const row = { ...mo };
        Object.keys(src).forEach((k) => {
          row[k] = src[k].items.filter((it) => {
            const d = parseDate(it.created_at);
            return d && monthKey(d) === mo.key;
          }).length;
        });
        return row;
      }),
    [months, src]
  );

  const monthCount = (k, key) => {
    const row = monthly.find((r) => r.key === key);
    return row ? row[k] || 0 : 0;
  };
  const sumMonth = (key) => series.reduce((s, x) => s + monthCount(x.key, key), 0);
  const yearTotal = monthly.reduce((s, r) => s + series.reduce((a, x) => a + (r[x.key] || 0), 0), 0);
  const partial = Object.keys(src).some((k) => src[k].partial);

  const q = src.queries;
  const med = src.medicine;

  const yearAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const inYear = (it) => {
    const d = parseDate(it.created_at);
    return d && d >= yearAgo;
  };
  const bySubject = q ? topCounts(q.items.filter(inYear).map((m) => m.subject)) : [];
  const byDistrict = med ? topCounts(med.items.filter(inYear).map((m) => m.district)) : [];

  const recent = useMemo(() => {
    const rows = [];
    if (q)
      q.items.forEach((m) =>
        rows.push({
          key: `q${m.id}`,
          type: "queries",
          ref: m.ref_code,
          name: m.name,
          what: m.subject || "Message",
          at: m.created_at,
          status: m.status,
          urgent: false,
        })
      );
    if (med)
      med.items.forEach((m) =>
        rows.push({
          key: `m${m.id}`,
          type: "medicine",
          ref: m.ref_code,
          name: m.name,
          what: medicineSummary(m.medicines),
          at: m.created_at,
          status: m.status,
          urgent: m.urgency === "urgent",
        })
      );
    return rows
      .sort((a, b) => {
        const da = parseDate(a.at);
        const db = parseDate(b.at);
        return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
      })
      .slice(0, 8);
  }, [q, med]);

  const hospitalRows = useMemo(() => {
    const items = hospitals && Array.isArray(hospitals.items) ? hospitals.items : [];
    const map = {};
    items.forEach((h) => {
      const slug = h.countrySlug || String(h.country || "other").toLowerCase().replace(/\s+/g, "-");
      if (!map[slug]) map[slug] = { name: h.country || slug, v: 0, flag: FLAGS[slug] || "🏥" };
      map[slug].v += 1;
    });
    return Object.values(map).sort((a, b) => b.v - a.v);
  }, [hospitals]);
  const hospitalTotal = hospitalRows.reduce((s, r) => s + r.v, 0);

  /* ---------- KPI ---------- */
  const kpis = [];
  if (allowed.includes("queries")) {
    kpis.push({
      key: "queries",
      label: "Queries waiting for reply",
      value: q ? q.counts.new || 0 : null,
      change: q ? changeOf(monthCount("queries", thisKey), monthCount("queries", lastKey)) : 0,
      note: q ? `${monthCount("queries", thisKey)} received this month` : "",
      icon: "inbox",
      to: SOURCES.queries.to,
      error: errors.queries,
    });
  }
  if (allowed.includes("medicine")) {
    kpis.push({
      key: "medicine",
      label: "Medicine requests to check",
      value: med ? med.counts.new || 0 : null,
      change: med ? changeOf(monthCount("medicine", thisKey), monthCount("medicine", lastKey)) : 0,
      note: med ? `${monthCount("medicine", thisKey)} received this month` : "",
      icon: "pill",
      to: SOURCES.medicine.to,
      error: errors.medicine,
    });
  }
  if (series.length) {
    kpis.push({
      key: "month",
      label: "Requests this month",
      value: sumMonth(thisKey),
      change: changeOf(sumMonth(thisKey), sumMonth(lastKey)),
      note: `${sumMonth(lastKey)} last month`,
      icon: "layers",
      to: series.length === 1 ? SOURCES[series[0].key].to : SOURCES.queries.to,
    });
  }
  if (showHospitals) {
    kpis.push({
      key: "hospitals",
      label: "Partner hospitals",
      value: hospitals ? hospitalTotal : null,
      change: undefined,
      note: hospitals ? `in ${hospitalRows.length} ${hospitalRows.length === 1 ? "country" : "countries"}` : "",
      icon: "hospital",
      to: HOSPITALS.to,
      error: errors.hospitals,
    });
  }

  const exportReport = () => {
    const rows = [["Month"].concat(series.map((s) => s.label)).concat(["Total"])];
    monthly.forEach((r) => {
      const vals = series.map((s) => r[s.key] || 0);
      rows.push([r.label].concat(vals).concat([vals.reduce((a, b) => a + b, 0)]));
    });
    rows.push([]);
    rows.push(["Status", "Count"]);
    series.forEach((s) => {
      const counts = src[s.key].counts || {};
      PIPELINES[s.key].forEach((st) => rows.push([`${s.label}: ${statusOf(st).label}`, counts[st] || 0]));
    });
    if (hospitalRows.length) {
      rows.push([]);
      rows.push(["Hospitals by country", "Count"]);
      hospitalRows.forEach((h) => rows.push([h.name, h.v]));
    }
    downloadCsv(rows, `dashboard-report-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const today = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hour = now.getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const errorList = Object.keys(errors).map((k) => `${k === "hospitals" ? "Hospitals" : SOURCES[k].label}: ${errors[k]}`);
  const pending = series.reduce((s, x) => s + ((src[x.key].counts || {}).new || 0), 0);

  return (
    <div className="dsh">
      {/* ================= WELCOME ================= */}
      <section className="dsh-welcome">
        <div>
          <small>{today}</small>
          <h2>{greet}, Admin 👋</h2>
          <p>
            {loading && !loadedAt
              ? "Loading the latest numbers..."
              : pending
              ? `${pending} new ${pending === 1 ? "request is" : "requests are"} waiting for you.`
              : "You are all caught up. No new requests are waiting."}
          </p>
        </div>
        <div className="dsh-welcome-actions">
          <button type="button" className="dsh-btn dsh-btn--ghost" onClick={load} disabled={loading}>
            <Icon name="refresh" size={17} /> {loading ? "Loading" : "Refresh"}
          </button>
          <button type="button" className="dsh-btn" onClick={exportReport} disabled={loading || !series.length}>
            <Icon name="download" size={17} /> Export report
          </button>
        </div>
      </section>

      {errorList.length > 0 && (
        <div className="dsh-alert" role="alert">
          <Icon name="alert" size={18} />
          <span>Some data could not be loaded. {errorList.join(" · ")}</span>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      {/* ================= KPI ================= */}
      {kpis.length > 0 && (
        <section className="dsh-kpis">
          {kpis.map((k) => {
            const hasChange = k.change !== undefined && k.value !== null;
            const up = k.change === null || k.change >= 0;
            return (
              <Link key={k.key} to={k.to} className="dsh-kpi">
                <div className="dsh-kpi-top">
                  <span className="dsh-kpi-icon">
                    <Icon name={k.icon} size={22} />
                  </span>
                  {hasChange && k.change !== 0 && (
                    <span className={`dsh-change ${up ? "is-up" : "is-down"}`} title="This month vs last month">
                      {k.change === null ? (
                        "New"
                      ) : (
                        <>
                          <Icon name={up ? "up" : "down"} size={14} />
                          {Math.abs(k.change)}%
                        </>
                      )}
                    </span>
                  )}
                </div>
                <strong className="dsh-kpi-value">
                  {k.value === null ? (k.error ? "–" : <span className="dsh-skel dsh-skel--num" />) : k.value.toLocaleString("en-US")}
                </strong>
                <span className="dsh-kpi-label">{k.label}</span>
                <small className="dsh-kpi-note">{k.error ? `Could not load (${k.error})` : k.note}</small>
              </Link>
            );
          })}
        </section>
      )}

      {kpis.length === 0 && (
        <div className="dsh-card">
          <Empty text="Your role does not include any dashboard data yet. Ask an admin to give you access to Patient Queries, Medicine Requests or Hospitals." />
        </div>
      )}

      {/* ================= CHARTS ================= */}
      {allowed.length > 0 && (
        <section className="dsh-row dsh-row--charts">
          <article className="dsh-card">
            <header className="dsh-card-head">
              <div>
                <h3>Requests per month</h3>
                <p>
                  Last 12 months · {yearTotal.toLocaleString("en-US")} total
                  {partial ? ` · based on the latest ${MAX_PAGES * 10} of each` : ""}
                </p>
              </div>
              {series.length > 1 && (
                <div className="dsh-legend">
                  {series.map((s) => (
                    <span key={s.key}>
                      <i className={`dsh-dot dsh-dot--${s.key}`} /> {s.label}
                    </span>
                  ))}
                </div>
              )}
            </header>
            {loading && !loadedAt ? (
              <Skeleton h={240} />
            ) : series.length ? (
              <div className="dsh-chart-scroll">
                <MonthlyChart data={monthly} series={series} />
              </div>
            ) : (
              <Empty text="No request data to show." />
            )}
          </article>

          <article className="dsh-card">
            <header className="dsh-card-head">
              <div>
                <h3>Work status</h3>
                <p>All time, by status</p>
              </div>
            </header>
            {loading && !loadedAt ? (
              <Skeleton h={220} />
            ) : series.length ? (
              <div className="dsh-pipes">
                {series.map((s) => {
                  const counts = src[s.key].counts || {};
                  const steps = PIPELINES[s.key];
                  const total = steps.reduce((a, st) => a + (counts[st] || 0), 0);
                  return (
                    <Link key={s.key} to={SOURCES[s.key].to} className="dsh-pipe">
                      <div className="dsh-pipe-head">
                        <strong>{s.label}</strong>
                        <span>{total} total</span>
                      </div>
                      <div className="dsh-pipe-bar" aria-hidden="true">
                        {steps.map((st) =>
                          counts[st] ? (
                            <span
                              key={st}
                              className={`dsh-seg dsh-seg--${statusOf(st).tone}`}
                              style={{ flexGrow: counts[st] }}
                            />
                          ) : null
                        )}
                        {!total && <span className="dsh-seg dsh-seg--empty" style={{ flexGrow: 1 }} />}
                      </div>
                      <ul className="dsh-pipe-list">
                        {steps.map((st) => (
                          <li key={st}>
                            <i className={`dsh-seg-dot dsh-seg--${statusOf(st).tone}`} />
                            {statusOf(st).label}
                            <b>{counts[st] || 0}</b>
                          </li>
                        ))}
                      </ul>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <Empty text="No status data to show." />
            )}
          </article>
        </section>
      )}

      {/* ================= TABLE + BREAKDOWN ================= */}
      {allowed.length > 0 && (
        <section className="dsh-row dsh-row--table">
          <article className="dsh-card dsh-card--flush">
            <header className="dsh-card-head">
              <div>
                <h3>Latest requests</h3>
                <p>Newest first, from every form</p>
              </div>
              {allowed.includes("queries") && (
                <Link to={SOURCES.queries.to} className="dsh-link">
                  View all <Icon name="arrow" size={15} />
                </Link>
              )}
            </header>
            {loading && !loadedAt ? (
              <div className="dsh-pad">
                <Skeleton h={260} />
              </div>
            ) : recent.length ? (
              <div className="dsh-table-wrap">
                <table className="dsh-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Request</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((r) => {
                      const st = statusOf(r.status);
                      return (
                        <tr key={r.key}>
                          <td>
                            <Link to={SOURCES[r.type].to} className="dsh-person">
                              <span className="dsh-avatar">{initials(r.name)}</span>
                              <div>
                                <strong>{r.name}</strong>
                                <small>{r.ref}</small>
                              </div>
                            </Link>
                          </td>
                          <td className="dsh-td-what">
                            {r.what}
                            {r.urgent && <span className="dsh-urgent">Urgent</span>}
                          </td>
                          <td>
                            <span className={`dsh-type dsh-type--${r.type}`}>
                              {r.type === "medicine" ? "Medicine" : "Query"}
                            </span>
                          </td>
                          <td>{shortDate(r.at)}</td>
                          <td>
                            <span className={`dsh-status dsh-status--${st.tone}`}>
                              <Icon name={st.icon} size={13} />
                              {st.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty text="No requests yet. New messages and medicine requests from the website will show here." />
            )}
          </article>

          <article className="dsh-card">
            <header className="dsh-card-head">
              <div>
                <h3>{q ? "Queries by subject" : "Medicine by district"}</h3>
                <p>Last 12 months</p>
              </div>
            </header>
            {loading && !loadedAt ? (
              <Skeleton h={220} />
            ) : q ? (
              bySubject.length ? <HBars rows={bySubject} unit="queries" /> : <Empty text="No queries in the last 12 months." />
            ) : med ? (
              byDistrict.length ? <HBars rows={byDistrict} /> : <Empty text="No medicine requests in the last 12 months." />
            ) : (
              <Empty text="No data to show." />
            )}
          </article>
        </section>
      )}

      {/* ================= DISTRICT + HOSPITALS ================= */}
      {((q && med) || showHospitals) && (
        <section className="dsh-row dsh-row--bottom">
          {q && med && (
            <article className="dsh-card">
              <header className="dsh-card-head">
                <div>
                  <h3>Medicine requests by district</h3>
                  <p>Last 12 months</p>
                </div>
                <Link to={SOURCES.medicine.to} className="dsh-link">
                  Open <Icon name="arrow" size={15} />
                </Link>
              </header>
              {byDistrict.length ? (
                <HBars rows={byDistrict} />
              ) : (
                <Empty text="No medicine requests in the last 12 months." />
              )}
            </article>
          )}

          {showHospitals && (
            <article className="dsh-card">
              <header className="dsh-card-head">
                <div>
                  <h3>Hospitals by country</h3>
                  <p>Listed on the website</p>
                </div>
                <Link to={HOSPITALS.to} className="dsh-link">
                  Manage <Icon name="arrow" size={15} />
                </Link>
              </header>
              {!hospitals && !errors.hospitals ? (
                <Skeleton h={200} />
              ) : hospitalRows.length ? (
                <HBars rows={hospitalRows} unit="hospitals" />
              ) : (
                <Empty text={errors.hospitals ? "Hospitals could not be loaded." : "No hospitals added yet."} />
              )}
            </article>
          )}
        </section>
      )}

      {loadedAt && (
        <p className="dsh-updated">
          Updated {loadedAt.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}
        </p>
      )}
    </div>
  );
};

export default Dashboard;

