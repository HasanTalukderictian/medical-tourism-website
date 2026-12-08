import { useEffect, useRef, useState } from 'react';
import '../../Css/Achievements.css';
import { API_URL } from '../../components/api';

/* =====================================================
   WEBSITE > HOME > OUR ACHIEVEMENTS
   Shob data ashe: GET /api/achievements  (Admin > Home Page > Achievements theke)
   Server na pele nicher FALLBACK dekhay, tai section kokhono faka thake na.
   ===================================================== */

/* ---------- Icons (red line icons) ---------- */
const iconProps = {
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
};

/* Admin e je icon gula bachai kora jay (Laravel Achievement::ICONS er sathe eki) */
const ICONS = {
    globe: (
        <>
            <circle cx="24" cy="24" r="20" />
            <ellipse cx="24" cy="24" rx="9" ry="20" />
            <path d="M4 24h40M7 14h34M7 34h34" />
        </>
    ),
    caduceus: (
        <>
            <path d="M24 9v35" />
            <circle cx="24" cy="6" r="3" />
            <path d="M21 14C16 10 10 11 3 14c4 1 6 3 7 5-3 0-5 1-6 3 4 0 8 1 11 3" />
            <path d="M27 14c5-4 11-3 18 0-4 1-6 3-7 5 3 0 5 1 6 3-4 0-8 1-11 3" />
            <path d="M24 22c-7 2-7 7 0 9s7 7 0 9" />
            <path d="M24 22c7 2 7 7 0 9" />
        </>
    ),
    hospital: (
        <>
            <path d="M10 44V10h28v34M4 44h40" />
            <path d="M24 13v8M20 17h8" />
            <path d="M20 44V35h8v9" />
            <rect x="14" y="25" width="3" height="3" />
            <rect x="31" y="25" width="3" height="3" />
            <rect x="14" y="31" width="3" height="3" />
            <rect x="31" y="31" width="3" height="3" />
        </>
    ),
    doctor: (
        <>
            <circle cx="24" cy="12" r="7" />
            <path d="M6 44v-8c0-5 4-9 9-10l9 9 9-9c5 1 9 5 9 10v8" />
            <path d="M17 30v5a4 4 0 0 0 8 0" />
        </>
    ),
    people: (
        <>
            <circle cx="18" cy="14" r="7" />
            <path d="M4 44c0-9 6-15 14-15s14 6 14 15" />
            <circle cx="34" cy="16" r="6" />
            <path d="M34 28c7 0 12 6 12 14" />
        </>
    ),
    award: (
        <>
            <circle cx="24" cy="18" r="13" />
            <circle cx="24" cy="18" r="7" />
            <path d="M15 28l-5 16 8-4 4 7 4-12M33 28l5 16-8-4-4 7" />
        </>
    ),
    heart: (
        <>
            <path d="M24 42S5 31 5 17A10 10 0 0 1 24 12a10 10 0 0 1 19 5c0 14-19 25-19 25z" />
            <path d="M9 24h9l3-6 5 12 3-6h10" />
        </>
    ),
    plane: (
        <>
            <path d="M44 6L4 22l14 5 5 15 7-10 10 6z" />
            <path d="M18 27L44 6 23 42" />
        </>
    ),
    calendar: (
        <>
            <rect x="5" y="9" width="38" height="34" rx="3" />
            <path d="M5 19h38M15 4v10M33 4v10" />
            <path d="M17 31l5 5 9-10" />
        </>
    ),
    star: <path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" />,
};

const StatIcon = ({ name }) => <svg {...iconProps}>{ICONS[name] || ICONS.globe}</svg>;

/* ---------- Server na pele ei data ---------- */
const FALLBACK_SETTINGS = { eyebrow: 'Our', heading: 'Achievements' };

const FALLBACK_STATS = [
    { id: 'countries', icon: 'globe', value: 10, suffix: '+', label: 'Countries' },
    { id: 'cities', icon: 'caduceus', value: 20, suffix: '+', label: 'Cities' },
    { id: 'hospitals', icon: 'hospital', value: 75, suffix: '+', label: 'Hospitals' },
    { id: 'doctors', icon: 'doctor', value: 1000, suffix: '+', label: 'Specialist Doctor' },
    { id: 'stories', icon: 'people', value: 500, suffix: '+', label: 'Success Stories' },
];

/* Server er card ke website er card banay */
const toStat = (a) => ({
    id: a.slug || String(a.id),
    icon: a.icon || 'globe',
    value: Number(a.value) || 0,
    suffix: a.suffix || '',
    label: a.label || '',
});

/* ---------- Count up ---------- */
function useCountUp(end, active, duration = 2000) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!active) return;

        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) {
            setCount(end);
            return;
        }

        let raf;
        let startTime;
        const tick = (now) => {
            if (!startTime) startTime = now;
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            setCount(Math.round(eased * end));
            if (progress < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(raf);
    }, [end, active, duration]);

    return count;
}

function StatCard({ icon, value, suffix, label, active }) {
    const count = useCountUp(value, active);

    return (
        <div className="ach-card">
            <div className="ach-card__icon">
                <StatIcon name={icon} />
            </div>
            <div className="ach-card__info">
                <div className="ach-card__num" aria-label={`${value.toLocaleString('en-US')}${suffix} ${label}`}>
                    <span aria-hidden="true">{count.toLocaleString('en-US')}</span>
                    {suffix && <sup aria-hidden="true">{suffix}</sup>}
                </div>
                <div className="ach-card__label">{label}</div>
            </div>
        </div>
    );
}

/* ---------- Section ---------- */
const Achievements = () => {
    const sectionRef = useRef(null);
    const [visible, setVisible] = useState(false);
    const [settings, setSettings] = useState(FALLBACK_SETTINGS);
    const [stats, setStats] = useState(FALLBACK_STATS);

    // API theke data
    useEffect(() => {
        const ctrl = new AbortController();

        fetch(`${API_URL}/achievements`, { headers: { Accept: 'application/json' }, signal: ctrl.signal })
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
            .then((json) => {
                const data = (json && json.data) || {};
                const s = data.settings || {};
                setSettings({
                    eyebrow: s.eyebrow || '',
                    heading: s.heading || FALLBACK_SETTINGS.heading,
                });
                if (Array.isArray(data.achievements)) setStats(data.achievements.map(toStat));
            })
            .catch((err) => {
                if (err.name !== 'AbortError') console.warn('Achievements API load hoy ni, default data dekhacchi:', err.message);
            });

        return () => ctrl.abort();
    }, []);

    const hasStats = stats.length > 0;

    // Section screen e ashle ekbar count shuru hobe
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [hasStats]);

    // Admin shob card off kore dile section ta lukiye jay
    if (!hasStats) return null;

    return (
        <section className="ach-section" ref={sectionRef}>
            {/* Background decoration */}
            <svg className="ach-bg ach-bg--heart" viewBox="0 0 400 360" aria-hidden="true">
                <path
                    d="M200 340C90 250 20 190 20 110 20 60 60 20 110 20c40 0 70 22 90 55 20-33 50-55 90-55 50 0 90 40 90 90 0 80-70 140-180 230z"
                    fill="#cfe3f7"
                />
                <polyline
                    points="30,200 130,200 160,100 200,300 235,170 265,200 380,200"
                    fill="none"
                    stroke="#eef5fd"
                    strokeWidth="9"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />
            </svg>
            <span className="ach-bg ach-bg--ring" aria-hidden="true"></span>

            <div className="ach-container">
                {settings.eyebrow && <p className="ach-eyebrow">{settings.eyebrow}</p>}
                <h2 className="ach-heading">{settings.heading}</h2>

                <div className="ach-grid">
                    {stats.map((s) => (
                        <StatCard key={s.id} {...s} active={visible} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Achievements;
