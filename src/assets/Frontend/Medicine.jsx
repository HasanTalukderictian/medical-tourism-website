import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../components/api";
import "../../Css/Medicine.css";

/* =====================================================
   OVERSEAS PHARMACY SUPPORT (Thailand -> Bangladesh)
   Lekha ashe admin panel theke (Medical Services > Medicine).
   API na pele nicher FALLBACK dekhay.
   Phone / WhatsApp: admin e number dile oita boshe. API na pele oi button lukano thake.
   ===================================================== */

const FALLBACK = {
  settings: {
    hotline: "",
    hotline_link: "",
    whatsapp: "",
    whatsapp_link: "",
    hero_badge: "Overseas Pharmacy Support",
    hero_title: "Authentic prescribed medicines,",
    hero_highlight: "delivered to Bangladesh",
    hero_text:
      "Access life-saving, specialised and international prescription medicines from verified and licensed pharmacies in Thailand, with complete prescription verification, cold-chain handling and regulatory clearance.",
    hero_points: ["100% authentic", "Prescription verified", "Cold-chain safe", "Customs cleared"],
    hero_btn_label: "Upload Prescription",
    hero_wa_label: "Ask a Pharmacist",
    track_show: true,
    track_code: "MED-204518",
    track_temp: "4.2°C",
    track_from: "Bangkok",
    track_from_text: "Licensed pharmacy",
    track_to: "Dhaka",
    track_to_text: "Your doorstep",
    track_steps: ["Prescription verified", "Sourced from licensed pharmacy", "Cold-chain packed (2–8°C)", "Customs clearance", "Out for delivery"],
    track_done: 3,
    pillars_label: "Why trust us",
    pillars_title: "Safe, genuine and fully cleared",
    pillars_text: "Four promises behind every medicine we deliver from Thailand to Bangladesh.",
    steps_label: "How it works",
    steps_title: "From prescription to your doorstep",
    steps_text: "A simple, transparent process. You approve the price before we buy anything.",
    cats_label: "What we can source",
    cats_title: "Specialised medicines, on valid prescription",
    cats_text: "We focus on medicines that are hard to find or not available in Bangladesh.",
    cats_note: "Can't find your medicine here? Upload your prescription and our pharmacist will check availability for you.",
    request_label: "Request a medicine",
    request_title: "Upload your prescription, get a quote",
    request_text: "Our pharmacist will verify your prescription and send you the price, availability and delivery time, usually within 24 hours.",
    request_points: ["Valid prescription required", "Quote within 24 hours", "No payment until you approve"],
    call_label: "Talk to a pharmacist",
    form_note: "No payment now. We confirm price and delivery time first.",
    notice_title: "Important to know",
    notice_points: [
      "We supply prescription medicines only against a valid prescription from a registered doctor.",
      "We do not supply narcotics, controlled substances, or medicines that cannot be legally imported into Bangladesh.",
      "We do not give medical advice. Please follow your doctor's instructions on how to use any medicine.",
    ],
  },
  pillars: [
    { id: "p1", icon: "shield", title: "100% Authentic & Verified Sourcing", text: "Directly procured from licensed pharmacies and hospital networks in Thailand. No grey market, no substitutes." },
    { id: "p2", icon: "rx", title: "Complete Prescription Verification", text: "Every order is checked by a pharmacist against a valid prescription before anything is purchased." },
    { id: "p3", icon: "snow", title: "Cold-Chain Handling", text: "Temperature-sensitive medicines travel in insulated packs at 2–8°C, with a temperature log." },
    { id: "p4", icon: "stamp", title: "Regulatory Clearance", text: "We prepare the import paperwork and handle customs clearance, so your medicine arrives without trouble." },
  ],
  steps: [
    { id: "s1", icon: "upload", title: "Upload prescription", text: "Send your doctor's prescription and the medicine names." },
    { id: "s2", icon: "rx", title: "Verification & quote", text: "Our pharmacist checks it and sends you price and delivery time." },
    { id: "s3", icon: "store", title: "Sourced in Thailand", text: "We buy from a licensed pharmacy or hospital network." },
    { id: "s4", icon: "snow", title: "Packed & cleared", text: "Cold-chain packing, shipping and customs clearance." },
    { id: "s5", icon: "home", title: "Delivered to you", text: "Doorstep delivery anywhere in Bangladesh." },
  ],
  categories: [
    { id: "c1", icon: "ribbon", title: "Cancer medicines", text: "Targeted therapy & oral chemotherapy" },
    { id: "c2", icon: "kidney", title: "Transplant care", text: "Immunosuppressants after transplant" },
    { id: "c3", icon: "syringe", title: "Biologics & injectables", text: "Cold-chain medicines & vaccines" },
    { id: "c4", icon: "dna", title: "Rare diseases", text: "Specialised & hard-to-find medicines" },
    { id: "c5", icon: "heart", title: "Heart & blood", text: "Cardiac and specialised blood medicines" },
    { id: "c6", icon: "brain", title: "Neurology", text: "Epilepsy, MS & specialist neuro care" },
    { id: "c7", icon: "baby", title: "Fertility", text: "IVF and hormone medicines" },
    { id: "c8", icon: "liver", title: "Liver & hepatitis", text: "Antiviral & liver disease medicines" },
  ],
};

/* Hero point ar form point er icon (kromanushare) */
const HERO_ICONS = ["shield", "rx", "snow", "stamp"];
const REQUEST_ICONS = ["rx", "clock", "shield"];

/* ---------------------------- HELPERS ---------------------------- */
const has = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/* "+880 1XXX-XXXXXX" -> "tel:+8801XXXXXXXXX" */
const telLink = (phone) => {
  const digits = String(phone || "").replace(/[^0-9+]/g, "");
  return digits ? `tel:${digits}` : "";
};

/* "+880 1XXX-XXXXXX" -> "https://wa.me/8801XXXXXXXXX" */
const waLink = (phone) => {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  return digits ? `https://wa.me/${digits}` : "";
};

/* API theke lekha ane; na pele FALLBACK */
const useMedicineData = () => {
  const [data, setData] = useState(FALLBACK);
  const [live, setLive] = useState(false); // API theke ashle true (tokhon form server e jay)

  useEffect(() => {
    const ctrl = new AbortController();

    fetch(`${API_URL}/medicine`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        const d = json && json.data;
        if (!d || !d.settings) return;
        // Admin e khali rakha lekha = website e lukano, tai API er value-i boshbe
        const settings = { ...FALLBACK.settings, ...d.settings };
        ["hero_points", "track_steps", "request_points", "notice_points"].forEach((k) => {
          settings[k] = list(d.settings[k]);
        });
        setData({
          settings,
          pillars: list(d.pillars),
          steps: list(d.steps),
          categories: list(d.categories),
        });
        setLive(true);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Medicine page: API theke data pawa jayni, demo lekha dekhacche.", err.message);
      });

    return () => ctrl.abort();
  }, []);

  return { data, live };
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
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  rx: <><path d="M6 4h5a3 3 0 0 1 0 6H6V4zM6 10v10M10 10l8 10M18 13l-6 7" /></>,
  snow: <><path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11" /><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" /></>,
  stamp: <><path d="M9 3h6l-1 7h4a2 2 0 0 1 2 2v2H4v-2a2 2 0 0 1 2-2h4z" /><path d="M5 18h14M7 21h10" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  store: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11z" /><path d="M5 13v8h14v-8M10 21v-5h4v5" /></>,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
  ribbon: <><path d="M12 3a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4z" /><path d="M10 13l-4 8 3-1 1.5 2.5L13 15M14 13l4 8-3-1-1.5 2.5L11 15" /></>,
  kidney: <><path d="M9 4C5.5 4 4 7 4 11s1.5 8 5 8c2 0 3-1.5 3-3.5 0-1.5-1-2.5-1-4.5s1-3 1-4.5C12 5 11 4 9 4z" /><path d="M15 4c3.5 0 5 3 5 7s-1.5 8-5 8" /></>,
  syringe: <><path d="M18 2l4 4M20 4l-9.5 9.5M14 4l6 6M8.5 11.5l4 4M11 9l-7 7v4h4l7-7" /></>,
  dna: <><path d="M7 3c0 6 10 6 10 12s-10 3-10 6M17 3c0 6-10 6-10 12" /><path d="M8 7h8M8 17h8" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  brain: <><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z" /></>,
  baby: <><circle cx="12" cy="8" r="4" /><path d="M6 21c0-3.3 2.7-6 6-6s6 2.7 6 6" /></>,
  liver: <path d="M3 9c0-3 3-5 8-5s10 1 10 5c0 5-6 11-10 11-2 0-2-3-4-4S3 13 3 9z" />,
  pill: <><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9.5 9.5l5 5" /></>,
  plane: <path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3L15.5 13l.5 8L14.5 22.5 12 15" />,
  thermo: <><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z" /><path d="M12 9v7" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

const Icon = ({ name, size = 20 }) => (
  <svg {...base} width={size} height={size}>
    {paths[name] || paths.check}
  </svg>
);

const WhatsAppIcon = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
  </svg>
);

/* ------------------- Scroll e ashle animation ------------------- */
const Reveal = ({ children, className = "", delay = 0, as: Tag = "div" }) => {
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
    <Tag ref={ref} className={`md-reveal ${shown ? "is-shown" : ""} ${className}`} style={{ "--d": `${delay}s` }}>
      {children}
    </Tag>
  );
};

const SectionHead = ({ eyebrow, title, text, light = false }) => {
  if (!has(eyebrow) && !has(title) && !has(text)) return null;
  return (
    <Reveal className={`md-head ${light ? "md-head--light" : ""}`}>
      {has(eyebrow) && <span className="md-eyebrow">{eyebrow}</span>}
      {has(title) && <h2>{title}</h2>}
      {has(text) && <p>{text}</p>}
    </Reveal>
  );
};

/* ---------------------------- FORM ---------------------------- */
const MAX_MB = 10;
const MAX_FILES = 5;
const MAX_MEDICINES = 10;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,24}$/;
const newItem = () => ({ id: Date.now() + Math.random(), name: "", qty: "" });

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  district: "",
  doctor: "",
  urgency: "Regular",
  notes: "",
  agree: false,
  md_trap: "", // lukano field: bot dhore
};

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar",
  "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha",
  "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore", "Jhalokathi",
  "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram",
  "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj",
  "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail",
  "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi",
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj",
  "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
  "Other",
];

/* Server er error -> form er kon jaygay dekhabe */
const fieldOf = (key) => {
  if (key.indexOf("medicines") === 0) return "items";
  if (key.indexOf("prescriptions") === 0) return "files";
  return key;
};

/* ---------------------------- PAGE ---------------------------- */
const Medicine = () => {
  const { data, live } = useMedicineData();
  const { settings: s, pillars, steps, categories } = data;

  const [form, setForm] = useState(emptyForm);
  const [items, setItems] = useState([newItem()]);
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sentRef, setSentRef] = useState("");
  const formRef = useRef(null);

  const hotline = has(s.hotline) ? s.hotline.trim() : "";
  const hotlineLink = has(s.hotline_link) ? s.hotline_link : telLink(hotline);
  const whatsappLink = has(s.whatsapp_link) ? s.whatsapp_link : waLink(s.whatsapp);
  const heroPoints = list(s.hero_points).filter(has);
  const trackSteps = list(s.track_steps).filter(has);
  const trackDone = Number(s.track_done) || 0;
  const requestPoints = list(s.request_points).filter(has);
  const noticePoints = list(s.notice_points).filter(has);
  const showTrack = !!s.track_show && (trackSteps.length > 0 || has(s.track_from) || has(s.track_to));
  const showWa = !!whatsappLink && has(s.hero_wa_label);
  const showNotice = has(s.notice_title) || noticePoints.length > 0;

  const setField = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: "" }));
  };

  const goToForm = () => {
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* Medicine list (add / remove row) */
  const setItem = (id, key, value) => {
    setItems((rows) => rows.map((it) => (it.id === id ? { ...it, [key]: value } : it)));
    setErrors((er) => ({ ...er, items: "" }));
  };
  const addItem = () => setItems((rows) => (rows.length < MAX_MEDICINES ? [...rows, newItem()] : rows));
  const removeItem = (id) => setItems((rows) => (rows.length > 1 ? rows.filter((it) => it.id !== id) : rows));

  /* Prescription upload */
  const pickFiles = (picked) => {
    const all = Array.from(picked);
    const good = all.filter((f) => /\.(pdf|jpe?g|png)$/i.test(f.name) && f.size <= MAX_MB * 1024 * 1024);
    if (good.length < all.length) setFileError(`Only PDF, JPG or PNG files up to ${MAX_MB} MB are allowed.`);
    else if (files.length + good.length > MAX_FILES) setFileError(`You can upload up to ${MAX_FILES} files.`);
    else setFileError("");
    setFiles((prev) => [...prev, ...good].slice(0, MAX_FILES));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = "Please enter the patient's name.";
    if (!PHONE_RE.test(form.phone.trim())) er.phone = "Please enter a valid phone number.";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = "Please enter a valid email.";
    if (!form.district) er.district = "Please select your district.";
    if (!items.some((it) => it.name.trim())) er.items = "Please add at least one medicine name.";
    else if (items.some((it) => !it.name.trim() && it.qty.trim())) er.items = "Please write the medicine name in every row.";
    if (!form.agree) er.agree = "Please confirm to continue.";
    setErrors(er);
    setSendError("");
    if (!files.length) setFileError("Please upload a valid prescription.");
    if (Object.keys(er).length || !files.length) return;

    if (!live) {
      setSendError(hotline ? `We could not send your request right now. Please call ${hotline}.` : "We could not send your request right now. Please try again in a minute.");
      return;
    }

    const body = new FormData();
    ["name", "phone", "email", "district", "doctor", "notes", "md_trap"].forEach((k) => body.append(k, form[k].trim()));
    body.append("urgency", form.urgency.toLowerCase());
    body.append("agree", form.agree ? "1" : "0");
    body.append(
      "medicines",
      JSON.stringify(items.filter((it) => it.name.trim()).map((it) => ({ name: it.name.trim(), qty: it.qty.trim() })))
    );
    files.forEach((f) => body.append("prescriptions[]", f));

    setSending(true);
    try {
      const res = await fetch(`${API_URL}/medicine/requests`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 422 && json.errors) {
        const next = {};
        Object.keys(json.errors).forEach((k) => {
          const key = fieldOf(k);
          if (!next[key]) next[key] = json.errors[k][0];
        });
        if (next.files) setFileError(next.files);
        delete next.files;
        setErrors(next);
        setSending(false);
        return;
      }
      if (res.status === 413) {
        setFileError("The files are too big. Please upload smaller files.");
        setSending(false);
        return;
      }
      if (res.status === 429) {
        setSendError("Too many requests. Please wait a minute and try again.");
        setSending(false);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setSentRef(json.data && json.data.ref_code ? json.data.ref_code : "");
    } catch (err) {
      setSendError(hotline ? `We could not send your request. Please try again or call ${hotline}.` : "We could not send your request. Please check your internet and try again.");
    }
    setSending(false);
  };

  const reset = () => {
    setForm(emptyForm);
    setItems([newItem()]);
    setFiles([]);
    setFileError("");
    setErrors({});
    setSendError("");
    setSentRef("");
  };

  const firstName = form.name.trim().split(" ")[0] || "dear guest";

  return (
    <main className="md-page">
      {/* ================= HERO ================= */}
      <section className="md-hero">
        <div className={`md-container md-hero-grid ${showTrack ? "" : "md-hero-grid--solo"}`}>
          <div className="md-hero-text">
            {has(s.hero_badge) && (
              <span className="md-badge">
                <Icon name="pill" size={16} /> {s.hero_badge}
              </span>
            )}
            <h1>
              {s.hero_title} {has(s.hero_highlight) && <em>{s.hero_highlight}</em>}
            </h1>
            {has(s.hero_text) && <p>{s.hero_text}</p>}

            {heroPoints.length > 0 && (
              <ul className="md-hero-points">
                {heroPoints.map((p, i) => (
                  <li key={p}>
                    <Icon name={HERO_ICONS[i] || "check"} size={18} /> {p}
                  </li>
                ))}
              </ul>
            )}

            {(has(s.hero_btn_label) || showWa) && (
              <div className="md-hero-actions">
                {has(s.hero_btn_label) && (
                  <button type="button" className="md-btn" onClick={goToForm}>
                    <Icon name="upload" size={18} /> {s.hero_btn_label}
                  </button>
                )}
                {showWa && (
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="md-btn md-btn--wa">
                    <WhatsAppIcon /> {s.hero_wa_label}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Order tracking card (demo) */}
          {showTrack && (
            <div className="md-track" aria-label="Example medicine order">
              <div className="md-track-head">
                <div>
                  <small>Order</small>
                  <strong>{has(s.track_code) ? s.track_code : "—"}</strong>
                </div>
                {has(s.track_temp) && (
                  <span className="md-temp">
                    <Icon name="thermo" size={16} /> {s.track_temp}
                  </span>
                )}
              </div>

              {(has(s.track_from) || has(s.track_to)) && (
                <div className="md-route">
                  <div className="md-route-end">
                    <span className="md-flag" aria-hidden="true">
                      🇹🇭
                    </span>
                    <div>
                      <strong>{s.track_from}</strong>
                      {has(s.track_from_text) && <small>{s.track_from_text}</small>}
                    </div>
                  </div>
                  <div className="md-route-line" aria-hidden="true">
                    <span className="md-route-plane">
                      <Icon name="plane" size={18} />
                    </span>
                  </div>
                  <div className="md-route-end md-route-end--to">
                    <span className="md-flag" aria-hidden="true">
                      🇧🇩
                    </span>
                    <div>
                      <strong>{s.track_to}</strong>
                      {has(s.track_to_text) && <small>{s.track_to_text}</small>}
                    </div>
                  </div>
                </div>
              )}

              {trackSteps.length > 0 && (
                <ol className="md-track-steps">
                  {trackSteps.map((t, i) => {
                    const state = i < trackDone ? "done" : i === trackDone ? "now" : "todo";
                    return (
                      <li key={`${t}-${i}`} className={`is-${state}`} style={{ "--i": i }}>
                        <span className="md-step-dot">{state === "done" ? <Icon name="check" size={12} /> : null}</span>
                        {t}
                        {state === "now" && <em>In progress</em>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================= PILLARS ================= */}
      {pillars.length > 0 && (
        <section className="md-section">
          <div className="md-container">
            <SectionHead eyebrow={s.pillars_label} title={s.pillars_title} text={s.pillars_text} />
            <div className="md-pillars">
              {pillars.map((p, i) => (
                <Reveal key={p.id} className="md-pillar" delay={(i % 4) * 0.08}>
                  <span className="md-pillar-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="md-pillar-icon">
                    <Icon name={p.icon} size={28} />
                  </span>
                  <h3>{p.title}</h3>
                  {has(p.text) && <p>{p.text}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= HOW IT WORKS ================= */}
      {steps.length > 0 && (
        <section className="md-section md-section--soft">
          <div className="md-container">
            <SectionHead eyebrow={s.steps_label} title={s.steps_title} text={s.steps_text} />
            <ol className="md-steps">
              {steps.map((st, i) => (
                <Reveal as="li" key={st.id} className="md-step" delay={i * 0.08}>
                  <span className="md-step-icon">
                    <Icon name={st.icon} size={24} />
                    <b>{i + 1}</b>
                  </span>
                  <h3>{st.title}</h3>
                  {has(st.text) && <p>{st.text}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ================= CATEGORIES ================= */}
      {categories.length > 0 && (
        <section className="md-section">
          <div className="md-container">
            <SectionHead eyebrow={s.cats_label} title={s.cats_title} text={s.cats_text} />
            <div className="md-cats">
              {categories.map((c, i) => (
                <Reveal key={c.id} className="md-cat" delay={(i % 4) * 0.06}>
                  <span className="md-cat-icon">
                    <Icon name={c.icon} size={24} />
                  </span>
                  <div>
                    <h3>{c.title}</h3>
                    {has(c.text) && <p>{c.text}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
            {has(s.cats_note) && (
              <p className="md-cats-note">
                <Icon name="alert" size={16} /> {s.cats_note}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ================= REQUEST FORM ================= */}
      <section className="md-section md-form-wrap" ref={formRef} id="request">
        <div className="md-container md-request">
          <aside className="md-request-info">
            {has(s.request_label) && <span className="md-eyebrow">{s.request_label}</span>}
            {has(s.request_title) && <h2>{s.request_title}</h2>}
            {has(s.request_text) && <p>{s.request_text}</p>}

            {requestPoints.length > 0 && (
              <ul className="md-request-points">
                {requestPoints.map((p, i) => (
                  <li key={p}>
                    <span>
                      <Icon name={REQUEST_ICONS[i] || "check"} size={18} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            )}

            {hotline && (
              <a href={hotlineLink} className="md-call">
                <span>
                  <Icon name="phone" size={18} />
                </span>
                <div>
                  {has(s.call_label) && <small>{s.call_label}</small>}
                  {hotline}
                </div>
              </a>
            )}
          </aside>

          {sentRef ? (
            <div className="md-form md-form--done" role="status">
              <span className="md-done-icon">
                <Icon name="check" size={34} />
              </span>
              <h3>Request received!</h3>
              <p>
                Thank you, {firstName}. Our pharmacist will verify your prescription and send you a quote on WhatsApp within 24 hours.
              </p>
              <span className="md-ref">
                Reference: <b>{sentRef}</b>
              </span>
              <button type="button" className="md-btn md-btn--ghost" onClick={reset}>
                Request another medicine
              </button>
            </div>
          ) : (
            <form className="md-form" onSubmit={handleSubmit} noValidate>
              {/* Bot dhorar lukano field: manush dekhe na */}
              <input
                type="text"
                name="md_trap"
                value={form.md_trap}
                onChange={setField("md_trap")}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
              />

              <div className="md-fields">
                <label className={`md-field ${errors.name ? "has-error" : ""}`}>
                  <span>
                    Patient name <i>*</i>
                  </span>
                  <input type="text" maxLength={80} value={form.name} onChange={setField("name")} placeholder="Full name" autoComplete="name" />
                  {errors.name && <em>{errors.name}</em>}
                </label>
                <label className={`md-field ${errors.phone ? "has-error" : ""}`}>
                  <span>
                    Phone / WhatsApp <i>*</i>
                  </span>
                  <input type="tel" maxLength={30} value={form.phone} onChange={setField("phone")} placeholder="+880 1XXX-XXXXXX" autoComplete="tel" />
                  {errors.phone && <em>{errors.phone}</em>}
                </label>
                <label className={`md-field ${errors.email ? "has-error" : ""}`}>
                  <span>Email</span>
                  <input type="email" maxLength={120} value={form.email} onChange={setField("email")} placeholder="you@example.com" autoComplete="email" />
                  {errors.email && <em>{errors.email}</em>}
                </label>
                <label className={`md-field ${errors.district ? "has-error" : ""}`}>
                  <span>
                    Delivery district <i>*</i>
                  </span>
                  <select value={form.district} onChange={setField("district")}>
                    <option value="">Select district</option>
                    {districts.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  {errors.district && <em>{errors.district}</em>}
                </label>
              </div>

              {/* Medicine list */}
              <div className={`md-items ${errors.items ? "has-error" : ""}`}>
                <div className="md-items-head">
                  <span>
                    Medicines <i>*</i>
                  </span>
                  <small>Name, strength &amp; quantity</small>
                </div>
                {items.map((it, i) => (
                  <div key={it.id} className="md-item">
                    <span className="md-item-no">{i + 1}</span>
                    <input
                      type="text"
                      maxLength={120}
                      value={it.name}
                      onChange={(e) => setItem(it.id, "name", e.target.value)}
                      placeholder="Medicine name & strength, e.g. Brand 150 mg"
                      aria-label={`Medicine ${i + 1} name`}
                    />
                    <input
                      type="text"
                      maxLength={30}
                      className="md-item-qty"
                      value={it.qty}
                      onChange={(e) => setItem(it.id, "qty", e.target.value)}
                      placeholder="Qty"
                      aria-label={`Medicine ${i + 1} quantity`}
                    />
                    <button
                      type="button"
                      className="md-item-remove"
                      onClick={() => removeItem(it.id)}
                      disabled={items.length === 1}
                      aria-label={`Remove medicine ${i + 1}`}
                    >
                      <Icon name="x" size={16} />
                    </button>
                  </div>
                ))}
                <button type="button" className="md-add" onClick={addItem} disabled={items.length >= MAX_MEDICINES}>
                  <Icon name="plus" size={16} /> Add another medicine
                </button>
                {errors.items && <em>{errors.items}</em>}
              </div>

              {/* Prescription upload */}
              <div className={`md-field md-field--full ${fileError ? "has-error" : ""}`}>
                <span>
                  Prescription <i>*</i>
                </span>
                <label className="md-upload">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      pickFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <span className="md-upload-icon">
                    <Icon name="upload" size={24} />
                  </span>
                  <strong>
                    Upload prescription <u>browse</u>
                  </strong>
                  <small>
                    PDF, JPG or PNG · up to {MAX_FILES} files, {MAX_MB} MB each
                  </small>
                </label>
                {files.length > 0 && (
                  <ul className="md-files">
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`}>
                        <Icon name="file" size={15} />
                        <span>{f.name}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${f.name}`}
                          onClick={() => {
                            setFiles((prev) => prev.filter((_, k) => k !== i));
                            setFileError("");
                          }}
                        >
                          <Icon name="x" size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {fileError && <em>{fileError}</em>}
              </div>

              <div className="md-fields">
                <label className={`md-field ${errors.doctor ? "has-error" : ""}`}>
                  <span>Prescribing doctor / hospital</span>
                  <input type="text" maxLength={120} value={form.doctor} onChange={setField("doctor")} placeholder="e.g. Dr. Name, Hospital" />
                  {errors.doctor && <em>{errors.doctor}</em>}
                </label>
                <div className="md-field">
                  <span>How soon do you need it?</span>
                  <div className="md-radios" role="radiogroup" aria-label="How soon do you need it?">
                    {["Regular", "Urgent"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        role="radio"
                        aria-checked={form.urgency === u}
                        className={form.urgency === u ? "is-on" : ""}
                        onClick={() => setForm((f) => ({ ...f, urgency: u }))}
                      >
                        {u === "Urgent" && <Icon name="clock" size={15} />} {u}
                      </button>
                    ))}
                  </div>
                </div>
                <label className={`md-field md-field--full ${errors.notes ? "has-error" : ""}`}>
                  <span>Notes (optional)</span>
                  <textarea rows="3" maxLength={1000} value={form.notes} onChange={setField("notes")} placeholder="Anything we should know, e.g. needs cold storage, last purchase details" />
                  {errors.notes && <em>{errors.notes}</em>}
                </label>
              </div>

              <label className={`md-check ${errors.agree ? "has-error" : ""}`}>
                <input type="checkbox" checked={form.agree} onChange={setField("agree")} />
                <span className="md-check-box" aria-hidden="true">
                  <Icon name="check" size={13} />
                </span>
                I confirm this is a valid prescription from a registered doctor and the medicine is for the named patient.
              </label>
              {errors.agree && <em className="md-check-error">{errors.agree}</em>}

              {sendError && (
                <p className="md-send-error" role="alert">
                  <Icon name="alert" size={16} /> {sendError}
                </p>
              )}

              <button type="submit" className="md-btn md-btn--full" disabled={sending}>
                {sending ? (
                  <>
                    <span className="md-spinner" aria-hidden="true" /> Sending...
                  </>
                ) : (
                  <>
                    Request a Quote <Icon name="arrow" size={18} />
                  </>
                )}
              </button>
              {has(s.form_note) && <p className="md-form-note">{s.form_note}</p>}
            </form>
          )}
        </div>
      </section>

      {/* ================= NOTICE ================= */}
      {showNotice && (
        <section className="md-notice-wrap">
          <div className="md-container">
            <Reveal className="md-notice">
              <span className="md-notice-icon">
                <Icon name="alert" size={24} />
              </span>
              <div>
                {has(s.notice_title) && <h3>{s.notice_title}</h3>}
                {noticePoints.length > 0 && (
                  <ul>
                    {noticePoints.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
};

export default Medicine;