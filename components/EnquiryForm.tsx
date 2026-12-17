"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { countries, site } from "@/lib/content";
import { fetchWithTimeout } from "@/lib/fetch-with-timeout";

export default function EnquiryForm({ destination = "" }: { destination?: string }) {
  const [notice, setNotice] = useState<{ text: string; directEmail?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (String(fields.get("company_website") || "").trim()) return;
    const labels = ["Full name", "Mobile number", "Email address", "Preferred destination", "Study level", "Intended intake"];
    const emailBody = labels.map((label) => `${label}: ${String(fields.get(label) || "-")}`).join("\n");
    const emailSubject = encodeURIComponent(`Study enquiry - ${String(fields.get("Full name") || "New student")}`);
    const directEmail = `mailto:${site.email}?subject=${emailSubject}&body=${encodeURIComponent(emailBody)}`;
    setSubmitting(true);
    setNotice(null);
    try {
      const response = await fetchWithTimeout("/api/public-submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "enquiry",
          name: fields.get("Full name"),
          mobile: fields.get("Mobile number"),
          email: fields.get("Email address"),
          destination: fields.get("Preferred destination"),
          studyLevel: fields.get("Study level"),
          intake: fields.get("Intended intake"),
          consent: fields.get("consent") === "on",
          website: fields.get("company_website"),
          sourcePath: window.location.pathname,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice({ text: result.error || "Your enquiry could not be sent. Please contact Desire directly.", directEmail });
        return;
      }
      form.reset();
      setNotice({ text: `Your enquiry has been received. The Desire team can follow up by email or phone. Reference: ${String(result.reference ?? "received")}.` });
    } catch {
      setNotice({ text: "We could not connect to the secure submission service. You can email Desire directly instead.", directEmail });
    } finally {
      setSubmitting(false);
    }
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
      <label>Study level<select name="Study level" defaultValue="" required><option value="" disabled>Select a study level</option><option>Bachelor's</option><option>Master's</option><option>Doctoral</option><option>Other</option><option>Still deciding</option></select></label>
      <label>Intended intake<input name="Intended intake" required placeholder="e.g. Month and year" /></label>
    </div>
    <label className="honeypot" aria-hidden="true">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
    <label className="consent-check"><input name="consent" type="checkbox" required /> I agree that Desire may use these details to respond to my enquiry. I have read the <a href="/privacy-policy">privacy policy</a>.</label>
    <div className="form-submit-row"><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? "Sending securely..." : "Send study enquiry"} <ArrowUpRight size={17} /></button><span>Your details are sent securely to Desire so the team can respond. This does not submit a university application.</span></div>
    {notice && <p className="form-notice" role="status"><CheckCircle2 size={16} />{notice.text}{notice.directEmail && <> <a href={notice.directEmail}>Email Desire directly <ArrowUpRight size={12} /></a></>}</p>}
  </form>;
}
