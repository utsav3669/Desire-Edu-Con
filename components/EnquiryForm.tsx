"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { countries, site } from "@/lib/content";

export default function EnquiryForm({ destination = "" }: { destination?: string }) {
  const [notice, setNotice] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("company_website") || "").trim()) return;
    const fields = ["Full name", "Mobile number", "Email address", "Preferred destination", "Study level", "Intended intake"];
    const body = fields.map((label) => `${label}: ${String(data.get(label) || "—")}`).join("\n");
    const subject = encodeURIComponent(`Study enquiry — ${String(data.get("Full name") || "New student")}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${encodeURIComponent(body)}`;
    setNotice(`Your email app should open a draft addressed to ${site.email}. Review it and send it to complete your enquiry. This website does not store or submit your details.`);
  }
  return <form className="enquiry-form" onSubmit={submit}>
    <div className="form-row">
      <label>Full name<input name="Full name" autoComplete="name" required placeholder="Your full name" /></label>
      <label>Mobile number<input name="Mobile number" type="tel" autoComplete="tel" required placeholder="+977" /></label>
    </div>
    <div className="form-row">
      <label>Email address<input name="Email address" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
      <label>Preferred destination<select name="Preferred destination" defaultValue={destination} required><option value="" disabled>Select a destination</option>{countries.map((country) => <option key={country.slug} value={country.name}>{country.name}</option>)}</select></label>
    </div>
    <div className="form-row">
      <label>Study level<select name="Study level" defaultValue="" required><option value="" disabled>Select a study level</option><option>Bachelor’s</option><option>Master’s</option><option>Doctoral</option><option>Other</option><option>Still deciding</option></select></label>
      <label>Intended intake<input name="Intended intake" required placeholder="e.g. Month and year" /></label>
    </div>
    <label className="honeypot" aria-hidden="true">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
    <label className="consent-check"><input name="consent" type="checkbox" required /> I agree that Desire may use these details to respond to my enquiry. I have read the <a href="/privacy-policy">privacy policy</a>.</label>
    <div className="form-submit-row"><button className="button button-primary" type="submit">Prepare enquiry email <ArrowUpRight size={17} /></button><span>Your email app opens a draft. You choose whether to send it.</span></div>
    {notice && <p className="form-notice" role="status"><CheckCircle2 size={16} />{notice}</p>}
  </form>;
}
