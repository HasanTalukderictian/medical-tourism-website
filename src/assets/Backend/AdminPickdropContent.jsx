import { useCallback, useEffect, useRef, useState } from "react";
import "../Backend/Css/AdminPickdrop.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > NON MEDICAL > PICK & DROP > PAGE CONTENT ("apd-" class)
   Rakhbe: src/assets/Backend/AdminPickdropContent.jsx
   Website er Pick & Drop page er lekha, chhobi, city, vehicle bodlano.

   Laravel API:
   GET /api/admin/pick-drop/page   page er lekha + icon list + limit
   PUT /api/admin/pick-drop/page   content (JSON) + hero_image (file) + remove_hero_image
   ===================================================== */

const pageApi = {
  get: () => apiRequest("/admin/pick-drop/page"),
  save: (fd) => apiRequest("/admin/pick-drop/page", { method: "PUT", body: fd }),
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
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3h-3M6 19H3v-3" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  landing: <><path d="M3 20h18" /><path d="M4.5 9.5l1.8-.6 2.6 2.4 3.8-1.2-3.3-5.8 2.1-.7 6 5 3.1-1a1.6 1.6 0 0 1 1 3L6.6 15.3 3 11z" /></>,
  takeoff: <><path d="M3 20h18" /><path d="M3.5 13.5l1.7-.8 2.5 1.4 3.6-1.8-4-4.8 2-.9 6.2 3.6 3-1.4a1.6 1.6 0 0 1 1.4 2.9L7 17.4z" /></>,
  swap: <><path d="M7 4L3 8l4 4" /><path d="M3 8h14" /><path d="M17 20l4-4-4-4" /><path d="M21 16H7" /></>,
  plane: <><path d="M21 4L3 11l7 2.5L12.5 21 21 4z" /><path d="M10 13.5L21 4" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  hospital: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M9 21v-4h6v4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  wheelchair: <><circle cx="10" cy="4.5" r="1.8" /><path d="M10 7v6h6l2 5" /><path d="M10 10h5" /><path d="M7 11.5a5 5 0 1 0 7.5 5.5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  note: <><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><path d="M12 12l6-6" /><circle cx="12" cy="12" r="1" /></>,
  sign: <><rect x="3" y="5" width="18" height="10" rx="2" /><path d="M8 15v5M16 15v5M7 9h10M7 12h6" /></>,
  bag: <><rect x="4" y="7" width="16" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M9 11v5M15 11v5" /></>,
  suv: <><path d="M3 16v-5l2-5h12l4 5v5" /><path d="M3 11h18M10 6v5" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  whatsapp: <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3zm4.2 12.4c-.2.5-1 1-1.5 1-.4.1-.9.1-2.9-.7-2.4-1-4-3.5-4.100-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.6-.3h.5c.2 0 .4 0 .6.4l.8 1.8c.1.1.1.3 0 .4l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.3.3.1.4.1.6-.1l.7-.9c.2-.2.3-.2.6-.1l1.7.8c.2.1.4.2.4.3.1.2.1.6-.1 1z" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.car}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
const errorText = (err) => {
  if (err && err.status === 403) return "You do not have permission for Non Medical Services.";
  if (err && err.status === 404) return "This API route does not exist yet on the backend (404).";
  if (err && err.status === 405) return "This API route does not exist yet on the backend (405).";
  return (err && err.message) || "Something went wrong.";
};

/* Laravel 422: { errors: { "content.hero.title": ["..."] } } -> { "content.hero.title": "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      if (!out[k]) out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

const ICON_LABELS = {
  landing: "Plane landing",
  takeoff: "Plane take-off",
  swap: "Two-way arrows",
  doc: "Document",
  radar: "Tracking",
  sign: "Name board",
  hospital: "Hospital",
  wheelchair: "Wheelchair",
  bag: "Luggage",
  car: "Car",
  suv: "SUV",
  users: "People",
  check: "Tick",
  phone: "Phone",
  pin: "Location pin",
  clock: "Clock",
  shield: "Shield",
  star: "Star",
};

const DEFAULT_LIMITS = { hero_points: 5, stats: 4, steps: 8, services: 12, cities: 20, vehicles: 10, image_kb: 3072 };
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/* path ["steps","items",0,"title"] e value boshay (copy kore, ager object bodlay na) */
const setIn = (obj, path, value) => {
  if (!path.length) return value;
  const [head, ...rest] = path;
  const copy = Array.isArray(obj) ? obj.slice() : { ...(obj || {}) };
  copy[head] = setIn(copy[head], rest, value);
  return copy;
};

const getIn = (obj, path) => path.reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), obj);

const move = (list, from, to) => {
  if (to < 0 || to >= list.length) return list;
  const copy = list.slice();
  const [it] = copy.splice(from, 1);
  copy.splice(to, 0, it);
  return copy;
};

/* Section gula (bam e menu, dan e form) */
const SECTIONS = [
  { key: "hero", label: "Top of the page", icon: "image" },
  { key: "contact", label: "Phone & WhatsApp", icon: "phone" },
  { key: "form", label: "Booking form", icon: "note" },
  { key: "cities", label: "Cities & airports", icon: "pin" },
  { key: "vehicles", label: "Vehicles", icon: "car" },
  { key: "stats", label: "Numbers", icon: "star" },
  { key: "steps", label: "How it works", icon: "doc" },
  { key: "services", label: "What we offer", icon: "check" },
  { key: "cta", label: "Green box at the bottom", icon: "arrow" },
];

const AdminPickdropContent = ({ dirtyRef }) => {
  const [content, setContent] = useState(null);
  const [original, setOriginal] = useState("");
  const [icons, setIcons] = useState(Object.keys(ICON_LABELS));
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [heroUrl, setHeroUrl] = useState("");
  const [heroFile, setHeroFile] = useState(null);
  const [heroPreview, setHeroPreview] = useState("");
  const [removeHero, setRemoveHero] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [section, setSection] = useState("hero");
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const dirty = Boolean(content) && (JSON.stringify(content) !== original || Boolean(heroFile) || removeHero);

  useEffect(() => {
    if (dirtyRef) dirtyRef.current = dirty;
  }, [dirty, dirtyRef]);

  // Save na kore page bondho korle browser shotorko kore
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Notun chhobir preview
  useEffect(() => {
    if (!heroFile) {
      setHeroPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(heroFile);
    setHeroPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [heroFile]);

  const apply = (data) => {
    const c = data.content || {};
    setContent(c);
    setOriginal(JSON.stringify(c));
    setHeroUrl(data.hero_image_url || "");
    if (Array.isArray(data.icons) && data.icons.length) setIcons(data.icons);
    if (data.limits) setLimits({ ...DEFAULT_LIMITS, ...data.limits });
    setHeroFile(null);
    setRemoveHero(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await pageApi.get();
      apply((res && res.data) || {});
    } catch (err) {
      setLoadError(errorText(err));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /* Field bodlano: path = ["hero","title"] */
  const set = (path, value) => {
    setContent((c) => setIn(c, path, value));
    const key = ["content"].concat(path).join(".");
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
    if (saveError) setSaveError("");
  };

  const err = (path) => errors[["content"].concat(path).join(".")] || "";

  /* Kon section e error ache (menu te lal dot) */
  const sectionHasError = (key) =>
    Object.keys(errors).some((k) => errors[k] && (k === `content.${key}` || k.indexOf(`content.${key}.`) === 0)) ||
    (key === "hero" && Boolean(errors.hero_image));

  const pickImage = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (IMAGE_TYPES.indexOf(f.type) === -1) {
      setErrors((er) => ({ ...er, hero_image: "The picture must be JPG, PNG or WEBP." }));
      e.target.value = "";
      return;
    }
    if (f.size > limits.image_kb * 1024) {
      setErrors((er) => ({ ...er, hero_image: `The picture can be up to ${Math.round(limits.image_kb / 1024)} MB.` }));
      e.target.value = "";
      return;
    }
    setErrors((er) => ({ ...er, hero_image: "" }));
    setHeroFile(f);
    setRemoveHero(false);
  };

  const reset = () => {
    if (!window.confirm("Undo all changes since the last save?")) return;
    setContent(JSON.parse(original));
    setHeroFile(null);
    setRemoveHero(false);
    setErrors({});
    setSaveError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const save = async () => {
    if (saving || !content) return;
    setSaving(true);
    setErrors({});
    setSaveError("");
    try {
      const fd = new FormData();
      fd.append("content", JSON.stringify(content));
      if (heroFile) fd.append("hero_image", heroFile);
      if (removeHero) fd.append("remove_hero_image", "1");
      const res = await pageApi.save(fd);
      apply((res && res.data) || {});
      setToast({ text: "Page saved. The website now shows the new content.", type: "success", id: Date.now() });
    } catch (e) {
      const fe = flatErrors(e);
      const keys = Object.keys(fe);
      setErrors(fe);
      if (keys.length) {
        setSaveError(`Please fix ${keys.length} ${keys.length === 1 ? "problem" : "problems"}. First: ${fe[keys[0]]}`);
        // Prothom error er section khulo
        const first = SECTIONS.find((sec) => keys.some((k) => k === `content.${sec.key}` || k.indexOf(`content.${sec.key}.`) === 0));
        if (first) setSection(first.key);
        else if (fe.hero_image) setSection("hero");
      } else {
        setSaveError(errorText(e));
      }
    }
    setSaving(false);
  };

  if (loading && !content) {
    return (
      <div className="apd-cms-loading" aria-busy="true">
        <div className="apd-row apd-row--skel" />
        <div className="apd-row apd-row--skel" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="apd-banner apd-banner--error" role="alert">
        <Icon name="alert" />
        <span>{loadError || "Could not load the page content."}</span>
        <button type="button" onClick={load}>Try again</button>
      </div>
    );
  }

  const imgSrc = heroPreview || (removeHero ? "" : heroUrl);
  const p = { content, set, err, icons, limits };

  return (
    <div className="apd-view">
      <section className="apd-head">
        <div>
          <span className="apd-kicker">
            <Icon name="edit" size={15} /> Website page
          </span>
          <h2>Pick &amp; Drop page content</h2>
          <p>Change the text, picture, cities and vehicles on the website Pick &amp; Drop page. Changes show after you press Save.</p>
        </div>
        <div className="apd-head-actions">
          <a className="apd-btn apd-btn--ghost" href="/services/pick-and-drop" target="_blank" rel="noopener noreferrer">
            <Icon name="external" size={17} /> View page
          </a>
        </div>
      </section>

      <div className="apd-cms">
        {/* ---------- Section menu ---------- */}
        <nav className="apd-cms-nav" aria-label="Page sections">
          {SECTIONS.map((sec) => (
            <button key={sec.key} type="button" className={section === sec.key ? "is-on" : ""} onClick={() => setSection(sec.key)} aria-current={section === sec.key ? "true" : undefined}>
              <Icon name={sec.icon} size={17} />
              <span>{sec.label}</span>
              {sectionHasError(sec.key) && <i className="apd-cms-dot" aria-label="Has errors" />}
            </button>
          ))}
        </nav>

        {/* ---------- Section form ---------- */}
        <div className="apd-cms-body">
          {section === "hero" && (
            <Card title="Top of the page" text="The big heading, short text and picture at the very top.">
              <div className="apd-grid2">
                <TextField {...p} path={["hero", "badge"]} label="Small label above the heading" max={60} placeholder="Patient Airport Transfer" />
                <TextField {...p} path={["hero", "title"]} label="Heading (start)" max={80} placeholder="Land stress-free." required />
                <TextField {...p} path={["hero", "highlight"]} label="Heading (coloured part)" max={60} placeholder="We'll be waiting" hint="Shown in colour after the start. Leave empty for no colour." />
                <TextField {...p} path={["hero", "title_end"]} label="Heading (end)" max={60} placeholder="at the airport." />
              </div>
              <p className="apd-cms-preview">
                Preview: <strong>{content.hero.title}</strong> <em>{content.hero.highlight}</em> <strong>{content.hero.title_end}</strong>
              </p>
              <TextField {...p} path={["hero", "text"]} label="Short text" max={400} textarea placeholder="Safe and comfortable airport pick & drop for patients..." />

              <ListField
                label="Points with ticks"
                hint="Short points under the text, for example Live flight tracking."
                items={content.hero.points || []}
                max={limits.hero_points}
                error={err(["hero", "points"])}
                newItem={() => ""}
                addLabel="Add point"
                onChange={(list) => set(["hero", "points"], list)}
                render={(item, i, update) => (
                  <Input value={item} onChange={update} max={50} placeholder="e.g. Live flight tracking" error={err(["hero", "points", i])} label={`Point ${i + 1}`} />
                )}
              />

              <div className="apd-cms-image">
                <span className="apd-cms-label">Background picture</span>
                <div className="apd-cms-image-row">
                  <div className="apd-cms-thumb">
                    {imgSrc ? <img src={imgSrc} alt="Top picture preview" /> : <Icon name="image" size={30} />}
                  </div>
                  <div className="apd-cms-image-actions">
                    <label className="apd-btn apd-btn--ghost apd-btn--sm">
                      <Icon name="upload" size={16} /> {imgSrc ? "Change picture" : "Upload picture"}
                      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickImage} hidden />
                    </label>
                    {heroFile && (
                      <button type="button" className="apd-link-danger" onClick={() => { setHeroFile(null); if (fileRef.current) fileRef.current.value = ""; }}>
                        Cancel new picture
                      </button>
                    )}
                    {!heroFile && heroUrl && !removeHero && (
                      <button type="button" className="apd-link-danger" onClick={() => setRemoveHero(true)}>
                        <Icon name="trash" size={15} /> Remove picture
                      </button>
                    )}
                    {removeHero && (
                      <button type="button" className="apd-clear" onClick={() => setRemoveHero(false)}>
                        Undo remove
                      </button>
                    )}
                    <small>JPG, PNG or WEBP, up to {Math.round(limits.image_kb / 1024)} MB. Wide pictures look best (about 1600 × 900). Without a picture the website shows its default photo.</small>
                    {errors.hero_image && <small className="apd-field-error">{errors.hero_image}</small>}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {section === "contact" && (
            <Card title="Phone & WhatsApp" text="The green WhatsApp button and the helpline number at the top of the page.">
              <div className="apd-grid2">
                <TextField {...p} path={["contact", "whatsapp"]} label="WhatsApp number" max={30} placeholder="+880 1XXX-XXXXXX" hint="With country code. Opens a WhatsApp chat." />
                <TextField {...p} path={["contact", "whatsapp_label"]} label="WhatsApp button text" max={40} placeholder="Book on WhatsApp" />
                <TextField {...p} path={["contact", "phone"]} label="Helpline number" max={30} placeholder="+880 1XXX-XXXXXX" hint="Tap to call on phones." />
                <TextField {...p} path={["contact", "helpline_label"]} label="Small text above the number" max={40} placeholder="24/7 helpline" />
              </div>
            </Card>
          )}

          {section === "form" && (
            <Card title="Booking form" text="The text on the form box. The city and vehicle lists are in their own sections.">
              <div className="apd-grid2">
                <TextField {...p} path={["form", "title"]} label="Form heading" max={60} placeholder="Book your ride" required />
                <TextField {...p} path={["form", "badge"]} label="Small tag next to the heading" max={60} placeholder="Free waiting on delays" />
              </div>
              <TextField {...p} path={["form", "note"]} label="Note under the button" max={160} placeholder="No payment now. We confirm the price before your trip." />
            </Card>
          )}

          {section === "cities" && (
            <Card title="Cities & airports" text='The "City / Airport" list in the booking form. Patients can only pick a city from this list.'>
              <ListField
                items={content.cities}
                max={limits.cities}
                min={1}
                error={err(["cities"])}
                newItem={() => ({ city: "", country: "", airport: "" })}
                addLabel="Add city"
                onChange={(list) => set(["cities"], list)}
                render={(item, i, update) => (
                  <div className="apd-grid3">
                    <Input label="City" value={item.city} max={40} placeholder="e.g. Chennai" onChange={(v) => update({ ...item, city: v })} error={err(["cities", i, "city"])} />
                    <Input label="Country" value={item.country} max={40} placeholder="e.g. India" onChange={(v) => update({ ...item, country: v })} error={err(["cities", i, "country"])} />
                    <Input label="Airport code" value={item.airport} max={4} placeholder="e.g. MAA" onChange={(v) => update({ ...item, airport: v.toUpperCase() })} error={err(["cities", i, "airport"])} />
                  </div>
                )}
              />
              <p className="apd-cms-note">
                <Icon name="alert" size={15} /> Old bookings keep their city even if you remove it here.
              </p>
            </Card>
          )}

          {section === "vehicles" && (
            <Card title="Vehicles" text='The "Vehicle" list in the booking form. The first one is selected by default.'>
              <ListField
                items={content.vehicles}
                max={limits.vehicles}
                min={1}
                error={err(["vehicles"])}
                newItem={() => ({ name: "" })}
                addLabel="Add vehicle"
                onChange={(list) => set(["vehicles"], list)}
                render={(item, i, update) => (
                  <Input label="Vehicle name" value={item.name} max={40} placeholder="e.g. Sedan" onChange={(v) => update({ name: v })} error={err(["vehicles", i, "name"])} />
                )}
              />
              <p className="apd-cms-note">
                <Icon name="wheelchair" size={15} /> If a vehicle is named exactly <b>Wheelchair Van</b>, it is picked automatically when the patient ticks wheelchair support.
              </p>
            </Card>
          )}

          {section === "stats" && (
            <Card title="Numbers" text="The row of numbers under the top part. Remove all to hide the row.">
              <ListField
                items={content.stats}
                max={limits.stats}
                error={err(["stats"])}
                newItem={() => ({ value: "", label: "", icon: "star" })}
                addLabel="Add number"
                onChange={(list) => set(["stats"], list)}
                render={(item, i, update) => (
                  <div className="apd-grid3">
                    <Input label="Number" value={item.value} max={12} placeholder="e.g. 5,000+" onChange={(v) => update({ ...item, value: v })} error={err(["stats", i, "value"])} />
                    <Input label="Text" value={item.label} max={40} placeholder="e.g. Airport transfers" onChange={(v) => update({ ...item, label: v })} error={err(["stats", i, "label"])} />
                    <IconSelect icons={icons} value={item.icon} onChange={(v) => update({ ...item, icon: v })} error={err(["stats", i, "icon"])} />
                  </div>
                )}
              />
            </Card>
          )}

          {(section === "steps" || section === "services") && (
            <CardsSection
              key={section}
              {...p}
              name={section}
              title={section === "steps" ? "How it works" : "What we offer"}
              text={section === "steps" ? "The numbered steps. Remove all steps to hide this part." : "The service cards. Remove all cards to hide this part."}
              itemName={section === "steps" ? "step" : "card"}
              max={section === "steps" ? limits.steps : limits.services}
            />
          )}

          {section === "cta" && (
            <Card title="Green box at the bottom" text="The last box on the page with the booking button.">
              <TextField {...p} path={["cta", "title"]} label="Heading" max={100} placeholder="Flying for treatment soon?" required />
              <TextField {...p} path={["cta", "text"]} label="Short text" max={250} textarea placeholder="Share your flight details and we will take care of the ride." />
              <div className="apd-grid2">
                <TextField {...p} path={["cta", "button"]} label="Button text" max={40} placeholder="Book Pick & Drop" required hint="Scrolls up to the booking form." />
                <TextField {...p} path={["cta", "link_text"]} label="Link text" max={40} placeholder="See local transport" hint="Opens the Transport page. Empty = no link." />
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* ---------- Save bar ---------- */}
      <div className={`apd-savebar ${dirty ? "is-dirty" : ""}`}>
        <span className="apd-savebar-text">
          {saveError ? (
            <span className="apd-field-error">{saveError}</span>
          ) : dirty ? (
            "You have unsaved changes."
          ) : (
            "All changes saved."
          )}
        </span>
        <div className="apd-foot-right">
          <button type="button" className="apd-btn apd-btn--ghost" onClick={reset} disabled={!dirty || saving}>
            Undo changes
          </button>
          <button type="button" className="apd-btn" onClick={save} disabled={!dirty || saving}>
            {saving ? <span className="apd-spinner" aria-hidden="true" /> : <Icon name="save" size={17} />}
            Save page
          </button>
        </div>
      </div>

      {toast && (
        <div key={toast.id} className={`apd-toast apd-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* "How it works" ar "What we offer": heading + card list */
const CardsSection = ({ content, set, err, icons, name, title, text, itemName, max }) => {
  const p = { content, set, err };
  const items = getIn(content, [name, "items"]) || [];
  return (
    <Card title={title} text={text}>
      <div className="apd-grid2">
        <TextField {...p} path={[name, "label"]} label="Small label" max={40} />
        <TextField {...p} path={[name, "title"]} label="Heading" max={100} required />
      </div>
      <TextField {...p} path={[name, "text"]} label="Short text" max={250} textarea />
      <ListField
        label={itemName === "step" ? "Steps" : "Cards"}
        items={items}
        max={max}
        error={err([name, "items"])}
        newItem={() => ({ icon: "check", title: "", text: "" })}
        addLabel={`Add ${itemName}`}
        onChange={(list) => set([name, "items"], list)}
        render={(item, i, update) => (
          <div className="apd-cms-item">
            <div className="apd-grid2">
              <Input label="Title" value={item.title} max={60} onChange={(v) => update({ ...item, title: v })} error={err([name, "items", i, "title"])} />
              <IconSelect icons={icons} value={item.icon} onChange={(v) => update({ ...item, icon: v })} error={err([name, "items", i, "icon"])} />
            </div>
            <Input label="Text" value={item.text} max={200} textarea onChange={(v) => update({ ...item, text: v })} error={err([name, "items", i, "text"])} />
          </div>
        )}
      />
    </Card>
  );
};

/* ---------- Choto form parts ---------- */
const Card = ({ title, text, children }) => (
  <section className="apd-card">
    <div className="apd-card-head">
      <h3>{title}</h3>
      {text && <p>{text}</p>}
    </div>
    <div className="apd-card-body">{children}</div>
  </section>
);

/* content er ekta lekha (path diye) */
const TextField = ({ content, set, err, path, ...rest }) => (
  <Input {...rest} value={getIn(content, path)} onChange={(v) => set(path, v)} error={err(path)} />
);

const Input = ({ label, value, onChange, max, textarea, placeholder, hint, error, required }) => {
  const v = value === null || value === undefined ? "" : String(value);
  return (
    <label className={`apd-field ${error ? "has-error" : ""}`}>
      <span className="apd-field-top">
        <span>
          {label}
          {required && <b className="apd-req"> *</b>}
        </span>
        {max && v.length > max * 0.8 && <small className={v.length > max ? "is-over" : ""}>{v.length}/{max}</small>}
      </span>
      {textarea ? (
        <textarea rows="3" value={v} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type="text" value={v} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && !error && <small className="apd-field-hint">{hint}</small>}
      {error && <small className="apd-field-error">{error}</small>}
    </label>
  );
};

const IconSelect = ({ icons, value, onChange, error }) => (
  <label className={`apd-field ${error ? "has-error" : ""}`}>
    <span className="apd-field-top">
      <span>Icon</span>
    </span>
    <span className="apd-icon-select">
      <span className="apd-icon-prev" aria-hidden="true">
        <Icon name={value} size={18} />
      </span>
      <select value={value || ""} onChange={(e) => onChange(e.target.value)}>
        {icons.map((ic) => (
          <option key={ic} value={ic}>
            {ICON_LABELS[ic] || ic}
          </option>
        ))}
      </select>
    </span>
    {error && <small className="apd-field-error">{error}</small>}
  </label>
);

/* List: add / remove / upore-niche */
const ListField = ({ label, hint, items, max, min = 0, error, newItem, addLabel, onChange, render }) => {
  const list = Array.isArray(items) ? items : [];
  const full = list.length >= max;
  return (
    <div className="apd-listfield">
      {(label || hint) && (
        <div className="apd-listfield-head">
          {label && <span className="apd-cms-label">{label}</span>}
          <small>
            {list.length}/{max}
            {hint ? ` · ${hint}` : ""}
          </small>
        </div>
      )}
      {!label && !hint && (
        <div className="apd-listfield-head">
          <small>
            {list.length} of {max} max
          </small>
        </div>
      )}
      {list.length === 0 && <p className="apd-listfield-empty">Nothing here yet. This part is hidden on the website.</p>}
      <ol className="apd-listfield-items">
        {list.map((item, i) => (
          <li key={i} className="apd-listrow">
            <span className="apd-listrow-no">{i + 1}</span>
            <div className="apd-listrow-main">{render(item, i, (next) => onChange(list.map((x, j) => (j === i ? next : x))))}</div>
            <div className="apd-listrow-tools">
              <button type="button" onClick={() => onChange(move(list, i, i - 1))} disabled={i === 0} aria-label="Move up" title="Move up">
                <Icon name="up" size={16} />
              </button>
              <button type="button" onClick={() => onChange(move(list, i, i + 1))} disabled={i === list.length - 1} aria-label="Move down" title="Move down">
                <Icon name="down" size={16} />
              </button>
              <button type="button" className="is-danger" onClick={() => onChange(list.filter((_, j) => j !== i))} disabled={list.length <= min} aria-label="Remove" title="Remove">
                <Icon name="trash" size={16} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {error && <small className="apd-field-error">{error}</small>}
      <button type="button" className="apd-add" onClick={() => onChange(list.concat([newItem()]))} disabled={full}>
        <Icon name="plus" size={16} /> {full ? `Maximum ${max} reached` : addLabel}
      </button>
    </div>
  );
};

export default AdminPickdropContent;