"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { countries, site } from "@/lib/content";

export default function EnquiryForm({ destination = "" }: { destination?: string }) {
  const [state, setState] = useState<"idle" | "opening">("idle");
  const [notice, setNotice] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("company_website") || "").trim()) return;
    setState("opening");
    const fields = ["Full name", "Email", "Phone number", "Preferred destination", "Interested course", "Preferred university", "Highest academic qualification", "Percentage / GPA", "English test type", "English test score", "Admissions test", "Admissions test score", "Message"];
    const body = fields.map((label) => `${label}: ${String(data.get(label) || "—")}`).join("\n");
    const subject = encodeURIComponent(`Study enquiry — ${String(data.get("Full name") || "New student")}`);
    const mailBody = encodeURIComponent(body);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${mailBody}`;
    setNotice(`Your email app is opening with your enquiry. If it does not open, contact ${site.email} directly.`);
    setState("idle");
    form.reset();
  }
  return <form className="enquiry-form" onSubmit={submit}>
    <div className="form-row">
      <label>Full name<input name="Full name" autoComplete="name" required placeholder="Your full name" /></label>
      <label>Email<input name="Email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
    </div>
    <div className="form-row">
      <label>Phone number<input name="Phone number" type="tel" autoComplete="tel" required placeholder="+977" /></label>
      <label>Preferred destination<select name="Preferred destination" defaultValue={destination} required><option value="" disabled>Select a destination</option>{countries.map((country) => <option key={country.slug} value={country.name}>{country.name}</option>)}</select></label>
    </div>
    <div className="form-row">
      <label>Interested course<input name="Interested course" required placeholder="Course or subject" /></label>
      <label>Highest academic qualification<input name="Highest academic qualification" required placeholder="e.g. Grade 12, Bachelor’s" /></label>
    </div>
    <label>Preferred university or college<input name="Preferred university" placeholder="If you have one in mind" /></label>
    <div className="form-row">
      <label>Percentage / GPA<input name="Percentage / GPA" required placeholder="Your latest result" /></label>
      <label>English test type<select name="English test type" defaultValue=""><option value="" disabled>Select if taken</option><option>IELTS</option><option>PTE</option><option>TOEFL</option><option>Other</option><option>Not taken yet</option></select></label>
    </div>
    <label>English test score<input name="English test score" placeholder="If available" /></label>
    <div className="form-row">
      <label>Admissions test<select name="Admissions test" defaultValue=""><option value="">Select if taken</option><option>SAT</option><option>GMAT</option><option>GRE</option><option>Other</option><option>Not taken yet</option></select></label>
      <label>Admissions test score<input name="Admissions test score" placeholder="If available" /></label>
    </div>
    <label>Message<textarea name="Message" rows={4} placeholder="What would you like to explore?" /></label>
    <label className="honeypot" aria-hidden="true">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
    <div className="form-submit-row"><button className="button button-primary" type="submit" disabled={state === "opening"}>{state === "opening" ? <LoaderCircle className="spin" size={17} /> : <>Send your enquiry <ArrowUpRight size={17} /></>}</button><span>Your details open in your email app. Nothing is stored on this website.</span></div>
    {notice && <p className="form-notice" role="status"><CheckCircle2 size={16} />{notice}</p>}
  </form>;
}
