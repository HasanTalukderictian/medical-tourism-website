import { useEffect, useMemo, useRef, useState } from "react";
import "../Backend/Css/BannerAdmin.css";
import "../Backend/Css/OfferAdmin.css";
import "../Backend/Css/AboutAdmin.css";
import "../Backend/Css/ConsultationAdmin.css";
import "../Backend/Css/MedicalVisaAdmin.css";
import { apiRequest } from "../../components/api";

/* =====================================================
   ADMIN > NON MEDICAL SERVICES > MEDICAL VISA
   (/admin/non-medical-services/medical-visa)
   Rakhbe: src/assets/Backend/MedicalVisa.jsx (ager file er jaygay)
   Design: Banner er "bna-", Offer er "ofa-", About er "aba-",
           Consultation er "mca-" ar nijer "mva-" class

   Laravel API (pore banabo) /api/admin/medical-visa ...:
   GET    /                                   page er lekha + countries + services + steps + limits
   PUT    /settings                           page er lekha + list + hero picture
   POST/PUT/DELETE /countries ...  /countries/reorder
   POST/PUT/DELETE /services ...   /services/reorder
   POST/PUT/DELETE /steps ...      /steps/reorder

   API na thakle (404) page "Demo mode" e chole: website er ekhonkar lekha
   dekhay, shob kichu kore dekha jay, kintu kichui save hoy na.
   ===================================================== */

const BASE = "/admin/medical-visa";

const listApi = (path) => ({
  add: (fd) => apiRequest(`${BASE}/${path}`, { method: "POST", body: fd }),
  update: (id, fd) => apiRequest(`${BASE}/${path}/${id}`, { method: "PUT", body: fd }),
  remove: (id) => apiRequest(`${BASE}/${path}/${id}`, { method: "DELETE" }),
  reorder: (fd) => apiRequest(`${BASE}/${path}/reorder`, { method: "POST", body: fd }),
});

const visaApi = {
  get: () => apiRequest(BASE),
  saveSettings: (fd) => apiRequest(`${BASE}/settings`, { method: "PUT", body: fd }),
  countries: listApi("countries"),
  services: listApi("services"),
  steps: listApi("steps"),
};

/* Server er limit na ashle ei gula */
const DEFAULT_LIMITS = {
  countries: 12,
  services: 9,
  steps: 8,
  docs: { max: 15, length: 200 },
  hero_points: { max: 5, length: 80 },
  doc_lists: { max: 10, length: 120 },
  image_kb: 2048,
};

/* Website er Icon e je gula ache */
const SERVICE_ICONS = ["list", "mail", "form", "calendar", "users", "refresh", "shield", "doc", "info", "check"];

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/* Page er shadharon lekha (key, label) - group onujayi */
const TEXT_GROUPS = [
  {
    title: "Top of the page",
    fields: [
      { key: "hero_badge", label: "Small label above the heading", max: 60, placeholder: "Medical Visa Assistance" },
      { key: "hero_title", label: "Heading", max: 80, placeholder: "Your medical visa,", required: true },
      { key: "hero_highlight", label: "Coloured end of the heading", max: 40, placeholder: "made simple", hint: "Shown right after the heading in colour. Empty = no coloured part." },
      { key: "hero_text", label: "Short text", max: 400, textarea: true, placeholder: "From the document checklist to the hospital invitation letter..." },
      { key: "float_title", label: "Small card on the picture: heading", max: 40, placeholder: "Guided Step by Step" },
      { key: "float_text", label: "Small card on the picture: text", max: 60, placeholder: "From documents to arrival" },
    ],
  },
  {
    title: '"How We Help" section',
    fields: [
      { key: "services_label", label: "Small label", max: 40, placeholder: "How We Help" },
      { key: "services_title", label: "Heading", max: 100, placeholder: "Complete support for your visa journey" },
      { key: "services_text", label: "Short text", max: 200, placeholder: "Our team handles the paperwork guidance..." },
    ],
  },
  {
    title: '"Our Process" section',
    fields: [
      { key: "steps_label", label: "Small label", max: 40, placeholder: "Our Process" },
      { key: "steps_title", label: "Heading", max: 100, placeholder: "5 simple steps to your visa" },
    ],
  },
  {
    title: '"Documents" section',
    fields: [
      { key: "docs_label", label: "Small label", max: 40, placeholder: "Documents" },
      { key: "docs_title", label: "Heading", max: 100, placeholder: "What you usually need" },
      { key: "docs_text", label: "Short text", max: 200, placeholder: "This is a general guide..." },
      { key: "personal_title", label: "Left box heading", max: 60, placeholder: "Personal Documents" },
      { key: "medical_title", label: "Right box heading", max: 60, placeholder: "Medical Documents" },
    ],
  },
  {
    title: '"Countries we support" section',
    fields: [
      { key: "countries_label", label: "Small label", max: 40, placeholder: "Destinations" },
      { key: "countries_title", label: "Heading", max: 100, placeholder: "Countries we support" },
      { key: "countries_text", label: "Short text", max: 200, placeholder: "Click a country to see the medical visa documents you need." },
      { key: "note_text", label: '"Please note" box', max: 500, textarea: true, placeholder: "Visa rules and requirements differ by country..." },
    ],
  },
  {
    title: "Green box at the bottom",
    fields: [
      { key: "cta_title", label: "Heading", max: 100, placeholder: "Need help with your medical visa?" },
      { key: "cta_text", label: "Short text", max: 200, placeholder: "Talk to our team today..." },
    ],
  },
];

const TEXT_KEYS = TEXT_GROUPS.reduce((all, g) => all.concat(g.fields.map((f) => f.key)), []);
const LIST_KEYS = ["hero_points", "personal_docs", "medical_docs"];

/* ---------------------------- DEMO DATA (website er ekhonkar lekha) ---------------------------- */
const DEMO_SETTINGS = {
  hero_badge: "Medical Visa Assistance",
  hero_title: "Your medical visa,",
  hero_highlight: "made simple",
  hero_text:
    "From the document checklist to the hospital invitation letter, we guide you through every step of the medical visa process so you can focus on your health.",
  float_title: "Guided Step by Step",
  float_text: "From documents to arrival",
  services_label: "How We Help",
  services_title: "Complete support for your visa journey",
  services_text: "Our team handles the paperwork guidance so you do not have to worry.",
  steps_label: "Our Process",
  steps_title: "5 simple steps to your visa",
  docs_label: "Documents",
  docs_title: "What you usually need",
  docs_text: "This is a general guide. We send you the exact list for your destination country.",
  personal_title: "Personal Documents",
  medical_title: "Medical Documents",
  countries_label: "Destinations",
  countries_title: "Countries we support",
  countries_text: "Click a country to see the medical visa documents you need.",
  note_text:
    "Visa rules and requirements differ by country and can change at any time. The final decision is always made by the embassy or immigration authority. We guide you to prepare a complete application.",
  cta_title: "Need help with your medical visa?",
  cta_text: "Talk to our team today and get a clear checklist for your treatment destination.",
  hero_points: ["Complete document guidance", "Hospital invitation letter support", "Companion visa assistance"],
  personal_docs: [
    "Valid passport (6+ months validity)",
    "Passport-size photographs",
    "Completed visa application form",
    "Proof of funds or bank statement",
    "Travel and accommodation details",
  ],
  medical_docs: [
    "Medical reports and test results",
    "Doctor's referral or prescription",
    "Hospital appointment confirmation",
    "Hospital invitation letter",
    "Companion's passport and details",
  ],
  hero_image: null,
};

const DEMO_SERVICES = [
  { icon: "list", title: "Document Checklist", text: "A clear list of every paper you need, so nothing is missed or delayed." },
  { icon: "mail", title: "Hospital Invitation Letter", text: "We coordinate with the hospital to get your appointment and invitation letter." },
  { icon: "form", title: "Application Support", text: "Help filling out visa forms correctly and preparing your file." },
  { icon: "calendar", title: "Visa Appointment", text: "We guide you on booking your visa center or embassy appointment." },
  { icon: "users", title: "Companion Visa", text: "Support for a family member or attendant to travel with the patient." },
  { icon: "refresh", title: "Follow-up & Extension", text: "Guidance if you need to extend your stay or return for follow-up care." },
];

const DEMO_STEPS = [
  { title: "Share Your Case", text: "Tell us your condition and where you plan to get treatment." },
  { title: "Get Your Checklist", text: "We send the exact documents needed for your destination." },
  { title: "Hospital Letter", text: "We help arrange your appointment and the hospital invitation letter." },
  { title: "Apply for Visa", text: "We review your file and guide you through the application." },
  { title: "Travel with Confidence", text: "Get ready for travel, stay, and your hospital arrival." },
];

const DEMO_COUNTRIES = [
  {
    name: "India",
    hospitals: "Apollo Hospitals, Fortis Healthcare, Max Healthcare",
    docs: [
      { text: "Medical invitation letter from a hospital in India with a specific appointment date", opt: false },
      { text: "All original medical documents", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Medical case summary", opt: true },
      { text: "Profession proof of the patient", opt: false },
      { text: "Medical attendant documents", opt: true },
    ],
  },
  {
    name: "Thailand",
    hospitals: "Bumrungrad Hospital, Bangkok Hospital",
    docs: [
      { text: "Medical appointment letter from a hospital in Thailand", opt: true },
      { text: "Recent medical case summary issued by the local hospital", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Acceptance for treatment / invitation letter from the receiving hospital in Thailand", opt: false },
      { text: "Hospital letter confirming the patient's medical condition and necessity of treatment in Thailand", opt: false },
      { text: "Accompanying person's name(s) and relationship details", opt: true },
      { text: "Air ambulance booking confirmation letter", opt: true },
      { text: "Medical letter and action plan", opt: true },
    ],
  },
  {
    name: "Malaysia",
    hospitals: "Prince Court Medical Centre, Gleneagles Kuala Lumpur",
    docs: [
      { text: "Medical appointment letter from a hospital in Malaysia", opt: true },
      { text: "Recent medical case summary issued by the local hospital", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Acceptance for treatment / invitation letter from the receiving hospital in Malaysia", opt: false },
      { text: "Hospital letter confirming the patient's medical condition and necessity of treatment", opt: false },
      { text: "Accompanying person's name(s) and relationship details", opt: true },
      { text: "Air ambulance booking confirmation letter", opt: true },
      { text: "Medical letter and action plan", opt: true },
    ],
  },
  {
    name: "China",
    hospitals: "Beijing United Family Hospital, Shanghai East Hospital",
    docs: [
      { text: "Medical appointment letter from a hospital in China", opt: true },
      { text: "Recent medical case summary issued by the local hospital", opt: false },
      { text: "Recent medical reports of the patient", opt: false },
      { text: "Acceptance for treatment / invitation letter from the receiving hospital in China", opt: false },
      { text: "Hospital letter confirming the patient's medical condition and necessity of treatment in China", opt: false },
      { text: "Accompanying person's name(s) and relationship details", opt: false },
      { text: "Air ambulance travel details", opt: true },
    ],
  },
];

/* ---------- Demo API: API er motoi kaj kore, kintu shudhu browser e (reload e muche jay) ---------- */
const demoStore = { countries: [], services: [], steps: [] };
let demoId = 100;

const wait = () => new Promise((r) => setTimeout(r, 250));

/* FormData -> object (ids[] -> array, JSON list -> array, "1"/"0" -> true/false) */
const fdToObj = (fd) => {
  const o = {};
  fd.forEach((v, k) => {
    if (k.slice(-2) === "[]") {
      const key = k.slice(0, -2);
      o[key] = (o[key] || []).concat(v);
    } else {
      o[k] = v;
    }
  });
  if (typeof o.docs === "string") {
    try {
      o.docs = JSON.parse(o.docs);
    } catch {
      o.docs = [];
    }
  }
  if (o.is_active !== undefined) o.is_active = o.is_active === "1";
  return o;
};

const demoList = (key) => ({
  add: async (fd) => {
    await wait();
    demoId += 1;
    const item = { id: demoId, is_active: true, ...fdToObj(fd) };
    demoStore[key] = demoStore[key].concat(item);
    return { data: item };
  },
  update: async (id, fd) => {
    await wait();
    let next = null;
    demoStore[key] = demoStore[key].map((x) => {
      if (x.id !== id) return x;
      next = { ...x, ...fdToObj(fd) };
      return next;
    });
    return { data: next };
  },
  remove: async (id) => {
    await wait();
    demoStore[key] = demoStore[key].filter((x) => x.id !== id);
    return { status: true };
  },
  reorder: async (fd) => {
    await wait();
    const ids = (fdToObj(fd).ids || []).map(Number);
    demoStore[key] = ids.map((id) => demoStore[key].find((x) => x.id === id)).filter(Boolean);
    return { data: demoStore[key] };
  },
});

const demoApi = {
  saveSettings: async (fd, current) => {
    await wait();
    const o = fdToObj(fd);
    const out = { ...current };
    TEXT_KEYS.forEach((k) => {
      out[k] = o[k] || "";
    });
    LIST_KEYS.forEach((k) => {
      try {
        out[k] = JSON.parse(o[k]);
      } catch {
        out[k] = [];
      }
    });
    if (o.hero_image instanceof File) out.hero_image = URL.createObjectURL(o.hero_image);
    else if (o.remove_hero_image === "1") out.hero_image = null;
    return { data: out };
  },
  countries: demoList("countries"),
  services: demoList("services"),
  steps: demoList("steps"),
};

const demoData = () => {
  const withIds = (list) =>
    list.map((x) => {
      demoId += 1;
      return { id: demoId, is_active: true, ...x };
    });
  demoStore.countries = withIds(DEMO_COUNTRIES);
  demoStore.services = withIds(DEMO_SERVICES);
  demoStore.steps = withIds(DEMO_STEPS);
  return {
    settings: DEMO_SETTINGS,
    countries: demoStore.countries,
    services: demoStore.services,
    steps: demoStore.steps,
  };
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
  /* website er service icon (eki dekhte) */
  list: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  form: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.3" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v5h-5" /></>,
  shield: <><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>,
  doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  /* admin er */
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  route: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></>,
  hand: <><path d="M3 14h3l3.5 3H15a2 2 0 0 0 0-4h-3" /><path d="M6 14l3.5-3H13l5-2.5a1.5 1.5 0 0 1 2 2L15 13" /><path d="M3 20h4" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  text: <path d="M4 6V4h16v2M12 4v16M9 20h6" />,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  save: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h8M8 21v-7h8v7" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
};

const Icon = ({ name, size = 18 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

/* ---------------------------- HELPERS ---------------------------- */
/* Laravel 422: { errors: { name: ["..."] } } -> { name: "..." } */
const flatErrors = (err) => {
  const out = {};
  if (err && err.data && err.data.errors) {
    Object.keys(err.data.errors).forEach((k) => {
      if (!out[k]) out[k] = err.data.errors[k][0];
    });
  }
  return out;
};

const errorText = (err) => {
  const fe = flatErrors(err);
  const keys = Object.keys(fe);
  return keys.length ? fe[keys[0]] : err.message;
};

/* "docs.1.text" er moto error -> list er error */
const listError = (errors, key) => {
  if (errors[key]) return errors[key];
  const k = Object.keys(errors).find((x) => x.indexOf(`${key}.`) === 0 && errors[x]);
  return k ? errors[k] : "";
};

const str = (v) => (v === null || v === undefined ? "" : String(v));
const strList = (v) => (Array.isArray(v) ? v.map(str).filter((x) => x.trim() !== "") : []);

/* [{text, opt}] thik kore */
const docList = (v) =>
  Array.isArray(v)
    ? v
        .map((d) => (d && typeof d === "object" ? { text: str(d.text), opt: !!d.opt } : { text: str(d), opt: false }))
        .filter((d) => d.text.trim() !== "")
    : [];

const normalizeSettings = (s) => {
  const src = s || {};
  const out = TEXT_KEYS.reduce((o, k) => ({ ...o, [k]: str(src[k]) }), {});
  LIST_KEYS.forEach((k) => {
    out[k] = strList(src[k]);
  });
  out.hero_image = src.hero_image ? String(src.hero_image) : null;
  return out;
};

const EMPTY_SETTINGS = normalizeSettings({});

const moveItem = (list, from, to) => {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

const idsForm = (list) => {
  const fd = new FormData();
  list.forEach((x) => fd.append("ids[]", x.id));
  return fd;
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* =====================================================
   PAGE
   ===================================================== */
const MedicalVisaAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [demo, setDemo] = useState(false);
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [saved, setSaved] = useState(EMPTY_SETTINGS);
  const [countries, setCountries] = useState([]);
  const [services, setServices] = useState([]);
  const [steps, setSteps] = useState([]);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  const [toast, setToast] = useState(null);

  const notify = (text, type = "success") => setToast({ text, type, id: Date.now() });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const applySettings = (data) => {
    const s = normalizeSettings(data);
    setSettings(s);
    setSaved(s);
  };

  const fill = (data) => {
    applySettings(data.settings);
    setCountries(Array.isArray(data.countries) ? data.countries : []);
    setServices(Array.isArray(data.services) ? data.services : []);
    setSteps(Array.isArray(data.steps) ? data.steps : []);
  };

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await visaApi.get();
      const data = (res && res.data) || {};
      fill(data);
      const l = data.limits || {};
      setLimits({
        ...DEFAULT_LIMITS,
        ...l,
        docs: { ...DEFAULT_LIMITS.docs, ...(l.docs || {}) },
        hero_points: { ...DEFAULT_LIMITS.hero_points, ...(l.hero_points || {}) },
        doc_lists: { ...DEFAULT_LIMITS.doc_lists, ...(l.doc_lists || {}) },
      });
      setDemo(false);
    } catch (err) {
      if (err.status === 404) {
        // API ekhono banano hoy nai -> demo te dekhai
        fill(demoData());
        setDemo(true);
      } else {
        setLoadError(err.message);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const api = demo ? demoApi : visaApi;

  if (loading) {
    return (
      <div className="bna-loading">
        <span className="bna-spinner" aria-hidden="true" /> Loading Medical Visa page...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bna-banner bna-banner--error" role="alert">
        <Icon name="alert" />
        <span>{loadError}</span>
        <button type="button" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  const liveCountries = countries.filter((c) => c.is_active).length;

  return (
    <div className="bna ofa aba mca mva">
      {demo && (
        <div className="mva-demo" role="status">
          <Icon name="alert" />
          <div>
            <strong>Demo mode — nothing is saved yet</strong>
            <span>The Medical Visa API is not on the server yet, so this page shows the current website text. You can try everything, but a page reload brings it back.</span>
          </div>
        </div>
      )}

      <div className="mva-top">
        <div className="mva-stats">
          <span>
            <Icon name="globe" size={16} /> {liveCountries} of {countries.length} countries live
          </span>
          <span>
            <Icon name="hand" size={16} /> {plural(services.length, "service", "services")}
          </span>
          <span>
            <Icon name="route" size={16} /> {plural(steps.length, "step", "steps")}
          </span>
        </div>
        <a className="bna-btn bna-btn--ghost" href="/services/medical-visa-assistance" target="_blank" rel="noreferrer">
          <Icon name="external" size={16} /> View page
        </a>
      </div>

      <ListCard
        title="Countries & documents"
        subtitle={`${countries.length} of ${limits.countries} used. Clicking a country on the website opens its document list.`}
        icon="globe"
        red
        addLabel="Add country"
        emptyTitle="Add the first country"
        emptyText='Like "India" with its visa documents.'
        items={countries}
        setItems={setCountries}
        max={limits.countries}
        api={api.countries}
        nameOf={(x) => `"${x.name}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => <CountryRow item={x} />}
        renderForm={(props) => <CountryForm {...props} limits={limits} />}
      />

      <ListCard
        title='"How We Help" cards'
        subtitle={`${services.length} of ${limits.services} used. Shown in rows of 3 on the website.`}
        icon="hand"
        addLabel="Add card"
        emptyTitle="Add the first card"
        emptyText='Like "Document Checklist".'
        items={services}
        setItems={setServices}
        max={limits.services}
        api={api.services}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => <ServiceRow item={x} />}
        renderForm={(props) => <ServiceForm {...props} />}
      />

      <ListCard
        title='"Our Process" steps'
        subtitle={`${steps.length} of ${limits.steps} used. The website numbers them in this order.`}
        icon="route"
        addLabel="Add step"
        emptyTitle="Add the first step"
        emptyText='Like "Share Your Case".'
        items={steps}
        setItems={setSteps}
        max={limits.steps}
        api={api.steps}
        nameOf={(x) => `"${x.title}"`}
        layout="list"
        notify={notify}
        renderItem={(x) => <TextRow item={x} />}
        renderForm={(props) => <StepForm {...props} />}
      />

      <SettingsCard settings={settings} setSettings={setSettings} saved={saved} onSaved={applySettings} limits={limits} notify={notify} demo={demo} />

      {toast && (
        <div key={toast.id} className={`bna-toast bna-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "check"} />
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* ---------- List er line gula ---------- */
const CountryRow = ({ item }) => {
  const docs = docList(item.docs);
  const opt = docs.filter((d) => d.opt).length;
  return (
    <div className="mva-row">
      <span className="mva-badge">{str(item.name).charAt(0)}</span>
      <div className="mva-row-text">
        <strong>{item.name}</strong>
        {item.hospitals && <small>{item.hospitals}</small>}
        <div className="mva-row-meta">
          <span className="mva-pill">
            <Icon name="doc" size={13} /> {plural(docs.length, "document", "documents")}
          </span>
          {opt > 0 && <span className="mva-pill mva-pill--red">{opt} if applicable</span>}
          {docs.length === 0 && <span className="mva-pill mva-pill--red">No documents yet</span>}
        </div>
      </div>
    </div>
  );
};

const ServiceRow = ({ item }) => (
  <div className="mva-row">
    <span className="mva-icon">
      <Icon name={item.icon} size={20} />
    </span>
    <div className="mva-row-text">
      <strong>{item.title}</strong>
      {item.text && <small>{item.text}</small>}
    </div>
  </div>
);

const TextRow = ({ item }) => (
  <div className="mva-row">
    <div className="mva-row-text">
      <strong>{item.title}</strong>
      {item.text && <small>{item.text}</small>}
    </div>
  </div>
);

/* =====================================================
   FORMS
   ===================================================== */
const CountryForm = ({ item, api, onClose, onSaved, limits }) => {
  const src = item || {};
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: {
      name: str(src.name),
      hospitals: str(src.hospitals),
      docs: docList(src.docs),
      is_active: item ? !!item.is_active : true,
    },
    check: (form) => {
      const er = {};
      if (!form.name.trim()) er.name = "Write the country name.";
      if (form.docs.length === 0) er.docs = "Add at least one document.";
      return er;
    },
    toForm: (form) => {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("hospitals", form.hospitals.trim());
      fd.append("docs", JSON.stringify(form.docs));
      return fd;
    },
  });
  const e = f.errors;

  return (
    <FormShell title={f.isNew ? "Add a country" : `Edit "${src.name}"`} f={f} onClose={onClose} submitLabel="Add country">
      <div className="bna-row">
        <Field label="Country name" error={e.name}>
          <input value={f.form.name} maxLength={60} onChange={(ev) => f.set("name", ev.target.value)} placeholder="India" autoFocus />
        </Field>
        <Field label="Partner hospitals" optional error={e.hospitals} hint="Shown under the name on the card.">
          <input value={f.form.hospitals} maxLength={200} onChange={(ev) => f.set("hospitals", ev.target.value)} placeholder="Apollo Hospitals, Fortis Healthcare" />
        </Field>
      </div>
      <Field
        label="Visa documents"
        error={listError(e, "docs")}
        hint={`Shown in the popup, in this order. Tick "If applicable" for papers not everyone needs. Up to ${limits.docs.max}.`}
      >
        <DocsEditor items={f.form.docs} onChange={(v) => f.set("docs", v)} max={limits.docs.max} maxLength={limits.docs.length} />
      </Field>
    </FormShell>
  );
};

const ServiceForm = ({ item, api, onClose, onSaved }) => {
  const src = item || {};
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: {
      icon: SERVICE_ICONS.indexOf(src.icon) >= 0 ? src.icon : SERVICE_ICONS[0],
      title: str(src.title),
      text: str(src.text),
      is_active: item ? !!item.is_active : true,
    },
    check: (form) => (form.title.trim() ? {} : { title: "Write the card heading." }),
    toForm: (form) => {
      const fd = new FormData();
      fd.append("icon", form.icon);
      fd.append("title", form.title.trim());
      fd.append("text", form.text.trim());
      return fd;
    },
  });
  const e = f.errors;

  return (
    <FormShell title={f.isNew ? "Add a card" : `Edit "${src.title}"`} f={f} onClose={onClose} submitLabel="Add card">
      <Field label="Icon" error={e.icon}>
        <div className="mva-icons" role="radiogroup" aria-label="Choose an icon">
          {SERVICE_ICONS.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={f.form.icon === name}
              aria-label={name}
              title={name}
              className={`mva-icon-pick ${f.form.icon === name ? "is-active" : ""}`}
              onClick={() => f.set("icon", name)}
            >
              <Icon name={name} size={22} />
            </button>
          ))}
        </div>
      </Field>
      <Field label="Heading" error={e.title}>
        <input value={f.form.title} maxLength={60} onChange={(ev) => f.set("title", ev.target.value)} placeholder="Document Checklist" autoFocus />
      </Field>
      <Field label="Short text" optional error={e.text}>
        <textarea rows={3} maxLength={200} value={f.form.text} onChange={(ev) => f.set("text", ev.target.value)} placeholder="A clear list of every paper you need..." />
        <small className="bna-count">{f.form.text.length}/200</small>
      </Field>
    </FormShell>
  );
};

const StepForm = ({ item, api, onClose, onSaved }) => {
  const src = item || {};
  const f = useItemForm({
    item,
    api,
    onSaved,
    initial: { title: str(src.title), text: str(src.text), is_active: item ? !!item.is_active : true },
    check: (form) => (form.title.trim() ? {} : { title: "Write the step heading." }),
    toForm: (form) => {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("text", form.text.trim());
      return fd;
    },
  });
  const e = f.errors;

  return (
    <FormShell title={f.isNew ? "Add a step" : `Edit "${src.title}"`} f={f} onClose={onClose} submitLabel="Add step">
      <Field label="Heading" error={e.title}>
        <input value={f.form.title} maxLength={60} onChange={(ev) => f.set("title", ev.target.value)} placeholder="Share Your Case" autoFocus />
      </Field>
      <Field label="Short text" optional error={e.text}>
        <textarea rows={3} maxLength={200} value={f.form.text} onChange={(ev) => f.set("text", ev.target.value)} placeholder="Tell us your condition and where..." />
        <small className="bna-count">{f.form.text.length}/200</small>
      </Field>
    </FormShell>
  );
};

/* ---------- Document list editor (lekha + "If applicable") ---------- */
const DocsEditor = ({ items, onChange, max, maxLength }) => {
  const [text, setText] = useState("");
  const [opt, setOpt] = useState(false);
  const addRef = useRef(null);

  const add = () => {
    const v = text.trim().replace(/\s+/g, " ");
    if (!v || items.length >= max) return;
    if (items.some((x) => x.text.toLowerCase() === v.toLowerCase())) {
      setText("");
      return;
    }
    onChange(items.concat({ text: v, opt }));
    setText("");
    setOpt(false);
    if (addRef.current) addRef.current.focus();
  };

  const edit = (i, patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i, dir) => {
    const to = i + dir;
    if (to < 0 || to >= items.length) return;
    onChange(moveItem(items, i, to));
  };
  const remove = (i) => onChange(items.filter((_, j) => j !== i));

  return (
    <div className="mva-docs">
      {items.length > 0 && (
        <ol className="mva-doc-list">
          {items.map((d, i) => (
            <li key={i} className={`mva-doc ${d.opt ? "is-optional" : ""}`}>
              <span className="mva-doc-no">{i + 1}</span>
              <input
                className="mva-doc-input"
                value={d.text}
                maxLength={maxLength}
                onChange={(ev) => edit(i, { text: ev.target.value })}
                onBlur={() => {
                  if (!d.text.trim()) remove(i);
                }}
                aria-label={`Document ${i + 1}`}
              />
              <label className="mva-opt">
                <input type="checkbox" checked={d.opt} onChange={(ev) => edit(i, { opt: ev.target.checked })} />
                <span>If applicable</span>
              </label>
              <div className="bna-tools">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up">
                  <Icon name="up" size={15} />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title="Move down">
                  <Icon name="down" size={15} />
                </button>
                <button type="button" className="is-danger" onClick={() => remove(i)} aria-label="Remove" title="Remove">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {items.length < max ? (
        <div className="mva-doc-add">
          <input
            ref={addRef}
            value={text}
            maxLength={maxLength}
            onChange={(ev) => setText(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter") {
                ev.preventDefault();
                add();
              }
            }}
            placeholder="e.g. Recent medical reports of the patient"
            aria-label="New document"
          />
          <label className="mva-opt">
            <input type="checkbox" checked={opt} onChange={(ev) => setOpt(ev.target.checked)} />
            <span>If applicable</span>
          </label>
          <button type="button" className="bna-btn" onClick={add} disabled={!text.trim()}>
            <Icon name="plus" size={16} /> Add
          </button>
        </div>
      ) : (
        <small className="bna-field-hint">You have added the most documents ({max}).</small>
      )}
      <small className="bna-count">
        {items.length}/{max}
      </small>
    </div>
  );
};

/* =====================================================
   PAGE ER LEKHA + HERO PICTURE
   ===================================================== */
const SettingsCard = ({ settings, setSettings, saved, onSaved, limits, notify, demo }) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(null); // { file, url } notun picture
  const [removeImage, setRemoveImage] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(saved) || !!image || removeImage,
    [settings, saved, image, removeImage]
  );

  // Save na kore page chhere gele shotorko kore
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Preview er URL muche fela
  useEffect(() => {
    if (!image) return undefined;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  const clearError = (key) =>
    setErrors((er) => {
      const next = { ...er, [key]: undefined };
      Object.keys(next).forEach((k) => {
        if (k.indexOf(`${key}.`) === 0) next[k] = undefined;
      });
      return next;
    });

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    clearError(key);
  };

  const discard = () => {
    setSettings(saved);
    setImage(null);
    setRemoveImage(false);
    setErrors({});
  };

  const pickImage = (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    if (IMAGE_TYPES.indexOf(file.type) < 0) {
      setErrors((er) => ({ ...er, hero_image: "Please choose a JPG, PNG or WebP picture." }));
      return;
    }
    if (file.size > limits.image_kb * 1024) {
      setErrors((er) => ({ ...er, hero_image: `The picture is too big. Max ${Math.round(limits.image_kb / 1024)}MB.` }));
      return;
    }
    setImage({ file, url: URL.createObjectURL(file) });
    setRemoveImage(false);
    clearError("hero_image");
  };

  const dropImage = () => {
    if (image) setImage(null);
    else setRemoveImage(true);
    clearError("hero_image");
  };

  const validate = () => {
    const out = {};
    if (!settings.hero_title.trim()) out.hero_title = "Write the main heading of the page.";
    return out;
  };

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    const local = validate();
    if (Object.keys(local).length) {
      setErrors(local);
      notify("Please fix the marked fields.", "error");
      return;
    }
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    TEXT_KEYS.forEach((k) => fd.append(k, settings[k].trim()));
    LIST_KEYS.forEach((k) => fd.append(k, JSON.stringify(settings[k])));
    if (image) fd.append("hero_image", image.file);
    else if (removeImage) fd.append("remove_hero_image", "1");
    try {
      const res = demo ? await demoApi.saveSettings(fd, saved) : await visaApi.saveSettings(fd);
      onSaved(res.data);
      setImage(null);
      setRemoveImage(false);
      notify(demo ? "Saved in demo mode (not on the server)." : "Medical Visa page saved.");
    } catch (er) {
      setErrors(flatErrors(er));
      notify(errorText(er), "error");
    }
    setSaving(false);
  };

  const field = (fl) => (
    <Field key={fl.key} label={fl.label} optional={!fl.required} hint={fl.hint} error={errors[fl.key]}>
      {fl.textarea ? (
        <textarea rows={3} value={settings[fl.key]} maxLength={fl.max} onChange={(ev) => set(fl.key, ev.target.value)} placeholder={fl.placeholder} />
      ) : (
        <input value={settings[fl.key]} maxLength={fl.max} onChange={(ev) => set(fl.key, ev.target.value)} placeholder={fl.placeholder} />
      )}
    </Field>
  );

  /* 2 ta kore pashapashi (textarea ekai line) */
  const fields = (list) => {
    const out = [];
    let pair = [];
    list.forEach((fl) => {
      if (fl.textarea) {
        if (pair.length) out.push(pair);
        out.push([fl]);
        pair = [];
      } else {
        pair.push(fl);
        if (pair.length === 2) {
          out.push(pair);
          pair = [];
        }
      }
    });
    if (pair.length) out.push(pair);
    return out.map((row) =>
      row.length === 2 ? (
        <div key={row[0].key} className="bna-row">
          {row.map(field)}
        </div>
      ) : (
        field(row[0])
      )
    );
  };

  const lines = (key, label, hint, placeholder, limit) => (
    <Field label={label} optional hint={`${hint} Up to ${limit.max}. Press Enter to add.`} error={listError(errors, key)}>
      <div className="mva-lines">
        <ChipList items={settings[key]} onChange={(v) => set(key, v)} max={limit.max} maxLength={limit.length} placeholder={placeholder} icon="check" />
      </div>
    </Field>
  );

  const shownImage = image ? image.url : removeImage ? null : settings.hero_image;

  return (
    <form className="bna-card" onSubmit={save} noValidate>
      <header className="bna-card-head">
        <span className="bna-card-icon">
          <Icon name="text" size={22} />
        </span>
        <div className="bna-card-title">
          <h3>Page text</h3>
          <p>Headings, short texts, the top picture and the two document boxes. Empty fields use the website's own text.</p>
        </div>
      </header>

      <div className="bna-card-body aba-settings">
        {TEXT_GROUPS.map((g, gi) => (
          <section key={g.title} className="aba-group">
            <h4>{g.title}</h4>
            {fields(g.fields)}

            {gi === 0 && (
              <>
                {lines("hero_points", "Tick points under the text", "Short lines with a green tick.", "e.g. Companion visa assistance", limits.hero_points)}
                <Field label="Picture on the right" optional error={errors.hero_image} hint={`JPG, PNG or WebP, up to ${Math.round(limits.image_kb / 1024)}MB. A tall or square picture works best.`}>
                  <div className="mva-image">
                    <div className={`mva-image-box ${shownImage ? "" : "is-empty"}`}>
                      {shownImage ? (
                        <img src={shownImage} alt="Top of the Medical Visa page" />
                      ) : (
                        <span>
                          <Icon name="image" size={28} />
                          Website's own picture
                        </span>
                      )}
                    </div>
                    <div className="mva-image-actions">
                      <label className="bna-btn bna-btn--ghost">
                        <Icon name="upload" size={16} /> {shownImage ? "Change picture" : "Choose picture"}
                        <input type="file" accept={IMAGE_TYPES.join(",")} onChange={pickImage} hidden />
                      </label>
                      {shownImage && (
                        <button type="button" className="bna-btn bna-btn--ghost mva-remove" onClick={dropImage}>
                          <Icon name="trash" size={16} /> Remove
                        </button>
                      )}
                      {image && <small className="mva-new">New picture — click "Save page" to keep it.</small>}
                      {removeImage && <small className="mva-new">The website's own picture will be used after saving.</small>}
                    </div>
                  </div>
                </Field>
              </>
            )}

            {g.title === '"Documents" section' && (
              <div className="bna-row mva-two">
                {lines("personal_docs", "Left box list", "", "e.g. Valid passport", limits.doc_lists)}
                {lines("medical_docs", "Right box list", "", "e.g. Medical reports", limits.doc_lists)}
              </div>
            )}
          </section>
        ))}
      </div>

      <div className={`bna-savebar ${dirty ? "is-dirty" : ""}`}>
        <span>
          {dirty ? (
            <>
              <i className="bna-dot" aria-hidden="true" /> You have unsaved changes
            </>
          ) : (
            <>
              <Icon name="check" size={16} /> All changes saved
            </>
          )}
        </span>
        <div>
          <button type="button" className="bna-btn bna-btn--ghost" onClick={discard} disabled={!dirty || saving}>
            Discard
          </button>
          <button type="submit" className="bna-btn" disabled={!dirty || saving}>
            {saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
            Save page
          </button>
        </div>
      </div>
    </form>
  );
};

/* =====================================================
   NICHER GULA Career / Contact admin er motoi (shared parts)
   ===================================================== */
/* Lekha er chip list (Enter chaple add hoy) */
const ChipList = ({ items, onChange, max, maxLength, placeholder, icon }) => {
  const [value, setValue] = useState("");

  const add = () => {
    const v = value.trim().replace(/\s+/g, " ");
    if (!v || items.length >= max) return;
    if (items.some((x) => x.toLowerCase() === v.toLowerCase())) {
      setValue("");
      return;
    }
    onChange(items.concat(v));
    setValue("");
  };

  return (
    <div className="bna-chips">
      {items.map((t, i) => (
        <span key={`${t}-${i}`} className="bna-chip">
          {icon && <Icon name={icon} size={13} />}
          {t}
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${t}`}>
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      {items.length < max && (
        <span className="bna-chip-add">
          <input
            value={value}
            maxLength={maxLength}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            onBlur={add}
            placeholder={placeholder}
            aria-label={placeholder}
          />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={add} disabled={!value.trim()} aria-label="Add">
            <Icon name="plus" size={14} />
          </button>
        </span>
      )}
      <small className="bna-count">
        {items.length}/{max}
      </small>
    </div>
  );
};

/* LIST CARD - on/off, order, edit, delete */
const ListCard = ({ title, subtitle, icon, red, addLabel, emptyTitle, emptyText, items, setItems, max, api, nameOf, layout, notify, renderItem, renderForm }) => {
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState(null); // null | "new" | item
  const [deleting, setDeleting] = useState(null);
  const [dragId, setDragId] = useState(null);
  const full = items.length >= max;
  const vertical = layout === "list";

  const toggle = async (item) => {
    setBusyId(item.id);
    try {
      const fd = new FormData();
      fd.append("is_active", item.is_active ? "0" : "1");
      const res = await api.update(item.id, fd);
      setItems((l) => l.map((x) => (x.id === item.id ? res.data : x)));
      notify(res.data.is_active ? `${nameOf(item)} is now shown.` : `${nameOf(item)} is now hidden.`);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setBusyId(null);
  };

  const reorder = async (next) => {
    const before = items;
    setItems(next);
    try {
      const res = await api.reorder(idsForm(next));
      if (res && Array.isArray(res.data)) setItems(res.data);
    } catch (err) {
      setItems(before);
      notify(errorText(err), "error");
    }
  };

  const move = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    reorder(moveItem(items, index, to));
  };

  const dropOn = (targetId) => {
    if (!dragId || dragId === targetId) return setDragId(null);
    const from = items.findIndex((x) => x.id === dragId);
    const to = items.findIndex((x) => x.id === targetId);
    setDragId(null);
    reorder(moveItem(items, from, to));
    return undefined;
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await api.remove(item.id);
      setItems((l) => l.filter((x) => x.id !== item.id));
      notify(`${nameOf(item)} deleted.`);
    } catch (err) {
      notify(errorText(err), "error");
    }
    setDeleting(null);
    setBusyId(null);
  };

  const onSaved = (item, isNew) => {
    setItems((l) => (isNew ? l.concat(item) : l.map((x) => (x.id === item.id ? item : x))));
    setForm(null);
    notify(isNew ? "Added." : "Saved.");
  };

  return (
    <section className="bna-card">
      <header className="bna-card-head">
        <span className={`bna-card-icon ${red ? "bna-card-icon--red" : ""}`}>
          <Icon name={icon} size={22} />
        </span>
        <div className="bna-card-title">
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="bna-btn" onClick={() => setForm("new")} disabled={full}>
          <Icon name="plus" /> {addLabel}
        </button>
      </header>

      <div className="bna-card-body">
        {items.length > 1 && (
          <p className="bna-hint aba-hint">
            <Icon name="grip" size={16} /> Drag or use the arrows to change the order.
          </p>
        )}
        {items.length === 0 && (
          <button type="button" className="bna-drop aba-empty" onClick={() => setForm("new")}>
            <span>
              <Icon name="plus" size={26} />
            </span>
            <strong>{emptyTitle}</strong>
            <small>{emptyText}</small>
          </button>
        )}

        <div className={`aba-items aba-items--${layout}`}>
          {items.map((x, i) => (
            <article
              key={x.id}
              className={`aba-item ${x.is_active ? "" : "is-off"} ${dragId === x.id ? "is-dragging" : ""}`}
              draggable
              onDragStart={() => setDragId(x.id)}
              onDragEnd={() => setDragId(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dropOn(x.id)}
            >
              <div className="aba-item-main">
                <span className="aba-no">{i + 1}</span>
                {renderItem(x)}
                {busyId === x.id && (
                  <span className="aba-busy">
                    <span className="bna-spinner" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="aba-tools">
                <label className="bna-switch" title={x.is_active ? "Hide" : "Show"}>
                  <input type="checkbox" checked={x.is_active} disabled={busyId === x.id} onChange={() => toggle(x)} />
                  <span aria-hidden="true" />
                </label>
                <div className="bna-tools">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title={vertical ? "Move up" : "Move left"}>
                    <Icon name={vertical ? "up" : "left"} size={16} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title={vertical ? "Move down" : "Move right"}>
                    <Icon name={vertical ? "down" : "right"} size={16} />
                  </button>
                  <button type="button" onClick={() => setForm(x)} aria-label="Edit" title="Edit">
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="is-danger" onClick={() => setDeleting(x)} aria-label="Delete" title="Delete">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {form &&
        renderForm({
          item: form === "new" ? null : form,
          api,
          onClose: () => setForm(null),
          onSaved,
        })}

      {deleting && (
        <Modal title="Delete this item?" onClose={() => setDeleting(null)}>
          <div className="bna-confirm">
            <p>
              <strong>{nameOf(deleting)}</strong> will be removed from the website. This cannot be undone. To hide it for now, turn its switch off instead.
            </p>
            <div className="bna-modal-foot">
              <button type="button" className="bna-btn bna-btn--ghost" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button type="button" className="bna-btn bna-btn--red" onClick={confirmDelete} disabled={busyId === deleting.id}>
                {busyId === deleting.id ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="trash" />}
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
};

/* Shob form er common: save, error */
const useItemForm = ({ item, api, onSaved, initial, check, toForm }) => {
  const isNew = !item;
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => {
      const next = { ...er, [key]: undefined, form: undefined };
      Object.keys(next).forEach((k) => {
        if (k.indexOf(`${key}.`) === 0) next[k] = undefined;
      });
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return undefined;
    const local = check(form);
    if (Object.keys(local).length) {
      setErrors(local);
      return undefined;
    }
    setSaving(true);
    setErrors({});
    const fd = toForm(form);
    fd.append("is_active", form.is_active ? "1" : "0");
    try {
      const res = isNew ? await api.add(fd) : await api.update(item.id, fd);
      onSaved(res.data, isNew);
    } catch (er) {
      const fe = flatErrors(er);
      setErrors(Object.keys(fe).length ? fe : { form: er.message });
    }
    setSaving(false);
    return undefined;
  };

  return { isNew, form, set, errors, saving, submit };
};

const FormShell = ({ title, f, onClose, submitLabel, children }) => (
  <Modal title={title} onClose={f.saving ? () => {} : onClose} wide>
    <form className="ofa-form" onSubmit={f.submit} noValidate>
      {f.errors.form && (
        <div className="bna-banner bna-banner--error" role="alert">
          <Icon name="alert" /> <span>{f.errors.form}</span>
        </div>
      )}
      {Object.keys(f.errors).some((k) => f.errors[k]) && !f.errors.form && (
        <div className="bna-banner bna-banner--error" role="alert">
          <Icon name="alert" /> <span>Please fix the marked fields.</span>
        </div>
      )}
      {children}
      <label className="ofa-active">
        <span className="bna-switch">
          <input type="checkbox" checked={f.form.is_active} onChange={(e) => f.set("is_active", e.target.checked)} />
          <span aria-hidden="true" />
        </span>
        Show on the website
      </label>
      <div className="bna-modal-foot">
        <button type="button" className="bna-btn bna-btn--ghost" onClick={onClose} disabled={f.saving}>
          Cancel
        </button>
        <button type="submit" className="bna-btn" disabled={f.saving}>
          {f.saving ? <span className="bna-spinner" aria-hidden="true" /> : <Icon name="save" />}
          {f.isNew ? submitLabel : "Save changes"}
        </button>
      </div>
    </form>
  </Modal>
);

/* ---------------------------- SMALL PARTS ---------------------------- */
const Field = ({ label, optional, hint, error, children }) => (
  <label className={`bna-field ${error ? "has-error" : ""}`}>
    <span className="bna-label">
      {label} {optional && <span className="bna-optional">(optional)</span>}
    </span>
    {children}
    {hint && !error && <small className="bna-field-hint">{hint}</small>}
    {error && <em>{error}</em>}
  </label>
);

const Modal = ({ title, onClose, children, wide }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="bna-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`bna-modal ${wide ? "ofa-modal aba-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="bna-modal-head">
          <h3>{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};




export default MedicalVisaAdmin
