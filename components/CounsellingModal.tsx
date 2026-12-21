"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Compass, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { countries, site } from "@/lib/content";
import { fetchWithTimeout } from "@/lib/fetch-with-timeout";

type FormNotice = { kind: "success" | "error"; text: string; emailHref?: string };

export default function CounsellingModal() {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<FormNotice | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => nameRef.current?.focus());

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      )).filter((element) => element.getAttribute("tabindex") !== "-1");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (String(fields.get("company_website") || "").trim()) return;

    const name = String(fields.get("name") || "").trim();
    const mobile = String(fields.get("mobile") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const qualification = String(fields.get("highestQualification") || "").trim();
    const gpa = String(fields.get("gpaPercentage") || "").trim();
    const destination = String(fields.get("destination") || "").trim();
    const message = String(fields.get("message") || "").trim();
    const consent = fields.get("consent") === "on";
    const emailBody = [
      `Full name: ${name}`,
      `Phone number: ${mobile}`,
      `Email: ${email}`,
      `Highest qualification: ${qualification}`,
      `GPA / percentage: ${gpa}`,
      `Interested country: ${destination || "Not selected"}`,
      `Message: ${message || "-"}`,
    ].join("\n");
    const emailHref = `mailto:${site.email}?subject=${encodeURIComponent("Free counselling enquiry")}&body=${encodeURIComponent(emailBody)}`;

    setSubmitting(true);
    setNotice(null);
    try {
      const response = await fetchWithTimeout("/api/public-submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "enquiry",
          formVariant: "counselling-modal",
          name,
          mobile,
          email,
          highestQualification: qualification,
          gpaPercentage: gpa,
          destination,
          message,
          consent,
          website: fields.get("company_website"),
          sourcePath: window.location.pathname,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice({ kind: "error", text: result.error || "Your enquiry could not be sent. Please contact Desire directly.", emailHref });
        return;
      }
      form.reset();
      setNotice({ kind: "success", text: `Thank you. Your counselling request has been received. Reference: ${String(result.reference ?? "received")}.` });
    } catch {
      setNotice({ kind: "error", text: "We could not connect to the secure submission service. You can email Desire directly instead.", emailHref });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="counselling-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="counselling-dialog"
        onClick={() => { setNotice(null); setOpen(true); }}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>Free counselling</span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </button>

      {open && (
        <div className="counselling-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section
            ref={dialogRef}
            id="counselling-dialog"
            className="counselling-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="counselling-title"
            aria-describedby="counselling-description"
            tabIndex={-1}
          >
            <header className="counselling-dialog-header">
              <div className="counselling-dialog-heading">
                <span className="counselling-dialog-kicker"><Compass size={15} aria-hidden="true" /> STUDY ABROAD COUNSELLING</span>
                <h2 id="counselling-title">Plan Your Study Abroad Journey</h2>
                <p id="counselling-description">Share a few details and our team will get in touch with practical guidance for your next step.</p>
              </div>
              <button className="counselling-close" type="button" aria-label="Close counselling form" onClick={() => setOpen(false)}>
                <X size={20} aria-hidden="true" />
              </button>
            </header>

            <form className="counselling-form" onSubmit={submit}>
              <div className="counselling-field-grid">
                <label>Full name <span aria-hidden="true">*</span>
                  <input ref={nameRef} name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder="Your full name" />
                </label>
                <label>Phone number <span aria-hidden="true">*</span>
                  <input name="mobile" type="tel" autoComplete="tel" required minLength={7} maxLength={40} placeholder="+977 98XXXXXXXX" />
                </label>
                <label>Email <span aria-hidden="true">*</span>
                  <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
                </label>
                <label>Highest qualification <span aria-hidden="true">*</span>
                  <select name="highestQualification" defaultValue="" required>
                    <option value="" disabled>Select your qualification</option>
                    <option>Secondary school</option>
                    <option>Higher secondary (+2)</option>
                    <option>Diploma</option>
                    <option>Bachelor&apos;s degree</option>
                    <option>Master&apos;s degree</option>
                    <option>Other</option>
                  </select>
                </label>
                <label>GPA / percentage <span aria-hidden="true">*</span>
                  <input name="gpaPercentage" required maxLength={80} placeholder="e.g. 3.2 GPA or 72%" />
                </label>
                <label>Interested country <span className="counselling-optional">Optional</span>
                  <select name="destination" defaultValue="">
                    <option value="">Choose a destination</option>
                    {countries.map((country) => <option key={country.slug} value={country.name}>{country.name}</option>)}
                  </select>
                </label>
                <label className="counselling-message-field">Message <span className="counselling-optional">Optional</span>
                  <textarea name="message" rows={3} maxLength={2000} placeholder="What would you like guidance with?" />
                </label>
              </div>
              <label className="counselling-honeypot" aria-hidden="true">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
              <label className="counselling-consent"><input name="consent" type="checkbox" required />
                <span>I agree that Desire may use these details to respond. I have read the <Link href="/privacy-policy">privacy policy</Link>.</span>
              </label>
              <div className="counselling-submit-row">
                <button className="button button-primary counselling-submit" type="submit" disabled={submitting}>
                  {submitting ? "Sending securely…" : "Submit enquiry"}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
                <p>Your details are used to help the Desire team respond to your enquiry.</p>
              </div>
              {notice && <p className={`counselling-notice is-${notice.kind}`} role="status"><CheckCircle2 size={17} aria-hidden="true" /><span>{notice.text}{notice.emailHref && <> <a href={notice.emailHref}>Email Desire directly <ArrowUpRight size={13} aria-hidden="true" /></a></>}</span></p>}
            </form>
          </section>
        </div>
      )}
    </>
  );
}
