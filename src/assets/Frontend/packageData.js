// packageData.js
// Helper + fallback data. Asol package gula API theke ashe: GET /api/packages
// Field gula API-r sathe mil rekhe: image_url, cost_min, cost_max (Lakh)

export const HOTLINE = "+880 1XXX-XXXXXX";
export const HOTLINE_LINK = "tel:+8801XXXXXXXXX";

// Cost BDT "lakh" unit e (1 lakh = 1,00,000 taka).
export const costText = (p) => {
    if (p.cost_min === p.cost_max) return `৳${p.cost_min} Lakh`;
    return `৳${p.cost_min} – ৳${p.cost_max} Lakh`;
};

// Filter er category list — API fail korle ei fallback cholbe
export const categories = [
    { id: "heart", label: "Heart", icon: "heart" },
    { id: "cancer", label: "Cancer", icon: "shield" },
    { id: "ortho", label: "Bone & Joint", icon: "bone" },
    { id: "transplant", label: "Transplant", icon: "kidney" },
    { id: "neuro", label: "Neuro & Spine", icon: "brain" },
    { id: "general", label: "General", icon: "stetho" },
];

/*
  Niche fallback packages — API theke data na ashle (server off) eita dekhabe.
  Asol data admin panel theke add/edit hobe, DB te thakbe.
*/
export const packages = [
    { id: "cardiac-care", slug: "cardiac-care", title: "Cardiac Care & Heart Surgery", image_url: "https://picsum.photos/seed/akbh-cardiac/800/520", icon: "heart", category: "heart", color: "#ee3123", cost_min: 3, cost_max: 12 },
    { id: "cancer-oncology", slug: "cancer-oncology", title: "Cancer Treatment (Oncology)", image_url: "https://picsum.photos/seed/akbh-oncology/800/520", icon: "shield", category: "cancer", color: "#8e24aa", cost_min: 4, cost_max: 30 },
    { id: "knee-replacement", slug: "knee-replacement", title: "Knee Replacement", image_url: "https://picsum.photos/seed/akbh-knee/800/520", icon: "bone", category: "ortho", color: "#1e88e5", cost_min: 2, cost_max: 7 },
    { id: "kidney-transplant", slug: "kidney-transplant", title: "Kidney Transplant", image_url: "https://picsum.photos/seed/akbh-kidney/800/520", icon: "kidney", category: "transplant", color: "#00897b", cost_min: 8, cost_max: 25 },
    { id: "brain-neuro", slug: "brain-neuro", title: "Brain & Neuro Surgery", image_url: "https://picsum.photos/seed/akbh-neuro/800/520", icon: "brain", category: "neuro", color: "#5e35b1", cost_min: 5, cost_max: 20 },
    { id: "health-checkup", slug: "health-checkup", title: "Full Body Health Checkup", image_url: "https://picsum.photos/seed/akbh-checkup/800/520", icon: "stetho", category: "general", color: "#689f38", cost_min: 1, cost_max: 3 },
];