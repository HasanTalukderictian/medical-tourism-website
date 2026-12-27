import { useState } from "react";
import "../../Css/PackageQuery.css";
import { API_URL } from "../../components/api";

import { packages } from "./packageData";
import { Icon } from "./HospitalUi";

/* Package Query (Enquiry) Form — POST /api/package-queries */

const budgetOptions = [
  "Under ৳5 Lakh",
  "৳5 – ৳15 Lakh",
  "Above ৳15 Lakh",
];

const initial = { name: "", phone: "", package: "", budget: "", message: "", pd_trap: "" };

const PackageQuery = () => {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [refCode, setRefCode] = useState("");

  const handleInput = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = "Please enter patient name";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number";
    setErrors(er);
    if (Object.keys(er).length) return;

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/package-queries`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 422 && data && data.errors) {
        const be = {};
        Object.keys(data.errors).forEach((k) => { be[k] = data.errors[k][0]; });
        setErrors(be);
        setStatus("idle");
        return;
      }
      if (!res.ok) {
        setStatus("idle");
        setErrors({ form: (data && data.message) || "Kichu ekta vul holo, abar try koro." });
        return;
      }
      setRefCode(data && data.data ? data.data.ref_code : "");
      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setErrors({ form: "Server e connect kora gelo na. Pore try koro." });
    }
  };

  const err = (n) => errors[n] && <span className="pq-error">{errors[n]}</span>;

  if (status === "success") {
    return (
      <div className="pq-card pq-success" role="status">
        <span className="pq-success-icon"><Icon name="check" size={30} /></span>
        <h3>Query sent successfully!</h3>
        <p>
          Thank you{form.name.trim() ? `, ${form.name.trim().split(" ")[0]}` : ""}. Our coordinator will contact you
          shortly{refCode ? ` (Ref: ${refCode})` : ""}.
        </p>
        <button
          type="button"
          className="pq-btn"
          onClick={() => { setForm(initial); setStatus("idle"); setRefCode(""); }}
        >
          Send another query <Icon name="arrow" size={16} />
        </button>
      </div>
    );
  }

  return (
    <form className="pq-card" onSubmit={handleSubmit} noValidate>
      <div className="pq-head">
        <span className="pq-head-icon"><Icon name="stetho" size={22} /></span>
        <div>
          <h3>Send your query</h3>
          <p>Fill in the form, our team will get back to you within 24 hours.</p>
        </div>
      </div>

      {/* honeypot — manush dekhbe na, bot bhorbe */}
      <input
        type="text"
        name="pd_trap"
        value={form.pd_trap}
        onChange={handleInput}
        tabIndex={-1}
        autoComplete="off"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
        aria-hidden="true"
      />

      {errors.form && <div className="pq-formerror">{errors.form}</div>}

      <div className="pq-row">
        <div className={`pq-field ${errors.name ? "has-error" : ""}`}>
          <label htmlFor="pq-name">Patient name *</label>
          <input id="pq-name" name="name" placeholder="Full name" value={form.name} onChange={handleInput} />
          {err("name")}
        </div>
        <div className={`pq-field ${errors.phone ? "has-error" : ""}`}>
          <label htmlFor="pq-phone">Phone / WhatsApp *</label>
          <input id="pq-phone" name="phone" type="tel" placeholder="+880 1XXX-XXXXXX" value={form.phone} onChange={handleInput} />
          {err("phone")}
        </div>
      </div>

      <div className="pq-row">
        <div className="pq-field">
          <label htmlFor="pq-package">Treatment package</label>
          <select id="pq-package" name="package" value={form.package} onChange={handleInput}>
            <option value="">Any / advise me</option>
            {packages.map((p) => (
              <option key={p.id || p.slug} value={p.title}>{p.title}</option>
            ))}
          </select>
        </div>
        <div className="pq-field">
          <label htmlFor="pq-budget">Budget (optional)</label>
          <select id="pq-budget" name="budget" value={form.budget} onChange={handleInput}>
            <option value="">Not sure</option>
            {budgetOptions.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="pq-field">
        <label htmlFor="pq-message">Message (optional)</label>
        <textarea id="pq-message" name="message" rows="3" placeholder="Diagnosis, age, current reports or any question" value={form.message} onChange={handleInput} />
      </div>

      <button type="submit" className="pq-btn pq-btn--block" disabled={status === "sending"}>
        {status === "sending" ? (
          <>
            <span className="pq-spinner" aria-hidden="true" /> Sending...
          </>
        ) : (
          <>
            Submit Query <Icon name="arrow" size={16} />
          </>
        )}
      </button>

      <p className="pq-note">No payment now. We confirm the final price first.</p>
    </form>
  );
};

export default PackageQuery;