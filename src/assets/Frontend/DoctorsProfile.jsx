import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../Css/DoctorsProfile.css";

import { doctors, getDoctor, doctorLink, initials } from "./doctorData";
import { getHospital, hospitalLink } from "./hospitalData";
import { Icon, Star, Reveal, specialtyIcon } from "./HospitalUi";

const tabs = [
  { id: "about", label: "About" },
  { id: "experience", label: "Education & Experience" },
];

const Avatar = ({ d, className = "" }) => {
  const [failed, setFailed] = useState(!d.photo);
  useEffect(() => setFailed(!d.photo), [d.photo]);
  return (
    <span className={`dp-avatar ${className}`}>
      {failed ? <b>{initials(d.name)}</b> : <img src={d.photo} alt={d.name} onError={() => setFailed(true)} />}
    </span>
  );
};

const DoctorsProfile = () => {
  const { slug } = useParams();
  const d = getDoctor(slug);
  const h = d ? getHospital(d.hospital.country, d.hospital.slug) : null;

  const [tab, setTab] = useState("about");
  const tabRefs = useRef({});

  // Doctor bodlale reset
  useEffect(() => {
    setTab("about");
    window.scrollTo(0, 0);
  }, [slug]);

  if (!d) {
    return (
      <main className="dp-page">
        <div className="dp-container dp-notfound">
          <span><Icon name="stetho" size={38} /></span>
          <h1>Doctor not found</h1>
          <p>This profile may have moved. Please search our list of specialists.</p>
          <Link to="/doctors" className="dp-btn">
            View all doctors <Icon name="arrow" size={16} />
          </Link>
        </div>
      </main>
    );
  }

  const similar = doctors.filter((x) => x.slug !== d.slug && (x.specialty === d.specialty || x.hospital.country === d.hospital.country)).slice(0, 3);

  // Tab keyboard navigation (left/right arrow)
  const onTabKey = (e, i) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length].id;
    setTab(next);
    if (tabRefs.current[next]) tabRefs.current[next].focus();
  };

  return (
    <main className="dp-page">
      {/* ================= HEADER ================= */}
      <section className="dp-top">
        <div className="dp-container">
          <div className="dp-head hx-in">
            <div className="dp-photo-wrap">
              <Avatar d={d} className="dp-photo" />
              <span className="dp-verified"><Icon name="shield" size={14} /> Verified</span>
            </div>

            <div className="dp-head-info">
              <span className="dp-spec"><Icon name={specialtyIcon(d.specialty)} size={15} /> {d.specialty}</span>
              <h1>{d.name}</h1>
              <p className="dp-deg">{d.degrees}</p>
              <p className="dp-desig">{d.designation}</p>

              {h && (
                <Link to={hospitalLink(h)} className="dp-hosp">
                  <span><Icon name="hospital" size={18} /></span>
                  <span>
                    <strong>{h.name}</strong>
                    <small>{h.city}, {h.country} · {h.accreditations.join(", ")}</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </Link>
              )}

              <ul className="dp-langs" aria-label="Languages">
                <li><Icon name="language" size={15} /></li>
                {d.languages.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>

            <ul className="dp-stats">
              <li>
                <strong>{d.experience}+</strong>
                <span>Years exp.</span>
              </li>
              <li>
                <strong>{(d.patients / 1000).toFixed(d.patients % 1000 ? 1 : 0)}K+</strong>
                <span>Patients</span>
              </li>
              <li>
                <strong>{d.languages.length}</strong>
                <span>Languages</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================= BODY ================= */}
      <div className="dp-container">
        <div className="dp-main dp-main--full">
          {/* Tabs */}
          <div className="dp-tabs" role="tablist" aria-label="Doctor details">
            {tabs.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => (tabRefs.current[t.id] = el)}
                type="button"
                role="tab"
                id={`dp-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`dp-panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                className={tab === t.id ? "is-on" : ""}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* About */}
          {tab === "about" && (
            <div className="dp-panel" role="tabpanel" id="dp-panel-about" aria-labelledby="dp-tab-about">
              <h2 className="dp-title">About {d.name.split(" ").slice(0, 2).join(" ")}</h2>
              <p className="dp-para">{d.about}</p>

              <div className="dp-highlight">
                <span><Icon name="award" size={22} /></span>
                <div>
                  <small>Experience highlight</small>
                  <strong>{d.procedures}</strong>
                </div>
              </div>

              <h3 className="dp-sub">Areas of expertise</h3>
              <ul className="dp-expertise">
                {d.expertise.map((x) => (
                  <li key={x}><Icon name="check" size={14} /> {x}</li>
                ))}
              </ul>

              <h3 className="dp-sub">Consultation options</h3>
              <div className="dp-options">
                <div className="dp-option">
                  <span><Icon name="hospital" size={22} /></span>
                  <div>
                    <strong>In-person visit</strong>
                    <small>At {h ? h.name : ""}</small>
                  </div>
                </div>
                <div className={`dp-option ${d.video ? "" : "is-off"}`}>
                  <span><Icon name="video" size={22} /></span>
                  <div>
                    <strong>Video consultation</strong>
                    <small>{d.video ? "From home, before you travel" : "Not available"}</small>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Experience */}
          {tab === "experience" && (
            <div className="dp-panel" role="tabpanel" id="dp-panel-experience" aria-labelledby="dp-tab-experience">
              <div className="dp-two">
                <div>
                  <h2 className="dp-title dp-title--icon"><Icon name="cap" size={22} /> Education</h2>
                  <ol className="dp-tl">
                    {d.education.map((e) => (
                      <li key={e.title}>
                        <span className="dp-tl-year">{e.year}</span>
                        <strong>{e.title}</strong>
                        <small>{e.place}</small>
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h2 className="dp-title dp-title--icon"><Icon name="briefcase" size={22} /> Work experience</h2>
                  <ol className="dp-tl dp-tl--alt">
                    {d.career.map((e) => (
                      <li key={e.title}>
                        <span className="dp-tl-year">{e.year}</span>
                        <strong>{e.title}</strong>
                        <small>{e.place}</small>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {d.awards.length > 0 && (
                <>
                  <h3 className="dp-sub">Awards & memberships</h3>
                  <ul className="dp-awards">
                    {d.awards.map((a) => (
                      <li key={a}><Icon name="award" size={18} /> {a}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= SIMILAR ================= */}
      {similar.length > 0 && (
        <section className="dp-similar">
          <div className="dp-container">
            <div className="dp-similar-head">
              <h2 className="dp-title">Similar doctors</h2>
              <Link to="/doctors" className="dp-link">
                All doctors <Icon name="arrow" size={16} />
              </Link>
            </div>
            <div className="dp-similar-grid">
              {similar.map((s, i) => {
                const sh = getHospital(s.hospital.country, s.hospital.slug);
                return (
                  <Reveal key={s.slug} delay={i * 0.08}>
                    <Link to={doctorLink(s)} className="dp-sim">
                      <Avatar d={s} className="dp-sim-photo" />
                      <div>
                        <span className="dp-sim-spec">{s.specialty}</span>
                        <h3>{s.name}</h3>
                        <p>{sh ? sh.name : ""}, {sh ? sh.country : ""}</p>
                        <span className="dp-sim-meta">
                          <span><Star size={12} /> {s.rating}</span>
                          <span>{s.experience} yrs</span>
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

export default DoctorsProfile;
