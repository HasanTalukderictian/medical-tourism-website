/* =====================================================
   PLAN YOUR TREATMENT — DATA
   PlanTreatment.jsx ei file theke data ane.
   Shob cost BDT (৳) te. Dam gula "dhore neoa" (approximate) —
   asol dam hospital report dekhe confirm kore.
   Notun hospital / doctor / department ekhanei add koro.
   (Doctor er naam/fee sample — asol tottho diye bodle nite paro.)
   ===================================================== */

/* ---------------------------- DEPARTMENTS ----------------------------
   id        : unique (code e use hoy)
   icon      : PlanTreatment.jsx er "paths" theke (heart, bone, brain, stomach, ribbon, kidney, baby, eye, ear, plus ...)
   cost      : [min, max] BDT — India base dhore. Country/hospital/package factor er sathe bare/kome.
------------------------------------------------------------------- */
export const departments = [{
        id: "cardiology",
        name: "Cardiology",
        sub: "Heart care",
        icon: "heart",
        examples: ["Angioplasty", "Bypass surgery", "Valve replacement", "Pacemaker"],
        cost: [400000, 1500000],
    },
    {
        id: "orthopedics",
        name: "Orthopedics",
        sub: "Bone & joint",
        icon: "bone",
        examples: ["Knee replacement", "Hip replacement", "Spine surgery"],
        cost: [350000, 1100000],
    },
    {
        id: "neurosciences",
        name: "Neurosciences",
        sub: "Brain & spine",
        icon: "brain",
        examples: ["Brain tumor surgery", "Spine surgery", "Stroke care"],
        cost: [450000, 1800000],
    },
    {
        id: "oncology",
        name: "Oncology",
        sub: "Cancer care",
        icon: "ribbon",
        examples: ["Chemotherapy", "Surgical oncology", "Radiation therapy"],
        cost: [500000, 2000000],
    },
    {
        id: "liver-transplant",
        name: "Liver & Transplant",
        sub: "Liver & GI",
        icon: "stomach",
        examples: ["Liver transplant", "Robotic GI surgery", "HPB surgery"],
        cost: [1800000, 4000000],
    },
    {
        id: "nephrology",
        name: "Nephrology & Urology",
        sub: "Kidney care",
        icon: "kidney",
        examples: ["Dialysis", "Kidney transplant", "Kidney stone surgery"],
        cost: [300000, 2500000],
    },
    {
        id: "gastroenterology",
        name: "Gastroenterology",
        sub: "Stomach & digestion",
        icon: "stomach",
        examples: ["Endoscopy", "Gallbladder surgery", "GI cancer care"],
        cost: [250000, 1200000],
    },
    {
        id: "fertility",
        name: "Fertility & IVF",
        sub: "IVF & reproduction",
        icon: "baby",
        examples: ["IVF", "IUI", "ICSI", "Fertility assessment"],
        cost: [250000, 900000],
    },
    {
        id: "eye-care",
        name: "Eye Care",
        sub: "Ophthalmology",
        icon: "eye",
        examples: ["Cataract surgery", "LASIK", "Retina surgery"],
        cost: [80000, 500000],
    },
    {
        id: "ent",
        name: "ENT",
        sub: "Ear, nose & throat",
        icon: "ear",
        examples: ["Cochlear implant", "Sinus surgery", "Tonsillectomy"],
        cost: [120000, 900000],
    },
    {
        id: "others",
        name: "Others",
        sub: "Not sure?",
        icon: "plus",
        examples: ["Tell us your need"],
        cost: [0, 0],
    },
];

/* ---------------------------- COUNTRIES ----------------------------
   factor : India base er upore BDT gun. India = 1.
   code   : flag image er jonno (flagcdn)
------------------------------------------------------------------- */
export const countries = [{
        id: "india",
        name: "India",
        flag: "🇮🇳",
        code: "in",
        note: "Most popular for Bangladeshi patients",
        flight: "1–3 hrs flight",
        visa: "in 3–7 days",
        factor: 1,
    },
    {
        id: "thailand",
        name: "Thailand",
        flag: "🇹🇭",
        code: "th",
        note: "Advanced hospitals, easy visa",
        flight: "2–3 hrs flight",
        visa: "on arrival",
        factor: 1.7,
    },
    {
        id: "malaysia",
        name: "Malaysia",
        flag: "🇲🇾",
        code: "my",
        note: "Modern care, English speaking",
        flight: "3–4 hrs flight",
        visa: "in 3–5 days",
        factor: 1.6,
    },
    {
        id: "singapore",
        name: "Singapore",
        flag: "🇸🇬",
        code: "sg",
        note: "World-class, premium care",
        flight: "3–4 hrs flight",
        visa: "in 3–5 days",
        factor: 2.6,
    },
];

/* ---------------------------- HOSPITALS ----------------------------
   country : country id
   depts   : jei jei department ei hospital e ache (step e filter hoy)
   factor  : hospital onujayi dam ektu kom/beshi
   image   : chhobi link (na dile icon dekhabe) — null rakha ache
------------------------------------------------------------------- */
export const hospitals = [
    /* ===== INDIA ===== */
    {
        id: "max-delhi",
        name: "Max Healthcare",
        city: "New Delhi",
        country: "india",
        depts: ["cardiology", "oncology", "nephrology"],
        rating: 4.8,
        beds: 500,
        factor: 1.1,
        image: null,
    },
    {
        id: "medanta-gurgaon",
        name: "Medanta – The Medicity",
        city: "Gurugram",
        country: "india",
        depts: ["cardiology", "neurosciences", "liver-transplant", "nephrology", "oncology"],
        rating: 4.8,
        beds: 1250,
        factor: 1.15,
        image: null,
    },
    {
        id: "fortis-gurgaon",
        name: "Fortis Memorial Research Institute",
        city: "Gurugram",
        country: "india",
        depts: ["cardiology", "neurosciences", "orthopedics", "oncology"],
        rating: 4.7,
        beds: 1000,
        factor: 1.08,
        image: null,
    },
    {
        id: "apollo-chennai",
        name: "Apollo Hospitals",
        city: "Chennai",
        country: "india",
        depts: ["cardiology", "oncology", "liver-transplant", "nephrology", "gastroenterology"],
        rating: 4.8,
        beds: 1000,
        factor: 1.1,
        image: null,
    },
    {
        id: "sims-chennai",
        name: "SIMS Hospital Chennai",
        city: "Chennai",
        country: "india",
        depts: ["cardiology", "orthopedics", "oncology"],
        rating: 4.7,
        beds: 300,
        factor: 1.0,
        image: null,
    },
    {
        id: "kauvery-chennai",
        name: "Kauvery Hospital",
        city: "Chennai",
        country: "india",
        depts: ["cardiology", "orthopedics", "neurosciences", "liver-transplant", "gastroenterology"],
        rating: 4.6,
        beds: 400,
        factor: 0.95,
        image: null,
    },
    {
        id: "aravind-madurai",
        name: "Aravind Eye Hospital",
        city: "Madurai",
        country: "india",
        depts: ["eye-care"],
        rating: 4.9,
        beds: 600,
        factor: 0.9,
        image: null,
    },
    {
        id: "manipal-bangalore",
        name: "Manipal Hospital",
        city: "Bengaluru",
        country: "india",
        depts: ["cardiology", "orthopedics", "nephrology", "fertility", "ent"],
        rating: 4.7,
        beds: 650,
        factor: 1.02,
        image: null,
    },

    /* ===== THAILAND ===== */
    {
        id: "bumrungrad-bangkok",
        name: "Bumrungrad International Hospital",
        city: "Bangkok",
        country: "thailand",
        depts: ["cardiology", "oncology", "orthopedics", "fertility", "gastroenterology"],
        rating: 4.8,
        beds: 580,
        factor: 1.05,
        image: null,
    },
    {
        id: "bangkok-hospital",
        name: "Bangkok Hospital",
        city: "Bangkok",
        country: "thailand",
        depts: ["cardiology", "neurosciences", "oncology", "orthopedics"],
        rating: 4.7,
        beds: 650,
        factor: 1.0,
        image: null,
    },

    /* ===== MALAYSIA ===== */
    {
        id: "prince-court-kl",
        name: "Prince Court Medical Centre",
        city: "Kuala Lumpur",
        country: "malaysia",
        depts: ["cardiology", "orthopedics", "fertility", "nephrology"],
        rating: 4.7,
        beds: 300,
        factor: 1.05,
        image: null,
    },
    {
        id: "gleneagles-kl",
        name: "Gleneagles Kuala Lumpur",
        city: "Kuala Lumpur",
        country: "malaysia",
        depts: ["cardiology", "oncology", "neurosciences", "gastroenterology"],
        rating: 4.6,
        beds: 330,
        factor: 1.0,
        image: null,
    },

    /* ===== SINGAPORE ===== */
    {
        id: "mount-elizabeth-sg",
        name: "Mount Elizabeth Hospital",
        city: "Singapore",
        country: "singapore",
        depts: ["cardiology", "oncology", "neurosciences", "orthopedics", "liver-transplant"],
        rating: 4.9,
        beds: 345,
        factor: 1.1,
        image: null,
    },
];

/* ---------------------------- DOCTORS ----------------------------
   hospital : hospital id
   dept     : department id
   fee      : consultation fee (BDT)
------------------------------------------------------------------- */
export const doctors = [
    /* ===== Max Healthcare (New Delhi) ===== */
    {
        id: "max-balbir-singh",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Balbir Singh",
        title: "Group Chairman – Cardiac Sciences & Chief of Interventional Cardiology",
        experience: 35,
        languages: ["English", "Hindi"],
        fee: 3500,
    },
    {
        id: "max-viveka-kumar",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Viveka Kumar",
        title: "Chairman – Cardiology (Interventional, Electrophysiology, Pacemaker)",
        experience: 30,
        languages: ["English", "Hindi"],
        fee: 3200,
    },
    {
        id: "max-sameer-shrivastava",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Sameer Shrivastava",
        title: "Chairman – Non Invasive Cardiology",
        experience: 32,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "max-rajeev-rathi",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Rajeev Rathi",
        title: "Principal Director & Head – Transradial Interventional Programme",
        experience: 28,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "max-roopa-salwan",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Roopa Salwan",
        title: "Principal Director – Myocardial Infarction Program & Sr. Consultant",
        experience: 29,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "max-sunil-kumar-agarwal",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Sunil Kumar Agarwal",
        title: "Senior Director – Interventional Cardiology",
        experience: 26,
        languages: ["English", "Hindi"],
        fee: 2800,
    },
    {
        id: "max-vijay-kumar-chopra",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Vijay Kumar Chopra",
        title: "Senior Director – Cardiac Sciences, Interventional Cardiology",
        experience: 34,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "max-ganesh-kumar-mani",
        hospital: "max-delhi",
        dept: "cardiology",
        name: "Dr. Ganesh Kumar Mani",
        title: "Chairman – Cardiac Surgery (CTVS)",
        experience: 36,
        languages: ["English", "Hindi"],
        fee: 3500,
    },
    {
        id: "max-onco-1",
        hospital: "max-delhi",
        dept: "oncology",
        name: "Dr. Harit Chaturvedi",
        title: "Chairman – Max Institute of Cancer Care (Surgical Oncology)",
        experience: 33,
        languages: ["English", "Hindi"],
        fee: 3200,
    },
    {
        id: "max-neph-1",
        hospital: "max-delhi",
        dept: "nephrology",
        name: "Dr. Anant Kumar",
        title: "Chairman – Urology, Renal Transplant & Robotics",
        experience: 34,
        languages: ["English", "Hindi"],
        fee: 3000,
    },

    /* ===== Medanta (Gurugram) ===== */
    {
        id: "medanta-naresh-trehan",
        hospital: "medanta-gurgaon",
        dept: "cardiology",
        name: "Dr. Naresh Trehan",
        title: "Chairman & Managing Director – Cardiac Surgery (CTVS)",
        experience: 45,
        languages: ["English", "Hindi"],
        fee: 4000,
    },
    {
        id: "medanta-as-soin",
        hospital: "medanta-gurgaon",
        dept: "liver-transplant",
        name: "Dr. A. S. Soin",
        title: "Chairman – Institute of Liver Transplantation & Regenerative Medicine",
        experience: 38,
        languages: ["English", "Hindi"],
        fee: 4000,
    },
    {
        id: "medanta-neuro-1",
        hospital: "medanta-gurgaon",
        dept: "neurosciences",
        name: "Dr. V. S. Mehta",
        title: "Chairman – Neurosciences (Neurosurgery)",
        experience: 40,
        languages: ["English", "Hindi"],
        fee: 3500,
    },
    {
        id: "medanta-neph-1",
        hospital: "medanta-gurgaon",
        dept: "nephrology",
        name: "Dr. Dinesh Khullar",
        title: "Chairman – Nephrology & Kidney Transplant Medicine",
        experience: 32,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "medanta-onco-1",
        hospital: "medanta-gurgaon",
        dept: "oncology",
        name: "Dr. Tejinder Kataria",
        title: "Chairperson – Radiation Oncology",
        experience: 35,
        languages: ["English", "Hindi"],
        fee: 3200,
    },

    /* ===== Fortis (Gurugram) ===== */
    {
        id: "fortis-cardio-1",
        hospital: "fortis-gurgaon",
        dept: "cardiology",
        name: "Dr. Sanjay Mittal",
        title: "Director – Clinical & Preventive Cardiology",
        experience: 30,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "fortis-neuro-1",
        hospital: "fortis-gurgaon",
        dept: "neurosciences",
        name: "Dr. Sandeep Vaishya",
        title: "Executive Director – Neurosurgery (Brain & Spine)",
        experience: 32,
        languages: ["English", "Hindi"],
        fee: 3200,
    },
    {
        id: "fortis-ortho-1",
        hospital: "fortis-gurgaon",
        dept: "orthopedics",
        name: "Dr. Raju Vaishya",
        title: "Senior Consultant – Orthopedics & Joint Replacement",
        experience: 34,
        languages: ["English", "Hindi"],
        fee: 3000,
    },
    {
        id: "fortis-onco-1",
        hospital: "fortis-gurgaon",
        dept: "oncology",
        name: "Dr. Niranjan Naik",
        title: "Director – Surgical Oncology",
        experience: 30,
        languages: ["English", "Hindi"],
        fee: 3000,
    },

    /* ===== Apollo (Chennai) ===== */
    {
        id: "apollo-cardio-1",
        hospital: "apollo-chennai",
        dept: "cardiology",
        name: "Dr. Sai Satish",
        title: "Senior Interventional Cardiologist",
        experience: 25,
        languages: ["English", "Tamil", "Hindi"],
        fee: 2800,
    },
    {
        id: "apollo-onco-1",
        hospital: "apollo-chennai",
        dept: "oncology",
        name: "Dr. P. Guhan",
        title: "Senior Consultant – Surgical Oncology",
        experience: 24,
        languages: ["English", "Tamil"],
        fee: 2800,
    },
    {
        id: "apollo-liver-1",
        hospital: "apollo-chennai",
        dept: "liver-transplant",
        name: "Dr. Anand Ramamurthy",
        title: "Lead Consultant – Liver Transplant & HPB Surgery",
        experience: 22,
        languages: ["English", "Tamil"],
        fee: 3200,
    },
    {
        id: "apollo-neph-1",
        hospital: "apollo-chennai",
        dept: "nephrology",
        name: "Dr. Georgi Abraham",
        title: "Senior Consultant – Nephrology",
        experience: 36,
        languages: ["English", "Tamil"],
        fee: 2800,
    },
    {
        id: "apollo-gastro-1",
        hospital: "apollo-chennai",
        dept: "gastroenterology",
        name: "Dr. Jayanthi Venkataraman",
        title: "Senior Consultant – Gastroenterology & Hepatology",
        experience: 34,
        languages: ["English", "Tamil"],
        fee: 2600,
    },

    /* ===== SIMS Hospital (Chennai) ===== */
    {
        id: "sims-k-jai-shankar",
        hospital: "sims-chennai",
        dept: "cardiology",
        name: "Dr. K. Jai Shankar",
        title: "Senior Director & Senior Consultant Cardiologist",
        experience: 30,
        languages: ["English", "Tamil", "Hindi"],
        fee: 2500,
    },
    {
        id: "sims-ts-srinath",
        hospital: "sims-chennai",
        dept: "cardiology",
        name: "Dr. T S Srinath",
        title: "Director & Senior Consultant – Cardiology (DNB Cardiology)",
        experience: 24,
        languages: ["English", "Tamil"],
        fee: 2200,
    },
    {
        id: "sims-pramod-kumar-jaiswal",
        hospital: "sims-chennai",
        dept: "cardiology",
        name: "Dr. Pramod Kumar Jaiswal",
        title: "Senior Consultant – Cardiology (D.M. Cardiology)",
        experience: 32,
        languages: ["English", "Hindi", "Tamil"],
        fee: 2400,
    },
    {
        id: "sims-k-jayanthi",
        hospital: "sims-chennai",
        dept: "cardiology",
        name: "Dr. K Jayanthi",
        title: "Senior Consultant – Cardiology (DNB Cardiology)",
        experience: 22,
        languages: ["English", "Tamil"],
        fee: 2200,
    },
    {
        id: "sims-anne-joji-antony",
        hospital: "sims-chennai",
        dept: "cardiology",
        name: "Dr. Anne Joji Antony",
        title: "Consultant – Cardiology (DNB Cardiology, Fellowship 2D Echo)",
        experience: 14,
        languages: ["English", "Tamil"],
        fee: 2000,
    },
    {
        id: "sims-kalaivanan-kanniyan",
        hospital: "sims-chennai",
        dept: "orthopedics",
        name: "Dr. Kalaivanan Kanniyan",
        title: "Senior Consultant – Orthopedics (M.S. Ortho, FIAA Germany)",
        experience: 20,
        languages: ["English", "Tamil"],
        fee: 2200,
    },
    {
        id: "sims-p-suryanarayan",
        hospital: "sims-chennai",
        dept: "orthopedics",
        name: "Dr. P Suryanarayan",
        title: "Joint Director & Senior Consultant – Orthopedics (MS Ortho)",
        experience: 26,
        languages: ["English", "Tamil"],
        fee: 2400,
    },
    {
        id: "sims-saravanan-periasamy",
        hospital: "sims-chennai",
        dept: "oncology",
        name: "Dr. Saravanan Periasamy",
        title: "Director & Senior Consultant – Surgical Oncology (MCh)",
        experience: 22,
        languages: ["English", "Tamil"],
        fee: 2500,
    },

    /* ===== Kauvery Hospital (Chennai) ===== */
    {
        id: "kauvery-aravindan-selvaraj",
        hospital: "kauvery-chennai",
        dept: "orthopedics",
        name: "Dr. Aravindan Selvaraj",
        title: "Chief Orthopaedic Surgeon (M.S. Ortho, FRCS Ortho UK & Ireland)",
        experience: 24,
        languages: ["English", "Tamil"],
        fee: 2300,
    },
    {
        id: "kauvery-ranganathan-jothi",
        hospital: "kauvery-chennai",
        dept: "neurosciences",
        name: "Prof. Ranganathan Jothi",
        title: "Chief Brain & Spine Surgeon; Director of Neurosciences (MCh Neuro)",
        experience: 30,
        languages: ["English", "Tamil"],
        fee: 2800,
    },
    {
        id: "kauvery-suresh-kumar",
        hospital: "kauvery-chennai",
        dept: "cardiology",
        name: "Dr. K. P. Suresh Kumar",
        title: "Chief Cardiologist (D.M. Cardiology, FACC, FESC, FSCAI)",
        experience: 28,
        languages: ["English", "Tamil"],
        fee: 2500,
    },
    {
        id: "kauvery-swaminathan-sambandam",
        hospital: "kauvery-chennai",
        dept: "liver-transplant",
        name: "Dr. Swaminathan Sambandam",
        title: "Director – Liver & Multi-organ Transplant, Robotic GI HPB Surgery",
        experience: 26,
        languages: ["English", "Tamil"],
        fee: 3000,
    },
    {
        id: "kauvery-gastro-1",
        hospital: "kauvery-chennai",
        dept: "gastroenterology",
        name: "Dr. R. Ravi",
        title: "Senior Consultant – Medical Gastroenterology",
        experience: 23,
        languages: ["English", "Tamil"],
        fee: 2200,
    },

    /* ===== Aravind Eye Hospital (Madurai) ===== */
    {
        id: "aravind-eye-1",
        hospital: "aravind-madurai",
        dept: "eye-care",
        name: "Dr. R. Kim",
        title: "Chief Medical Officer – Retina & Vitreous Services",
        experience: 30,
        languages: ["English", "Tamil"],
        fee: 1500,
    },
    {
        id: "aravind-eye-2",
        hospital: "aravind-madurai",
        dept: "eye-care",
        name: "Dr. Haripriya Aravind",
        title: "Senior Consultant – Cataract & IOL Services",
        experience: 22,
        languages: ["English", "Tamil"],
        fee: 1500,
    },

    /* ===== Manipal Hospital (Bengaluru) ===== */
    {
        id: "manipal-cardio-1",
        hospital: "manipal-bangalore",
        dept: "cardiology",
        name: "Dr. Ranjan Shetty",
        title: "HOD & Consultant – Interventional Cardiology",
        experience: 26,
        languages: ["English", "Hindi", "Kannada"],
        fee: 2600,
    },
    {
        id: "manipal-ortho-1",
        hospital: "manipal-bangalore",
        dept: "orthopedics",
        name: "Dr. Sharan S. Patil",
        title: "Senior Consultant – Orthopedics & Spine Surgery",
        experience: 28,
        languages: ["English", "Hindi", "Kannada"],
        fee: 2600,
    },
    {
        id: "manipal-neph-1",
        hospital: "manipal-bangalore",
        dept: "nephrology",
        name: "Dr. Ravishankar",
        title: "Consultant – Nephrology & Kidney Transplant",
        experience: 22,
        languages: ["English", "Kannada"],
        fee: 2400,
    },
    {
        id: "manipal-fertility-1",
        hospital: "manipal-bangalore",
        dept: "fertility",
        name: "Dr. Sulochana Gunasheela",
        title: "Senior Consultant – Fertility & IVF",
        experience: 25,
        languages: ["English", "Kannada"],
        fee: 2400,
    },
    {
        id: "manipal-ent-1",
        hospital: "manipal-bangalore",
        dept: "ent",
        name: "Dr. Satish Nair",
        title: "HOD & Consultant – ENT, Head & Neck Surgery",
        experience: 24,
        languages: ["English", "Kannada"],
        fee: 2200,
    },

    /* ===== Bumrungrad (Bangkok, Thailand) ===== */
    {
        id: "bumrungrad-cardio-1",
        hospital: "bumrungrad-bangkok",
        dept: "cardiology",
        name: "Dr. Somchai (Senior Cardiologist)",
        title: "Senior Consultant – Interventional Cardiology",
        experience: 25,
        languages: ["English", "Thai"],
        fee: 4500,
    },
    {
        id: "bumrungrad-onco-1",
        hospital: "bumrungrad-bangkok",
        dept: "oncology",
        name: "Dr. Pichai (Senior Oncologist)",
        title: "Senior Consultant – Medical Oncology",
        experience: 23,
        languages: ["English", "Thai"],
        fee: 4500,
    },
    {
        id: "bumrungrad-ortho-1",
        hospital: "bumrungrad-bangkok",
        dept: "orthopedics",
        name: "Dr. Anan (Senior Orthopedic Surgeon)",
        title: "Senior Consultant – Joint Replacement & Sports Injury",
        experience: 22,
        languages: ["English", "Thai"],
        fee: 4200,
    },
    {
        id: "bumrungrad-fertility-1",
        hospital: "bumrungrad-bangkok",
        dept: "fertility",
        name: "Dr. Nualphan (Fertility Specialist)",
        title: "Senior Consultant – Fertility & IVF",
        experience: 20,
        languages: ["English", "Thai"],
        fee: 4000,
    },

    /* ===== Bangkok Hospital (Thailand) ===== */
    {
        id: "bangkok-cardio-1",
        hospital: "bangkok-hospital",
        dept: "cardiology",
        name: "Dr. Chatree (Senior Cardiologist)",
        title: "Senior Consultant – Cardiology",
        experience: 24,
        languages: ["English", "Thai"],
        fee: 4300,
    },
    {
        id: "bangkok-neuro-1",
        hospital: "bangkok-hospital",
        dept: "neurosciences",
        name: "Dr. Kamol (Neurosurgeon)",
        title: "Senior Consultant – Neurosurgery (Brain & Spine)",
        experience: 26,
        languages: ["English", "Thai"],
        fee: 4500,
    },

    /* ===== Prince Court (Kuala Lumpur, Malaysia) ===== */
    {
        id: "prince-cardio-1",
        hospital: "prince-court-kl",
        dept: "cardiology",
        name: "Dr. Azman (Consultant Cardiologist)",
        title: "Consultant – Interventional Cardiology",
        experience: 23,
        languages: ["English", "Malay"],
        fee: 4000,
    },
    {
        id: "prince-ortho-1",
        hospital: "prince-court-kl",
        dept: "orthopedics",
        name: "Dr. Faizal (Orthopedic Surgeon)",
        title: "Consultant – Orthopedics & Joint Replacement",
        experience: 21,
        languages: ["English", "Malay"],
        fee: 3800,
    },

    /* ===== Gleneagles (Kuala Lumpur, Malaysia) ===== */
    {
        id: "gleneagles-onco-1",
        hospital: "gleneagles-kl",
        dept: "oncology",
        name: "Dr. Lim (Consultant Oncologist)",
        title: "Consultant – Clinical Oncology",
        experience: 24,
        languages: ["English", "Malay", "Mandarin"],
        fee: 4000,
    },
    {
        id: "gleneagles-neuro-1",
        hospital: "gleneagles-kl",
        dept: "neurosciences",
        name: "Dr. Tan (Neurosurgeon)",
        title: "Consultant – Neurosurgery",
        experience: 22,
        languages: ["English", "Malay", "Mandarin"],
        fee: 4200,
    },

    /* ===== Mount Elizabeth (Singapore) ===== */
    {
        id: "mtelizabeth-cardio-1",
        hospital: "mount-elizabeth-sg",
        dept: "cardiology",
        name: "Dr. Lee (Senior Cardiologist)",
        title: "Senior Consultant – Interventional Cardiology",
        experience: 28,
        languages: ["English", "Mandarin"],
        fee: 7000,
    },
    {
        id: "mtelizabeth-onco-1",
        hospital: "mount-elizabeth-sg",
        dept: "oncology",
        name: "Dr. Wong (Senior Oncologist)",
        title: "Senior Consultant – Medical Oncology",
        experience: 26,
        languages: ["English", "Mandarin"],
        fee: 7000,
    },
];

/* hospital + department onujayi doctor list */
export const getDoctors = (hospital, dept) => {
    if (!hospital || !dept) return [];
    return doctors.filter((d) => d.hospital === hospital.id && d.dept === dept.id);
};

/* ---------------------------- PACKAGES ----------------------------
   factor : treatment cost er upore — travel/stay joge dam bare
   popular: true hole "Popular" style
------------------------------------------------------------------- */
export const packages = [{
        id: "basic",
        name: "Basic",
        tag: "Treatment only",
        popular: false,
        factor: 1.0,
        items: ["Hospital treatment", "Doctor consultation", "Cost estimate & guidance"],
    },
    {
        id: "standard",
        name: "Standard",
        tag: "Most popular",
        popular: true,
        factor: 1.18,
        items: ["Everything in Basic", "Airport pickup & drop", "Hotel booking help", "Local SIM & interpreter"],
    },
    {
        id: "premium",
        name: "Premium",
        tag: "All inclusive",
        popular: false,
        factor: 1.35,
        items: ["Everything in Standard", "Private attendant", "Hotel stay arranged", "Follow-up after return"],
    },
];

/* ---------------------------- ESTIMATE ----------------------------
   { dept, country, hospital, pkg } theke [min, max] BDT ber kore.
   Kono dept na thakle null.
------------------------------------------------------------------- */
export const estimate = ({ dept, country, hospital, pkg }) => {
    if (!dept || !Array.isArray(dept.cost)) return null;
    let min = dept.cost[0];
    let max = dept.cost[1];
    if (!min && !max) return null;

    if (country && country.factor) {
        min *= country.factor;
        max *= country.factor;
    }
    if (hospital && hospital.factor) {
        min *= hospital.factor;
        max *= hospital.factor;
    }
    if (pkg && pkg.factor) {
        min *= pkg.factor;
        max *= pkg.factor;
    }

    // 1000 er ghore round
    return [Math.round(min / 1000) * 1000, Math.round(max / 1000) * 1000];
};

/* ---------------------------- MONEY ----------------------------
   Number -> BDT text, jemon: ৳4,00,000
------------------------------------------------------------------- */
export const money = (n) => {
    if (n == null || isNaN(n)) return "";
    return "৳" + Math.round(n).toLocaleString("en-IN");
};