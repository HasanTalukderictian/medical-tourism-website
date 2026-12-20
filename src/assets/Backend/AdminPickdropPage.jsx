import { useRef } from "react";
import { useSearchParams } from "react-router-dom";
import "../Backend/Css/AdminPickdrop.css";
import AdminPickdrop from "./AdminPickdrop";
import AdminPickdropContent from "./AdminPickdropContent";

/* =====================================================
   ADMIN > NON MEDICAL > PICK & DROP (duita tab)
   Rakhbe: src/assets/Backend/AdminPickdropPage.jsx
   1) Bookings     -> AdminPickdrop.jsx (website form er booking)
   2) Page content -> AdminPickdropContent.jsx (website page er lekha)
   URL: /admin/non-medical-services/pick-and-drop?tab=content
   ===================================================== */

const VIEWS = [
  { key: "bookings", label: "Bookings" },
  { key: "content", label: "Page content" },
];

const TabIcon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === "content" ? (
      <>
        <path d="M4 20h4L19 9l-4-4L4 16z" />
        <path d="M13.5 6.5l4 4" />
      </>
    ) : (
      <>
        <path d="M3 13h5l1.5 3h5L16 13h5" />
        <path d="M5 5h14l2 8v6H3v-6z" />
      </>
    )}
  </svg>
);

const AdminPickdropPage = () => {
  const [params, setParams] = useSearchParams();
  const view = params.get("tab") === "content" ? "content" : "bookings";
  const dirtyRef = useRef(false); // Page content e save na kora change

  const go = (key) => {
    if (key === view) return;
    if (dirtyRef.current && !window.confirm("You have unsaved changes on this page. Leave without saving?")) return;
    dirtyRef.current = false;
    const next = new URLSearchParams(params);
    if (key === "bookings") next.delete("tab");
    else next.set("tab", key);
    setParams(next, { replace: true });
  };

  return (
    <div className="apd apd-root">
      <div className="apd-switch" role="tablist" aria-label="Pick & Drop admin">
        {VIEWS.map((v) => (
          <button key={v.key} type="button" role="tab" aria-selected={view === v.key} className={view === v.key ? "is-on" : ""} onClick={() => go(v.key)}>
            <TabIcon name={v.key} /> {v.label}
          </button>
        ))}
      </div>
      {view === "content" ? <AdminPickdropContent dirtyRef={dirtyRef} /> : <AdminPickdrop />}
    </div>
  );
};

export default AdminPickdropPage;