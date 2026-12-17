"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetch-with-timeout";

export default function StoredAppointmentPlanner() {
  const [kind, setKind] = useState("Student counselling");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{ date: string; time: string; reference: string } | null>(null);
  const localToday = new Date();
  const today = new Date(localToday.getTime() - localToday.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSending(true);
    setError("");
    try {
      const response = await fetchWithTimeout("/api/public-submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "appointment",
          appointmentType: kind,
          preferredDate: fields.get("date"),
          preferredTime: fields.get("time"),
          name: fields.get("name"),
          mobile: fields.get("mobile"),
          email: fields.get("email"),
          consent: fields.get("consent") === "on",
          website: fields.get("company_website"),
          sourcePath: window.location.pathname,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) { setError(result.error || "Your request could not be sent. Please call Desire directly."); return; }
      setConfirmation({ date: String(fields.get("date")), time: String(fields.get("time")), reference: String(result.reference ?? "received") });
      form.reset();
      setKind("Student counselling");
    } catch {
      setError("We could not connect to the secure submission service. Please call or message Desire directly.");
    } finally {
      setSending(false);
    }
  }

  return <div className="tool-panel appointment-panel">
    <div className="tool-panel-heading"><div><span className="eyebrow"><i />Counselling request</span><h2>Choose a preferred time.</h2><p>Your request is sent to Desire for confirmation. A preferred time is not a confirmed booking.</p></div></div>
    {!confirmation ? <form className="appointment-form" onSubmit={submit}>
      <label>Appointment type<select value={kind} onChange={(event) => setKind(event.target.value)}><option>Student counselling</option><option>Family counselling</option></select></label>
      <label>Preferred date<input name="date" required type="date" min={today} /></label>
      <fieldset><legend>Preferred time window</legend>
        <label><input type="radio" name="time" value="10:00 AM–12:00 PM" required /> 10:00 AM–12:00 PM</label>
        <label><input type="radio" name="time" value="1:00 PM–3:00 PM" /> 1:00 PM–3:00 PM</label>
        <label><input type="radio" name="time" value="3:00 PM–5:00 PM" /> 3:00 PM–5:00 PM</label>
      </fieldset>
      <label>Full name<input name="name" required autoComplete="name" /></label>
      <label>Mobile number<input name="mobile" required type="tel" autoComplete="tel" /></label>
      <label>Email address<input name="email" required type="email" autoComplete="email" /></label>
      <label className="honeypot" aria-hidden="true">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      <label className="consent-check"><input name="consent" type="checkbox" required /> I agree that Desire may use these details to respond to this request. See the <Link href="/privacy-policy">privacy policy</Link>.</label>
      {error && <p className="form-notice" role="alert">{error}</p>}
      <button className="button button-primary" type="submit" disabled={sending}>{sending ? "Sending securely..." : "Send appointment request"} <ArrowRight size={16} /></button>
      <p className="integration-note">The Desire team will contact you to confirm availability. No slot is reserved until they confirm it.</p>
    </form> : <div className="appointment-confirmation" role="status"><span className="eyebrow"><i />Request received</span><h3>{kind} · {confirmation.date}</h3><p>Preferred time: {confirmation.time}. Reference: {confirmation.reference}. This is a request, not a confirmed booking.</p><div className="calculator-links"><a href="https://wa.me/9779802356119" target="_blank" rel="noreferrer">Continue on WhatsApp</a><a href="tel:+97714528538">Call 01-4528538</a></div><button className="text-button" type="button" onClick={() => setConfirmation(null)}>Send another request</button></div>}
  </div>;
}
