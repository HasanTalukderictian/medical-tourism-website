import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Events.css";

/* ---------------------------- IMAGES ----------------------------
   Ekhon DEMO image (Unsplash online link) use kora hocche.
   Nijer image dite chaile import kore IMG er link er jaygay boshao. Jemon:
   import campImg from "../Image/events/camp.jpg";   ->   camp: campImg,
   Image load na hole sundor placeholder dekhabe.
------------------------------------------------------------------- */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`;

const IMG = {
  camp: u("photo-1576091160399-112ba8d25d1d"),
  webinar: u("photo-1588196749597-9ff075ee6b5b"),
  hospital: u("photo-1519494026892-80bbd2d6fd0d"),
  workshop: u("photo-1552664730-d307ca884978"),
  seminar: u("photo-1540575467063-178a50c2df87"),
  doctor: u("photo-1579684385127-1ef15d508118"),
  community: u("photo-1584515933487-779824d29309"),
  expo: u("photo-1505373877841-8d25f7d46678"),
};

/* ---------------------------- DATA ----------------------------
   Ei event gulo SAMPLE. Tomar asol event diye replace koro.

   start / end : "YYYY-MM-DDTHH:mm:ss"  (shuru ar shesh er date + time)
   -> Date dekhe NIJEI thik kore:
      shuru hoy nai        = Upcoming
      shuru hoyeche, shesh hoy nai = Live Now (Running)
      shesh hoye geche     = Past
   Kayek din er event hole end e shesh diner date dao.

   city     : "Cities covered" card er jonno (Online event e lagbe na)
   mode     : "In-person" ba "Online"
   fee      : "Free" ba "BDT 500" (ja likhbe tai dekhabe)
   seats    : mot seat (na dile seat er info dekhabe na)
   booked   : koyta seat booked
   attended : koyjon eshechilo (Past event e dekhay)
   link     : Online event er Zoom/Meet link (na dile "/contact")
   agenda   : Details popup e dekhabe (na dile lukano)
------------------------------------------------------------------- */
const TYPES = ["Health Camp", "Seminar", "Webinar", "Hospital Visit", "Expo"];

const EVENTS = [
  {
    id: 1,
    title: "Medical Tourism Expo 2026",
    type: "Expo",
    start: "2026-12-11T10:00:00",
    end: "2026-12-14T18:00:00",
    location: "Bashundhara Convention Center, Dhaka",
    city: "Dhaka",
    mode: "In-person",
    desc: "Meet partner hospitals from India, Thailand and Malaysia in one place. Get cost estimates and free consultations.",
    image: IMG.expo,
    host: "AKBH Medical Team",
    fee: "Free",
    seats: 500,
    booked: 386,
    agenda: ["Hospital stalls open all day", "Free doctor consultation (11 AM - 4 PM)", "Visa and travel help desk"],
  },
  {
    id: 2,
    title: "Free Health Screening Camp",
    type: "Health Camp",
    start: "2026-12-20T10:00:00",
    end: "2026-12-20T16:00:00",
    location: "Mirpur, Dhaka",
    city: "Dhaka",
    mode: "In-person",
    desc: "Meet our team, get a basic health check, and learn how to plan treatment at partner hospitals.",
    image: IMG.camp,
    host: "AKBH Medical Team",
    fee: "Free",
    seats: 150,
    booked: 142,
    agenda: ["Blood pressure and sugar check", "BMI and eye check", "One-to-one treatment guidance"],
  },
  {
    id: 3,
    title: "Medical Tourism Info Session",
    type: "Webinar",
    start: "2026-12-27T17:00:00",
    end: "2026-12-27T18:30:00",
    location: "Live on Zoom",
    mode: "Online",
    desc: "Learn how treatment abroad works: hospitals, visa, cost estimates, and what support you get.",
    image: IMG.webinar,
    host: "Patient Support Desk",
    fee: "Free",
    seats: 300,
    booked: 120,
    link: "",
    agenda: ["How to choose a hospital", "Visa and documents", "Live Q&A"],
  },
  {
    id: 4,
    title: "Partner Hospital Visit Program",
    type: "Hospital Visit",
    start: "2027-01-18T09:00:00",
    end: "2027-01-20T17:00:00",
    location: "Chennai, India",
    city: "Chennai",
    mode: "In-person",
    desc: "A guided visit to our partner hospitals to see the facilities and meet the specialists.",
    image: IMG.hospital,
    host: "AKBH Travel Team",
    fee: "BDT 15,000",
    seats: 20,
    booked: 20,
    agenda: ["Day 1: Hospital tour", "Day 2: Meet the specialists", "Day 3: City and hotel visit"],
  },
  {
    id: 5,
    title: "Patient & Family Support Workshop",
    type: "Seminar",
    start: "2027-01-25T15:00:00",
    end: "2027-01-25T17:00:00",
    location: "Dhanmondi, Dhaka",
    city: "Dhaka",
    mode: "In-person",
    desc: "Practical guidance for patients and families on preparing documents, travel, and recovery.",
    image: IMG.workshop,
    host: "Patient Support Desk",
    fee: "Free",
    seats: 80,
    booked: 31,
  },
  {
    id: 6,
    title: "Cancer Awareness Seminar",
    type: "Seminar",
    start: "2026-10-20T14:00:00",
    end: "2026-10-20T17:00:00",
    location: "Dhaka, Bangladesh",
    city: "Dhaka",
    mode: "In-person",
    desc: "Specialists shared early signs, screening, and treatment options in an open Q&A session.",
    image: IMG.seminar,
    host: "Partner Oncology Team",
    fee: "Free",
    attended: 220,
  },
  {
    id: 7,
    title: "Meet the Specialist Webinar",
    type: "Webinar",
    start: "2026-09-30T18:00:00",
    end: "2026-09-30T19:00:00",
    location: "Live on Zoom",
    mode: "Online",
    desc: "An online session where patients asked questions directly to partner hospital doctors.",
    image: IMG.doctor,
    host: "Partner Hospital Doctors",
    fee: "Free",
    attended: 540,
  },
  {
    id: 8,
    title: "Community Health Camp",
    type: "Health Camp",
    start: "2026-08-15T10:00:00",
    end: "2026-08-15T15:00:00",
    location: "Chattogram, Bangladesh",
    city: "Chattogram",
    mode: "In-person",
    desc: "Free check-ups and guidance for families, together with local doctors and volunteers.",
    image: IMG.community,
    host: "AKBH Medical Team",
    fee: "Free",
    attended: 410,
  },
];

/* ---------------------------- HELPERS ---------------------------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const TABS = [
  { key: "running", label: "Live Now" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past Events" },
];

const ms = (iso) => new Date(iso).getTime();

/* Upcoming / running / past - "ekhon" er sathe milie */
const statusOf = (e, now) => {
  if (now < ms(e.start)) return "upcoming";
  if (now <= ms(e.end)) return "running";
  return "past";
};

const sameDay = (a, b) => {
  const x = new Date(a);
  const y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
};

const fmtTime = (iso) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const fmtShort = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

/* "Sat, 20 December 2026" ba "11 Dec - 14 Dec 2026" */
const dateText = (e) => {
  if (sameDay(e.start, e.end)) {
    return new Date(e.start).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  }
  return `${fmtShort(e.start)} - ${fmtShort(e.end)} ${new Date(e.end).getFullYear()}`;
};

const timeText = (e) => {
  if (sameDay(e.start, e.end)) return `${fmtTime(e.start)} - ${fmtTime(e.end)}`;
  return `Starts ${fmtTime(e.start)} · Ends ${fmtTime(e.end)}`;
};

const dayCount = (e) => {
  const a = new Date(e.start);
  const b = new Date(e.end);
  const d1 = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const d2 = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((d2 - d1) / 86400000) + 1;
};

const getParts = (left) => {
  const total = Math.max(0, Math.floor(left / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
};

const seatsLeft = (e) => (typeof e.seats === "number" ? Math.max(0, e.seats - (e.booked || 0)) : null);

const isFree = (e) => typeof e.fee === "string" && e.fee.trim().toLowerCase() === "free";

const number = (n) => n.toLocaleString("en-US");

const mapLink = (place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

/* Calendar (.ics) file - Google/Outlook/Phone calendar e add kora jay */
const pad = (n) => String(n).padStart(2, "0");
const icsDate = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
};
const icsText = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

const downloadIcs = (e) => {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AKBH Medical//Events//EN",
    "BEGIN:VEVENT",
    `UID:akbh-event-${e.id}@akbh`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(e.start)}`,
    `DTEND:${icsDate(e.end)}`,
    `SUMMARY:${icsText(e.title)}`,
    `DESCRIPTION:${icsText(e.desc)}`,
    `LOCATION:${icsText(e.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* "ekhon" er shomoy - prottek 30 second e update hoy, jate event nijei Upcoming -> Live -> Past e jay */
const useNow = (every) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [every]);
  const refresh = useCallback(() => setNow(Date.now()), []);
  return [now, refresh];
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

const CalendarIcon = ({ size = 16 }) => (
  <svg {...base} width={size} height={size}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M8 3v4M16 3v4M3 10h18" />
  </svg>
);

const ClockIcon = () => (
  <svg {...base} width="16" height="16">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const PinIcon = () => (
  <svg {...base} width="16" height="16">
    <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

const VideoIcon = () => (
  <svg {...base} width="16" height="16">
    <rect x="3" y="6" width="13" height="12" rx="2" />
    <path d="M16 10l5-3v10l-5-3" />
  </svg>
);

const UserIcon = () => (
  <svg {...base} width="16" height="16">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);

const TicketIcon = () => (
  <svg {...base} width="16" height="16">
    <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" />
    <path d="M13 6v12" strokeDasharray="2 2" />
  </svg>
);

const UsersIcon = ({ size = 16 }) => (
  <svg {...base} width={size} height={size}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" />
  </svg>
);

const CityIcon = ({ size = 16 }) => (
  <svg {...base} width={size} height={size}>
    <path d="M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13" />
    <path d="M13 10h3M13 14h3M13 18h3" />
  </svg>
);

const GiftIcon = ({ size = 16 }) => (
  <svg {...base} width={size} height={size}>
    <rect x="3" y="8" width="18" height="5" rx="1" />
    <path d="M5 13v8h14v-8M12 8v13" />
    <path d="M12 8S10.5 3 8 4s1 4 4 4zM12 8s1.5-5 4-4-1 4-4 4z" />
  </svg>
);

const ArrowIcon = () => (
  <svg {...base} width="14" height="14" strokeWidth="2">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

const CloseIcon = () => (
  <svg {...base} width="20" height="20" strokeWidth="2">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const CheckIcon = () => (
  <svg {...base} width="15" height="15" strokeWidth="2.2">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const CrossIcon = () => (
  <svg {...base} width="40" height="40" strokeWidth="1.6">
    <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
  </svg>
);

/* ------------------- Scroll reveal ------------------- */
const Reveal = ({ children, className = "", delay = 0, direction = "up" }) => {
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
    <div ref={ref} className={`ev-reveal ev-reveal--${direction} ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </div>
  );
};

/* ------------------- Countdown ------------------- */
/* target e pouchale onEnd chalay (event Upcoming -> Live, ba Live -> Past) */
const Countdown = ({ target, label, onEnd }) => {
  const [left, setLeft] = useState(() => ms(target) - Date.now());
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  useEffect(() => {
    setLeft(ms(target) - Date.now());
    const id = setInterval(() => {
      const l = ms(target) - Date.now();
      setLeft(l);
      if (l <= 0) {
        clearInterval(id);
        if (endRef.current) endRef.current();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  const { days, hours, minutes, seconds } = getParts(left);
  const items = [
    ["Days", days],
    ["Hours", hours],
    ["Minutes", minutes],
    ["Seconds", seconds],
  ];

  return (
    <div className="ev-count-wrap">
      <span className="ev-count-label">{label}</span>
      <div className="ev-count" role="timer" aria-label={label}>
        {items.map(([name, value]) => (
          <div className="ev-count-box" key={name}>
            <strong>{String(value).padStart(2, "0")}</strong>
            <span>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* Image na thakle ba load na hole placeholder. src bodlale abar try korbe. */
const Cover = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  return (
    <div className={`ev-cover ${failed ? "ev-cover--empty" : ""} ${className}`}>
      {failed ? <CrossIcon /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
};

const DateBadge = ({ iso, past }) => {
  const d = new Date(iso);
  return (
    <div className={`ev-date ${past ? "is-past" : ""}`} aria-hidden="true">
      <strong>{d.getDate()}</strong>
      <span>{MONTHS[d.getMonth()]}</span>
    </div>
  );
};

const STATUS_LABEL = { running: "Live Now", upcoming: "Upcoming", past: "Ended" };

const StatusBadge = ({ status }) => (
  <span className={`ev-status ev-status--${status}`}>
    {status === "running" && <i className="ev-live-dot" aria-hidden="true" />}
    {STATUS_LABEL[status]}
  </span>
);

/* Live event koto ta egiyeche */
const ProgressBar = ({ e, now }) => {
  const total = ms(e.end) - ms(e.start);
  const pct = total > 0 ? Math.min(100, Math.max(0, ((now - ms(e.start)) / total) * 100)) : 100;
  const days = dayCount(e);
  const today = Math.min(days, Math.max(1, Math.floor((now - new Date(e.start).setHours(0, 0, 0, 0)) / 86400000) + 1));
  return (
    <div className="ev-progress">
      <div className="ev-progress-top">
        <span>{days > 1 ? `Day ${today} of ${days}` : "In progress"}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="ev-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/* Seat koyta baki */
const Seats = ({ e }) => {
  const left = seatsLeft(e);
  if (left === null) return null;
  const pct = e.seats > 0 ? Math.min(100, ((e.booked || 0) / e.seats) * 100) : 100;
  const few = left > 0 && left <= 10;
  return (
    <div className={`ev-seats ${left === 0 ? "is-full" : few ? "is-few" : ""}`}>
      <div className="ev-seats-top">
        <span>{left === 0 ? "Fully booked" : few ? `Only ${left} seats left` : `${number(left)} seats left`}</span>
        <span>
          {number(e.booked || 0)}/{number(e.seats)}
        </span>
      </div>
      <div className="ev-seats-bar">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/* "/..." React Router, "http..." notun tab */
const ActionLink = ({ to, className, children }) => {
  if (/^https?:\/\//i.test(to)) {
    return (
      <a href={to} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
};

/* Status onujayi main button */
const mainAction = (e, status) => {
  if (status === "running") {
    if (e.mode === "Online") return { to: e.link || "/contact", label: "Join Live" };
    return { to: mapLink(e.location), label: "Get Directions" };
  }
  if (status === "upcoming") {
    return seatsLeft(e) === 0 ? { to: "/contact", label: "Join Waitlist" } : { to: "/contact", label: "Register Now" };
  }
  return { to: "/gallery", label: "View Photos" };
};

/* ------------------- Details popup ------------------- */
const EventModal = ({ e, status, now, onClose, onTimeUp }) => {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (closeRef.current) closeRef.current.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  const action = mainAction(e, status);
  const hasAgenda = Array.isArray(e.agenda) && e.agenda.length > 0;

  return (
    <div className="ev-modal-overlay" onMouseDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="ev-modal" role="dialog" aria-modal="true" aria-label={e.title}>
        <button ref={closeRef} type="button" className="ev-modal-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>

        <div className="ev-modal-media">
          <Cover src={e.image} alt={e.title} className="ev-modal-cover" />
          <StatusBadge status={status} />
        </div>

        <div className="ev-modal-body">
          <span className="ev-modal-type">{e.type}</span>
          <h2>{e.title}</h2>
          <p>{e.desc}</p>

          <ul className="ev-info">
            <li>
              <CalendarIcon />
              <span>
                <small>Date</small>
                {dateText(e)}
              </span>
            </li>
            <li>
              <ClockIcon />
              <span>
                <small>Time</small>
                {timeText(e)}
              </span>
            </li>
            <li>
              {e.mode === "Online" ? <VideoIcon /> : <PinIcon />}
              <span>
                <small>{e.mode === "Online" ? "Online" : "Venue"}</small>
                {e.location}
              </span>
            </li>
            {e.host && (
              <li>
                <UserIcon />
                <span>
                  <small>Hosted by</small>
                  {e.host}
                </span>
              </li>
            )}
            {e.fee && (
              <li>
                <TicketIcon />
                <span>
                  <small>Fee</small>
                  {e.fee}
                </span>
              </li>
            )}
            {status === "past" && typeof e.attended === "number" && (
              <li>
                <UsersIcon />
                <span>
                  <small>People joined</small>
                  {number(e.attended)}+
                </span>
              </li>
            )}
          </ul>

          {status === "running" && <ProgressBar e={e} now={now} />}
          {status === "upcoming" && <Seats e={e} />}
          {status === "upcoming" && <Countdown target={e.start} label="Starts in" onEnd={onTimeUp} />}
          {status === "running" && <Countdown target={e.end} label="Ends in" onEnd={onTimeUp} />}

          {hasAgenda && (
            <div className="ev-agenda">
              <h3>What to expect</h3>
              <ul>
                {e.agenda.map((a) => (
                  <li key={a}>
                    <CheckIcon /> {a}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="ev-modal-actions">
            <ActionLink to={action.to} className="ev-btn">
              {action.label} <ArrowIcon />
            </ActionLink>
            {status === "upcoming" && (
              <button type="button" className="ev-btn ev-btn--ghost" onClick={() => downloadIcs(e)}>
                <CalendarIcon /> Add to Calendar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------- PAGE ---------------------------- */
const Events = () => {
  const [now, refresh] = useNow(30000);
  const [tab, setTab] = useState(null); // null = nijei bachai (Live thakle Live, na hole Upcoming)
  const [type, setType] = useState("All");
  const [openId, setOpenId] = useState(null);

  /* Status onujayi bhag */
  const groups = useMemo(() => {
    const out = { running: [], upcoming: [], past: [] };
    EVENTS.forEach((e) => out[statusOf(e, now)].push(e));
    out.running.sort((a, b) => ms(a.end) - ms(b.end));
    out.upcoming.sort((a, b) => ms(a.start) - ms(b.start));
    out.past.sort((a, b) => ms(b.start) - ms(a.start));
    return out;
  }, [now]);

  const autoTab = groups.running.length ? "running" : groups.upcoming.length ? "upcoming" : "past";
  const activeTab = tab || autoTab;
  const source = groups[activeTab];

  /* Info card er hisab */
  const stats = useMemo(() => {
    const cities = {};
    EVENTS.forEach((e) => {
      if (e.mode !== "Online" && e.city && e.city.trim()) cities[e.city.trim().toLowerCase()] = true;
    });
    const reached = groups.past.reduce((sum, e) => sum + (typeof e.attended === "number" ? e.attended : 0), 0);
    const freeOpen = groups.running.concat(groups.upcoming).filter(isFree).length;
    return [
      { key: "held", icon: <CalendarIcon size={22} />, value: number(groups.past.length), label: "Events held", note: "Camps, seminars and webinars" },
      { key: "reached", icon: <UsersIcon size={22} />, value: `${number(reached)}+`, label: "People reached", note: "Joined our past events" },
      { key: "cities", icon: <CityIcon size={22} />, value: number(Object.keys(cities).length), label: "Cities covered", note: "In Bangladesh and abroad" },
      { key: "free", icon: <GiftIcon size={22} />, value: number(freeOpen), label: "Free to join", note: "Live and upcoming events" },
    ];
  }, [groups]);

  /* Ei tab e je type gula ache shudhu shegula chip e */
  const typeCounts = useMemo(() => {
    const c = {};
    source.forEach((e) => {
      c[e.type] = (c[e.type] || 0) + 1;
    });
    return c;
  }, [source]);
  const chips = ["All"].concat(TYPES.filter((t) => typeCounts[t]));

  useEffect(() => {
    if (type !== "All" && !typeCounts[type]) setType("All");
  }, [typeCounts, type]);

  const byType = type === "All" ? source : source.filter((e) => e.type === type);

  // Live/Upcoming tab e (All type) prothom event ta boro card e
  const featured = type === "All" && activeTab !== "past" ? source[0] : null;
  const list = featured ? byType.filter((e) => e.id !== featured.id) : byType;

  const openEvent = EVENTS.find((e) => e.id === openId) || null;

  const changeTab = (key) => {
    setTab(key);
    setType("All");
  };

  const EMPTY = {
    running: { title: "No event is live right now", text: "See what is coming up next and save your seat." },
    upcoming: { title: "No upcoming events right now", text: "New events are coming soon. Contact us and we will let you know." },
    past: { title: "No past events found", text: "Try a different event type." },
  };

  return (
    <main className="ev-page">
      {/* ================= HERO ================= */}
      <section className="ev-hero">
        <div className="ev-blob ev-blob--one" aria-hidden="true" />
        <div className="ev-blob ev-blob--two" aria-hidden="true" />

        <div className="ev-container ev-hero-inner">
          <span className="ev-badge ev-in" style={{ "--d": "0s" }}>
            Events
          </span>
          <h1 className="ev-hero-title ev-in" style={{ "--d": "0.1s" }}>
            Meet us, learn more, <em>and ask anything</em>
          </h1>
          <p className="ev-hero-desc ev-in" style={{ "--d": "0.2s" }}>
            Join our health camps, seminars, webinars, and hospital visits to understand your treatment options and meet the people who will guide you.
          </p>

          <div className="ev-tabs ev-in" style={{ "--d": "0.3s" }} role="tablist" aria-label="Event time">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTab === t.key}
                className={`ev-tab ev-tab--${t.key} ${activeTab === t.key ? "is-active" : ""}`}
                onClick={() => changeTab(t.key)}
              >
                {t.key === "running" && groups.running.length > 0 && <i className="ev-live-dot" aria-hidden="true" />}
                {t.label} <em>{groups[t.key].length}</em>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= INFO CARDS ================= */}
      <section className="ev-stats-wrap" aria-label="Event highlights">
        <div className="ev-container">
          <div className="ev-stats">
            {stats.map((s, i) => (
              <Reveal key={s.key} delay={i * 0.08} className="ev-stat-wrap">
                <div className={`ev-stat ev-stat--${s.key}`}>
                  <span className="ev-stat-icon">{s.icon}</span>
                  <div>
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                    <small>{s.note}</small>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTENT ================= */}
      <section className="ev-section">
        <div className="ev-container">
          {/* Type chips */}
          {chips.length > 2 && (
            <div className="ev-chips" role="group" aria-label="Event type">
              {chips.map((t) => (
                <button key={t} type="button" aria-pressed={type === t} className={`ev-chip ${type === t ? "is-active" : ""}`} onClick={() => setType(t)}>
                  {t} <em>{t === "All" ? source.length : typeCounts[t]}</em>
                </button>
              ))}
            </div>
          )}

          {/* Featured (Live ba sobcheye kacher Upcoming) */}
          {featured && (
            <Reveal className="ev-featured-wrap" key={`f-${activeTab}-${featured.id}`}>
              <article className={`ev-featured ${activeTab === "running" ? "is-live" : ""}`}>
                <div className="ev-featured-media">
                  <Cover src={featured.image} alt={featured.title} className="ev-featured-cover" />
                  <span className="ev-type ev-type--featured">{featured.type}</span>
                </div>
                <div className="ev-featured-body">
                  {activeTab === "running" ? (
                    <span className="ev-flag ev-flag--live">
                      <i className="ev-live-dot" aria-hidden="true" /> Happening Now
                    </span>
                  ) : (
                    <span className="ev-flag">Next Event</span>
                  )}
                  <h2>{featured.title}</h2>
                  <p>{featured.desc}</p>

                  <ul className="ev-meta">
                    <li>
                      <CalendarIcon /> {dateText(featured)}
                    </li>
                    <li>
                      <ClockIcon /> {timeText(featured)}
                    </li>
                    <li>
                      {featured.mode === "Online" ? <VideoIcon /> : <PinIcon />} {featured.location}
                    </li>
                    {featured.fee && (
                      <li>
                        <TicketIcon /> {featured.fee}
                      </li>
                    )}
                  </ul>

                  {activeTab === "running" ? <ProgressBar e={featured} now={now} /> : <Seats e={featured} />}

                  <Countdown
                    target={activeTab === "running" ? featured.end : featured.start}
                    label={activeTab === "running" ? "Ends in" : "Starts in"}
                    onEnd={refresh}
                  />

                  <div className="ev-featured-actions">
                    <ActionLink to={mainAction(featured, activeTab).to} className="ev-btn">
                      {mainAction(featured, activeTab).label} <ArrowIcon />
                    </ActionLink>
                    <button type="button" className="ev-btn ev-btn--ghost" onClick={() => setOpenId(featured.id)}>
                      Details
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {/* Grid. key => tab/filter bodlale animation abar chole */}
          {list.length > 0 ? (
            <div className="ev-grid" key={`${activeTab}-${type}`}>
              {list.map((e, i) => {
                const action = mainAction(e, activeTab);
                const isPast = activeTab === "past";
                return (
                  <Reveal key={e.id} delay={Math.min(i, 5) * 0.08} className="ev-card-wrap">
                    <article className={`ev-card ${isPast ? "is-past" : ""} ${activeTab === "running" ? "is-live" : ""}`}>
                      <div className="ev-card-top">
                        <Cover src={e.image} alt={e.title} className="ev-card-cover" />
                        <DateBadge iso={e.start} past={isPast} />
                        <span className="ev-type">{e.type}</span>
                        <StatusBadge status={activeTab} />
                      </div>

                      <div className="ev-card-body">
                        <h3>{e.title}</h3>
                        <p>{e.desc}</p>

                        <ul className="ev-meta ev-meta--sm">
                          <li>
                            <CalendarIcon /> {dateText(e)}
                          </li>
                          <li>
                            <ClockIcon /> {timeText(e)}
                          </li>
                          <li>
                            {e.mode === "Online" ? <VideoIcon /> : <PinIcon />} {e.location}
                          </li>
                        </ul>

                        <div className="ev-tags">
                          {e.fee && <span className={`ev-tag ${isFree(e) ? "ev-tag--free" : ""}`}>{e.fee}</span>}
                          <span className="ev-tag">{e.mode}</span>
                          {dayCount(e) > 1 && <span className="ev-tag">{dayCount(e)} days</span>}
                          {isPast && typeof e.attended === "number" && <span className="ev-tag ev-tag--muted">{number(e.attended)}+ joined</span>}
                        </div>

                        {activeTab === "upcoming" && <Seats e={e} />}
                        {activeTab === "running" && <ProgressBar e={e} now={now} />}

                        <div className="ev-card-actions">
                          <ActionLink to={action.to} className={`ev-more ${isPast ? "ev-more--muted" : ""}`}>
                            {action.label} <ArrowIcon />
                          </ActionLink>
                          <button type="button" className="ev-details" onClick={() => setOpenId(e.id)}>
                            Details
                          </button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            !featured && (
              <div className="ev-empty">
                <h3>{EMPTY[activeTab].title}</h3>
                <p>{EMPTY[activeTab].text}</p>
                {type !== "All" && (
                  <button type="button" className="ev-btn ev-btn--ghost" onClick={() => setType("All")}>
                    Show all types
                  </button>
                )}
                {type === "All" && activeTab === "running" && groups.upcoming.length > 0 && (
                  <button type="button" className="ev-btn" onClick={() => changeTab("upcoming")}>
                    See upcoming events <ArrowIcon />
                  </button>
                )}
              </div>
            )
          )}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="ev-cta-wrap">
        <div className="ev-container">
          <Reveal className="ev-cta">
            <div>
              <h2>Do not want to miss our next event?</h2>
              <p>Contact us and our team will keep you updated about upcoming camps, seminars, and webinars.</p>
            </div>
            <Link to="/contact" className="ev-btn ev-btn--white">
              Contact Us <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ================= DETAILS POPUP ================= */}
      {openEvent && <EventModal e={openEvent} status={statusOf(openEvent, now)} now={now} onClose={() => setOpenId(null)} onTimeUp={refresh} />}
    </main>
  );
};

export default Events;
