import { NavLink, Outlet, useLocation } from "react-router-dom";
import "../Backend/Css/AdminNonMedical.css";

/* =====================================================
   ADMIN > NON MEDICAL SERVICES (group page, "anm-" class)
   Upore tab (Pick & Drop, Transport ...), niche child page (<Outlet />).
   Kono section er page ekhono na banano thakle NonMedicalSoon ("Coming soon") dekhay
   (App.jsx e group er bhetore path="*" route diye).
   Notun page banale shudhu App.jsx e oi child route add korlei hobe.
   ===================================================== */

const BASE = "/admin/non-medical-services";

/* Tab er list. Notun service hole ekhane ek line add korun. */
const SECTIONS = [
  { path: "pick-and-drop", site: "/services/pick-and-drop", label: "Pick & Drop", text: "Airport pick up and drop service page." },
  { path: "transport", site: "/services/transport", label: "Transport", text: "Local transport service page content." },
  { path: "interpreter", site: "/services/interpreter", label: "Interpreter", text: "Interpreter service page content." },
  { path: "local-guide", site: "/services/local-guide", label: "Local Guide", text: "Local guide service page content." },
  { path: "medical-visa", site: "/services/medical-visa-assistance", label: "Medical Visa", text: "Medical visa assistance page content." },
  { path: "air-ticket", site: "/services/air-ticket", label: "Air Ticket", text: "Air ticket booking page content." },
  { path: "hotel", site: "/services/hotel", label: "Hotel", text: "Hotel booking page content." },
];

/* URL theke kon section khola */
const useCurrent = () => {
  const { pathname } = useLocation();
  const slug = pathname.replace(`${BASE}/`, "").split("/")[0];
  return SECTIONS.find((s) => s.path === slug) || null;
};

/* Page ekhono banano hoy nai emon section er jonno */
export const NonMedicalSoon = () => {
  const current = useCurrent();
  return (
    <div className="anm-soon">
      <strong>{current ? current.label : "Not found"}</strong>
      <p>{current ? `${current.text} This admin page is coming soon.` : "Choose a service from the tabs above."}</p>
    </div>
  );
};

const AdminNonMedical = () => {
  const current = useCurrent();

  return (
    <div className="anm">
      <div className="anm-head">
        <div>
          <h2>Non Medical Services</h2>
          <p>Website er non medical service page gular lekha ar chobi ekhan theke bodlan.</p>
        </div>
        {current && current.site && (
          <a href={current.site} target="_blank" rel="noopener noreferrer" className="anm-view">
            View page ↗
          </a>
        )}
      </div>

      <nav className="anm-tabs" aria-label="Non medical services">
        {SECTIONS.map((s) => (
          <NavLink key={s.path} to={`${BASE}/${s.path}`} className="anm-tab">
            {s.label}
          </NavLink>
        ))}
      </nav>

      <div className="anm-body">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminNonMedical;