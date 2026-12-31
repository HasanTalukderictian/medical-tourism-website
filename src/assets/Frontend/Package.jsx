import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../../Css/Package.css";
import { API_URL } from "../../components/api";

import { packages as FALLBACK, categories as FALLBACK_CATS, costText } from "./packageData";
import { Icon, Pic, Reveal } from "./HospitalUi";
import PackageQuery from "./PackageQuery.jsx";

/* =====================================================
   WEBSITE > ALL PACKAGES PAGE  (/packages)
   Route (App.jsx e):  <Route path="packages" element={<Package />} />

   Data:
   1) GET /api/home-packages   (Admin > Home Page > Treatment Packages) — Home section + Header menu er sathe eki
   2) na pele GET /api/packages (purono Admin > Packages)
   3) tao na pele packageData.js er local list

   Header menu er link "/packages#oncology" dile oi card e scroll kore highlight kore.
   ===================================================== */

// Budget range gula BDT lakh e
const budgets = [
  { id: "any", label: "Any budget", min: 0, max: Infinity },
  { id: "low", label: "Under ৳5 Lakh", min: 0, max: 5 },
  { id: "mid", label: "৳5 – ৳15 Lakh", min: 5, max: 15 },
  { id: "high", label: "Above ৳15 Lakh", min: 15, max: Infinity },
];

/* Admin e je icon bachai kora hoy, setai treatment er filter (category) */
const ICON_LABELS = {
  heart: "Heart",
  ribbon: "Cancer",
  bone: "Bone & Joint",
  brain: "Neuro & Spine",
  eye: "Eye",
  female: "Women",
  tooth: "Dental",
  kidney: "Kidney",
  lungs: "Lungs",
  baby: "Child",
  stomach: "Stomach",
  stetho: "General",
};

const DEFAULT_COLOR = "#689f38";
const DEFAULT_QUOTE_LINK = "/services/medical-consultation";

/* Bangla digit -> English digit */
const toEnDigits = (s) => String(s || "").replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));

/* "৳3,50,000 – ৳9,00,000" / "Starting from ৳2,50,000" / "৳3 – ৳12 Lakh"  ->  { min, max } lakh e
   Kono shonkha na pele { min: null, max: null } (shudhu "Any budget" e dekhabe) */
export const parseCostLakh = (text) => {
  const t = toEnDigits(text).toLowerCase();
  const nums = (t.match(/\d[\d,]*(\.\d+)?/g) || [])
    .map((n) => parseFloat(n.replace(/,/g, "")))
    .filter((n) => !Number.isNaN(n));
  if (!nums.length) return { min: null, max: null };

  const inLakh = /lakh|lac|লাখ/.test(t);
  const toLakh = (n) => (inLakh || n < 1000 ? n : n / 100000);
  const vals = nums.map(toLakh);
  const min = Math.min(...vals);
  const single = vals.length === 1;
  const upTo = /up\s?to/.test(t) && single; // "Up to ৳5 Lakh" -> 0 theke 5
  const fromOnly = !upTo && /starting|from|above|থেকে/.test(t) && single;
  const max = fromOnly ? Infinity : Math.max(...vals);
  return { min: upTo ? 0 : min, max };
};

/* API theke asha chobir link -> puro URL
   "/storage/a.jpg", "storage/a.jpg", "packages/a.jpg", "http://localhost/storage/a.jpg" -> backend er thik address */
const API_BASE = new URL(API_URL, window.location.origin).href.replace(/\/+$/, "").replace(/\/api$/, "");

export const toImageUrl = (value) => {
  const src = String(value || "").trim().replace(/\\/g, "/");
  if (!src) return "";
  if (/^(data:|blob:|\/\/)/i.test(src)) return src;

  if (/^https?:\/\//i.test(src)) {
    // Backend er APP_URL bhul thakle (localhost) API er address boshai
    const local = src.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/.*)$/i);
    return local ? API_BASE + local[1] : src;
  }

  const path = src.replace(/^\/+/, "").replace(/^public\//, "");
  // "packages/a.jpg" er moto folder path hole Laravel er /storage e thake
  const known = src.startsWith("/") || /^(storage|uploads|images|img|assets)\//i.test(path);
  return `${API_BASE}/${known ? path : `storage/${path}`}`;
};

const pickImage = (p) => toImageUrl(p.image_url || p.image || p.image_path || p.photo || p.thumbnail);

/* /api/home-packages er item -> card */
const fromHomePackage = (p, i) => {
  // Estimated cost: API je naame-i pathak (estimated_cost / cost_text / cost_min-cost_max)
  const cost = String(
    p.estimated_cost || p.cost_text || (p.cost_min != null ? costText(p) : "")
  ).trim();
  const { min, max } = parseCostLakh(cost);
  return {
    id: p.id != null ? String(p.id) : p.slug || String(i),
    slug: p.slug || "",
    title: p.title || "",
    icon: p.icon || "heart",
    color: p.color || DEFAULT_COLOR,
    image: pickImage(p),
    items: Array.isArray(p.items) ? p.items.filter(Boolean) : [],
    cost,
    min,
    max,
    category: p.icon || "heart",
    link: (p.link || "").trim(),
    popular: !!p.is_popular,
  };
};

/* Purono /api/packages ba packageData.js er item -> card */
const fromOldPackage = (p, i) => ({
  id: p.id != null ? String(p.id) : p.slug || String(i),
  slug: p.slug || "",
  title: p.title || "",
  icon: p.icon || "heart",
  color: p.color || DEFAULT_COLOR,
  image: p.image_url || p.image || "",
  items: Array.isArray(p.items) ? p.items : [],
  cost: p.cost_text || (p.cost_min != null ? costText(p) : ""),
  min: p.cost_min != null ? Number(p.cost_min) : null,
  max: p.cost_max != null ? Number(p.cost_max) : null,
  category: p.category || "",
  link: (p.link || "").trim(),
  popular: !!p.is_popular,
});

/* Home packages theke filter tab (je icon gula ache, admin er order e) */
const tabsFromIcons = (cards) => {
  const seen = [];
  cards.forEach((c) => {
    if (c.category && !seen.includes(c.category)) seen.push(c.category);
  });
  return seen.map((id) => ({ id, label: ICON_LABELS[id] || id, icon: id }));
};

const getJson = (url, signal) =>
  fetch(url, { headers: { Accept: "application/json" }, signal }).then((r) =>
    r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))
  );

const Package = () => {
  const [all, setAll] = useState(() => FALLBACK.map(fromOldPackage));
  const [cats, setCats] = useState(FALLBACK_CATS);
  const [quoteLink, setQuoteLink] = useState(DEFAULT_QUOTE_LINK);
  const [loaded, setLoaded] = useState(false);
  const [cat, setCat] = useState("all");
  const [budget, setBudget] = useState("any");
  const [target, setTarget] = useState("");
  const location = useLocation();

  // API theke package ana (age home-packages, na pele purono packages)
  useEffect(() => {
    const ctrl = new AbortController();

    getJson(`${API_URL}/home-packages`, ctrl.signal)
      .then((res) => {
        const data = (res && res.data) || {};
        const list = Array.isArray(data.packages) ? data.packages : [];
        const cards = list.filter((p) => p.is_active !== false).map(fromHomePackage);
        if (!cards.length) throw new Error("No home packages");
        setAll(cards);
        setCats(tabsFromIcons(cards));
        if (data.settings && data.settings.quote_link) setQuoteLink(data.settings.quote_link);
      })
      .catch((err) => {
        if (err.name === "AbortError") throw err;
        // Fallback: purono /api/packages
        return getJson(`${API_URL}/packages`, ctrl.signal).then((res) => {
          if (res && res.data && Array.isArray(res.data.items) && res.data.items.length) {
            setAll(res.data.items.map((p, i) => ({ ...fromOldPackage(p, i), image: pickImage(p) })));
            if (res.data.categories && res.data.categories.length) setCats(res.data.categories);
          }
        });
      })
      .catch(() => {
        /* server off hole local fallback cholbe */
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoaded(true);
      });

    return () => ctrl.abort();
  }, []);

  // "/packages#oncology" -> oi card e scroll + kichukkhon highlight
  useEffect(() => {
    const slug = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!slug || !loaded) return undefined;

    // filter er karone card lukano thakle filter muche dei
    setCat("all");
    setBudget("any");
    setTarget(slug);

    const t1 = setTimeout(() => {
      const el = document.getElementById(`pkg-${slug}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
    const t2 = setTimeout(() => setTarget(""), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [location.hash, loaded]);

  const list = useMemo(() => {
    const b = budgets.find((x) => x.id === budget) || budgets[0];
    return all.filter((p) => {
      const okCat = cat === "all" || p.category === cat;
      // dam jana na thakle shudhu "Any budget" e dekhay
      const okBudget = b.id === "any" || (p.min != null && p.max != null && p.min <= b.max && p.max >= b.min);
      return okCat && okBudget;
    });
  }, [all, cat, budget]);

  const reset = () => {
    setCat("all");
    setBudget("any");
  };

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tabs = [{ id: "all", label: "All", icon: "award" }].concat(cats);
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

          <a href="#pk-list" className="pk-btn hx-in" style={{ "--d": "0.4s" }} onClick={scrollTo("pk-list")}>
            View {all.length} packages <Icon name="arrow" size={16} />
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
            Showing <strong>{list.length}</strong> of {all.length} packages
            {filtered && (
              <button type="button" className="pk-clear" onClick={reset}>Clear filters</button>
            )}
          </p>

          {/* ---- CARDS ---- */}
          {list.length ? (
            <div className="pk-grid">
              {list.map((p, i) => (
                <article
                  key={p.id || p.slug}
                  id={p.slug ? `pkg-${p.slug}` : undefined}
                  className={`pk-card ${p.popular ? "is-popular" : ""} ${target && target === p.slug ? "is-target" : ""}`}
                  style={{ "--c": p.color, "--i": i }}
                >
                  <div className="pk-card-media">
                    <Pic src={p.image} alt={p.title} className="pk-card-pic" />
                    <span className="pk-card-icon"><Icon name={p.icon} size={24} /></span>
                    {p.popular && <span className="pk-popular">★ Most Popular</span>}
                  </div>

                  <div className="pk-card-body">
                    <h3>{p.title}</h3>

                    {/* Treatment list */}
                    {p.items.length > 0 && (
                      <ul className="pk-items">
                        {p.items.map((it) => (
                          <li key={it}>
                            <Icon name="check" size={14} /> {it}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="pk-card-foot">
                      <div className="pk-price">
                        <small>Estimated cost</small>
                        <strong>{p.cost || "Ask for a quote"}</strong>
                      </div>
                    </div>

                    <div className="pk-card-actions">
                      {p.link ? (
                        <Link to={p.link} className="pk-btn pk-btn--sm">
                          View details <Icon name="arrow" size={15} />
                        </Link>
                      ) : null}
                      <a href="#pk-query" className={`pk-btn pk-btn--sm ${p.link ? "pk-btn--soft" : ""}`} onClick={scrollTo("pk-query")}>
                        Get a quote
                      </a>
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

      {/* ================= QUERY FORM ================= */}
      <section className="pk-section pk-section--top0" id="pk-query">
        <div className="pk-container">
          <Reveal className="pk-head" style={{ textAlign: "center" }}>
            <span className="pk-label">Have a question?</span>
            <h2 className="pk-title">Send us your query</h2>
          </Reveal>
          <PackageQuery />
          {quoteLink && quoteLink !== DEFAULT_QUOTE_LINK && (
            <p className="pk-disclaimer" style={{ textAlign: "center" }}>
              Prefer a full consultation? <Link to={quoteLink}>Book a free medical consultation</Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default Package;