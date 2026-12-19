import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "../../Css/WhatsAppButton.css";

/* =====================================================
   WHATSAPP FLOATING BUTTON ("wa-" class)
   Page er dan dike niche bhese thake. Click korle WhatsApp e chat khole.

   EKHON: nicher STATIC number/lekha.
   SHOB PAGE E: App.jsx / Layout e ekbar boshan (BrowserRouter er bhetore).
   /admin page gula te nijei lukay.

   PORE:  admin panel theke ashle shudhu props pathalei hobe:
          <WhatsAppButton number={settings.whatsapp} message="..." />
   ===================================================== */

/* Desh er code shoho, + / space / dash chara (jemon 8801XXXXXXXXX) */
const WHATSAPP_NUMBER = "+8801335-075563";
const DEFAULT_MESSAGE = "Hello, I would like to know about medical treatment abroad.";
const LABEL = "Chat with us";

/* Ei path gula te button dekhabe na (admin panel, login) */
const HIDE_ON = ["/admin", "/login"];

/* "+880 1XXX-XXXXXX" -> "8801XXXXXXXXX" (wa.me shudhu digit nay) */
const onlyDigits = (v) => String(v || "").replace(/\D/g, "");

const WaIcon = ({ size = 30 }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" fill="currentColor">
    <path d="M16.04 3C9.06 3 3.4 8.6 3.4 15.52c0 2.37.67 4.6 1.84 6.5L3.2 29l7.17-2.05a12.7 12.7 0 0 0 5.67 1.34h.01c6.97 0 12.63-5.6 12.63-12.52C28.68 8.6 23.02 3 16.040 3zm0 22.9h-.01a10.5 10.5 0 0 1-5.32-1.45l-.38-.22-4.25 1.21 1.14-4.1-.25-.4a10.3 10.3 0 0 1-1.6-5.42c0-5.73 4.7-10.4 10.48-10.4 5.77 0 10.47 4.67 10.47 10.4 0 5.72-4.7 10.38-10.48 10.38zm5.74-7.78c-.31-.16-1.86-.91-2.15-1.02-.29-.1-.5-.16-.71.16-.21.31-.82 1.02-1 1.23-.19.2-.37.23-.68.08-.31-.16-1.33-.49-2.53-1.55-.94-.83-1.57-1.85-1.75-2.16-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.2.05-.39-.03-.54-.08-.16-.71-1.69-.97-2.32-.26-.61-.52-.53-.71-.54h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.6 0 1.54 1.13 3.02 1.28 3.23.16.2 2.22 3.37 5.38 4.72.75.32 1.34.51 1.8.66.75.24 1.44.2 1.98.12.6-.09 1.86-.75 2.12-1.48.26-.73.26-1.35.18-1.48-.08-.13-.29-.21-.6-.36z" />
  </svg>
);

const WhatsAppButton = ({ number = WHATSAPP_NUMBER, message = DEFAULT_MESSAGE, label = LABEL }) => {
  const { pathname } = useLocation();
  const [shown, setShown] = useState(false);
  const digits = onlyDigits(number);
  const hidden = HIDE_ON.some((p) => pathname === p || pathname.indexOf(`${p}/`) === 0);

  // Page load er ektu pore ashe, jate prothomei chokh e na lage
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 800);
    return () => clearTimeout(t);
  }, []);

  if (!digits || hidden) return null; // number na thakle / admin page e dekhabe na

  const href = `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`wa-float ${shown ? "is-shown" : ""}`}
      aria-label={`${label} on WhatsApp`}
    >
      <span className="wa-tip">{label}</span>
      <span className="wa-btn">
        <span className="wa-ring" aria-hidden="true" />
        <WaIcon />
      </span>
    </a>
  );
};

export default WhatsAppButton;