import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../Css/Package.css";

import { packages, categories, costText, HOTLINE, HOTLINE_LINK } from "./packageData";
import { Icon, Pic, Reveal } from "./HospitalUi";

/* Route (App.jsx e):
   <Route path="packages" element={<Package />} />
   PackageDetails route muche felo — ar lagbe na.
*/

// Budget range gula BDT lakh e
const budgets = [
  { id: "any", label: "Any budget", min: 0, max: Infinity },
  { id: "low", label: "Under ৳5 Lakh", min: 0, max: 5 },
  { id: "mid", label: "৳5 – ৳15 Lakh", min: 5, max: 15 },
  { id: "high", label: "Above ৳15 Lakh", min: 15, max: Infinity },
];

const Package = () => {
  const [cat, setCat] = useState("all");
  const [budget, setBudget] = useState("any");

  const list = useMemo(() => {
    const b = budgets.find((x) => x.id === budget) || budgets[0];
    return packages.filter((p) => {
      const okCat = cat === "all" || p.category === cat;
      // range overlap: package er cost band ar budget band mile kina
      const okBudget = p.costMin <= b.max && p.costMax >= b.min;
      return okCat && okBudget;
    });
  }, [cat, budget]);

  const reset = () => {
    setCat("all");
    setBudget("any");
  };

  const goList = (e) => {
    e.preventDefault();
    const el = document.getElementById("pk-list");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tabs = [{ id: "all", label: "All", icon: "award" }].concat(categories);
  const filtered = cat !== "all" || budget !== "any";

  return (
    <main className="pk-page">
      {/* ================= HERO ================= */}
      <section className="pk-hero">
        <div className="pk-container pk-hero-inner">
          <span className="pk-chip hx-in" style={{ "--d": "0s" }}>
            <Icon name="award" size={16} /> Treatment Packages
          </span>
          <h1 className="hx-in" style={{ "--d": "0.1s" }}>
            All-in-one medical packages, <span>clear prices.</span>
          </h1>
          <p className="hx-in" style={{ "--d": "0.2s" }}>
            Choose a ready-made treatment package at top accredited hospitals. Every package comes with our
            full support, from the first medical opinion to your flight home.
          </p>
          <ul className="pk-hero-points hx-in" style={{ "--d": "0.3s" }}>
            <li><Icon name="check" size={15} /> No hidden charges</li>
            <li><Icon name="check" size={15} /> Free medical opinion</li>
            <li><Icon name="check" size={15} /> Visa & travel support</li>
          </ul>
          <a href="#pk-list" className="pk-btn hx-in" style={{ "--d": "0.4s" }} onClick={goList}>
            View {packages.length} packages <Icon name="arrow" size={16} />
          </a>
        </div>
      </section>

      {/* ================= PACKAGE GRID ================= */}
      <section className="pk-section" id="pk-list">
        <div className="pk-container">
          <Reveal className="pk-head">
            <span className="pk-label">Our Packages</span>
            <h2 className="pk-title">Treatment packages &amp; estimated cost</h2>
          </Reveal>

          {/* ---- FILTERS ---- */}
          <div className="pk-toolbar">
            <div className="pk-cats" role="group" aria-label="Filter by treatment">
              {tabs.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={cat === c.id}
                  className={cat === c.id ? "is-on" : ""}
                  onClick={() => setCat(c.id)}
                >
                  <Icon name={c.icon} size={16} /> {c.label}
                </button>
              ))}
            </div>

            <label className="pk-budget">
              <span>Budget</span>
              <select value={budget} onChange={(e) => setBudget(e.target.value)}>
                {budgets.map((b) => (
                  <option key={b.id} value={b.id}>{b.label}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="pk-count" aria-live="polite">
            Showing <strong>{list.length}</strong> of {packages.length} packages
            {filtered && (
              <button type="button" className="pk-clear" onClick={reset}>Clear filters</button>
            )}
          </p>

          {/* ---- CARDS ---- */}
          {list.length ? (
            <div className="pk-grid">
              {list.map((p, i) => (
                <article key={p.slug} className="pk-card" style={{ "--c": p.color, "--i": i }}>
                  <div className="pk-card-media">
                    <Pic src={p.img} alt={p.title} className="pk-card-pic" />
                    <span className="pk-card-icon"><Icon name={p.icon} size={24} /></span>
                  </div>

                  <div className="pk-card-body">
                    <h3>{p.title}</h3>

                    <div className="pk-card-foot">
                      <div className="pk-price">
                        <small>Estimated cost</small>
                        <strong>{costText(p)}</strong>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="pk-empty" role="status">
              <Icon name="search" size={32} />
              <h3>No package matches these filters</h3>
              <p>Try another treatment or budget, or ask us for a custom package.</p>
              <button type="button" className="pk-btn" onClick={reset}>Show all packages</button>
            </div>
          )}

          <p className="pk-disclaimer">
            <Icon name="shield" size={15} /> Prices are approximate estimates in Bangladeshi Taka. The final cost
            depends on your medical condition and is confirmed by the hospital before you travel.
          </p>
        </div>
      </section>

    
    </main>
  );
};

export default Package;
