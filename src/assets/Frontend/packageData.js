// packageData.js
// AKBH treatment packages — Name, Image, Icon, Category, Estimate Cost (BDT lakh range)

export const HOTLINE = "+880 1XXX-XXXXXX";
export const HOTLINE_LINK = "tel:+8801XXXXXXXXX";

// Cost BDT "lakh" unit e (1 lakh = 1,00,000 taka).
export const costText = (p) => {
    if (p.costMin === p.costMax) return `৳${p.costMin} Lakh`;
    return `৳${p.costMin} – ৳${p.costMax} Lakh`;
};

// Filter er category list (icon gula HospitalUi te thakte hobe)
export const categories = [
    { id: "heart", label: "Heart", icon: "heart" },
    { id: "cancer", label: "Cancer", icon: "shield" },
    { id: "ortho", label: "Bone & Joint", icon: "bone" },
    { id: "transplant", label: "Transplant", icon: "kidney" },
    { id: "neuro", label: "Neuro & Spine", icon: "brain" },
    { id: "general", label: "General", icon: "stetho" },
];

/*
  ICON NOTE:
  "icon" / category icon gula tomar HospitalUi er <Icon /> component e thakte hobe.
  Na dekhale ei safe name theke boshao:
    award, search, check, arrow, calendar, bed, pin, shield, stetho, phone, right, star

  IMAGE NOTE:
  ekhon "img" e demo photo (picsum) dewa ache — browser e image dekhabe.
  Nijer photo boshate: img: "/images/packages/cardiac.jpg" (public folder e chobi rakho)।
*/
export const packages = [
    // ---------- HEART ----------
    {
        slug: "cardiac-care",
        title: "Cardiac Care & Heart Surgery",
        img: "https://picsum.photos/seed/akbh-cardiac/800/520",
        icon: "heart",
        category: "heart",
        color: "#ee3123",
        costMin: 3,
        costMax: 12,
    },
    {
        slug: "angioplasty-stent",
        title: "Angioplasty & Heart Stent",
        img: "https://picsum.photos/seed/akbh-angio/800/520",
        icon: "heart",
        category: "heart",
        color: "#e53935",
        costMin: 2,
        costMax: 7,
    },

    // ---------- CANCER ----------
    {
        slug: "cancer-oncology",
        title: "Cancer Treatment (Oncology)",
        img: "https://picsum.photos/seed/akbh-oncology/800/520",
        icon: "shield",
        category: "cancer",
        color: "#8e24aa",
        costMin: 4,
        costMax: 30,
    },
    {
        slug: "chemo-radiation",
        title: "Chemotherapy & Radiation",
        img: "https://picsum.photos/seed/akbh-chemo/800/520",
        icon: "shield",
        category: "cancer",
        color: "#9c27b0",
        costMin: 3,
        costMax: 18,
    },

    // ---------- BONE & JOINT ----------
    {
        slug: "knee-replacement",
        title: "Knee Replacement",
        img: "https://picsum.photos/seed/akbh-knee/800/520",
        icon: "bone",
        category: "ortho",
        color: "#1e88e5",
        costMin: 2,
        costMax: 7,
    },
    {
        slug: "hip-replacement",
        title: "Hip Replacement",
        img: "https://picsum.photos/seed/akbh-hip/800/520",
        icon: "bone",
        category: "ortho",
        color: "#1565c0",
        costMin: 2,
        costMax: 8,
    },

    // ---------- TRANSPLANT ----------
    {
        slug: "kidney-transplant",
        title: "Kidney Transplant",
        img: "https://picsum.photos/seed/akbh-kidney/800/520",
        icon: "kidney",
        category: "transplant",
        color: "#00897b",
        costMin: 8,
        costMax: 25,
    },
    {
        slug: "liver-transplant",
        title: "Liver Transplant",
        img: "https://picsum.photos/seed/akbh-liver/800/520",
        icon: "kidney",
        category: "transplant",
        color: "#00695c",
        costMin: 15,
        costMax: 40,
    },

    // ---------- NEURO & SPINE ----------
    {
        slug: "brain-neuro",
        title: "Brain & Neuro Surgery",
        img: "https://picsum.photos/seed/akbh-neuro/800/520",
        icon: "brain",
        category: "neuro",
        color: "#5e35b1",
        costMin: 5,
        costMax: 20,
    },
    {
        slug: "spine-surgery",
        title: "Spine Surgery",
        img: "https://picsum.photos/seed/akbh-spine/800/520",
        icon: "brain",
        category: "neuro",
        color: "#512da8",
        costMin: 3,
        costMax: 10,
    },

    // ---------- GENERAL ----------
    {
        slug: "health-checkup",
        title: "Full Body Health Checkup",
        img: "https://picsum.photos/seed/akbh-checkup/800/520",
        icon: "stetho",
        category: "general",
        color: "#689f38",
        costMin: 1,
        costMax: 3,
    },
    {
        slug: "eye-care",
        title: "Eye Care & LASIK",
        img: "https://picsum.photos/seed/akbh-eye/800/520",
        icon: "eye",
        category: "general",
        color: "#039be5",
        costMin: 1,
        costMax: 5,
    },
];