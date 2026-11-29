"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { contactSubjects, validateContact, type ContactMessage } from "@/lib/contact";
import Link from "next/link";
import { hotelContact } from "@/data/contact";
import { Button } from "./ui";
import { PreviewForm } from "./preview-form";
const empty: ContactMessage = { name: "", email: "", phone: "", subject: "", message: "", checkIn: "", checkOut: "", privacyConsent: false };
export function ContactForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactMessage, string>>>({});
  const [status, setStatus] = useState<"idle" | "drafted">("idle");
  const [draftHref, setDraftHref] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  useEffect(() => { if (status === "drafted") successRef.current?.focus(); }, [status]);
  function change(field: keyof ContactMessage, value: string | boolean) {
    setValues(current => ({ ...current, [field]: value })); setErrors(current => ({ ...current, [field]: undefined }));
    setStatus("idle"); setDraftHref("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const nextErrors = validateContact(values); setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setStatus("idle"); requestAnimationFrame(() => errorSummary.current?.focus()); return; }
    const lines = [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Phone: ${values.phone.trim() || "Not provided"}`,
      `Preferred check-in: ${values.checkIn || "Not specified"}`,
      `Preferred check-out: ${values.checkOut || "Not specified"}`,
      `Privacy policy agreed: ${values.privacyConsent ? "Yes" : "No"}`,
      "",
      values.message.trim(),
    ];
    const subject = `Hotel website enquiry: ${values.subject}`;
    setDraftHref(`mailto:${hotelContact.emails[0]}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`);
    setStatus("drafted");
  }
  const hasErrors = Object.values(errors).some(Boolean);
  return <PreviewForm className="contact-form inquiry-form" noValidate onSubmit={submit} noScriptMessage="Enable JavaScript to prepare your email, or use the hotel email links on this page." aria-describedby="contact-form-note"><p className="inquiry-eyebrow">Make room for something memorable</p><h2>Send Us a Message</h2><p id="contact-form-note" className="form-description">We would love to hear from you. Complete the form and your email app will open with a prepared message for the hotel. You will need to send it from your email app.</p>
    {hasErrors && <div className="form-error" role="alert" tabIndex={-1} ref={errorSummary}><strong>Please check the highlighted fields.</strong><ul>{Object.entries(errors).filter(([, error]) => error).map(([field, error]) => <li key={field}><a href={`#contact-${field}`}>{error}</a></li>)}</ul></div>}
    <div className="form-grid"><label htmlFor="contact-name">Full Name <span aria-hidden="true">*</span><input id="contact-name" name="name" autoComplete="name" required maxLength={100} value={values.name} onChange={e => change("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />{errors.name && <span className="field-error" id="name-error">{errors.name}</span>}</label><label htmlFor="contact-email">Email Address <span aria-hidden="true">*</span><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={values.email} onChange={e => change("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />{errors.email && <span className="field-error" id="email-error">{errors.email}</span>}</label><label htmlFor="contact-phone">Phone Number <span className="optional">(optional)</span><input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} value={values.phone} onChange={e => change("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />{errors.phone && <span className="field-error" id="phone-error">{errors.phone}</span>}</label><label htmlFor="contact-subject">Subject <span aria-hidden="true">*</span><select id="contact-subject" name="subject" required value={values.subject} onChange={e => change("subject", e.target.value)} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "subject-error" : undefined}><option value="">Select a subject</option>{contactSubjects.map(subject => <option key={subject}>{subject}</option>)}</select>{errors.subject && <span className="field-error" id="subject-error">{errors.subject}</span>}</label>
      <label htmlFor="contact-checkIn">Preferred Check-in Date <span className="optional">(optional)</span><input id="contact-checkIn" name="checkIn" type="date" min={new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Accra" })} value={values.checkIn || ""} onChange={e => change("checkIn", e.target.value)} aria-invalid={!!errors.checkIn} aria-describedby={errors.checkIn ? "checkIn-error" : undefined} />{errors.checkIn && <span className="field-error" id="checkIn-error">{errors.checkIn}</span>}</label>
      <label htmlFor="contact-checkOut">Preferred Check-out Date <span className="optional">(optional)</span><input id="contact-checkOut" name="checkOut" type="date" min={values.checkIn || new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Accra" })} value={values.checkOut || ""} onChange={e => change("checkOut", e.target.value)} aria-invalid={!!errors.checkOut} aria-describedby={errors.checkOut ? "checkOut-error" : undefined} />{errors.checkOut && <span className="field-error" id="checkOut-error">{errors.checkOut}</span>}</label>
    </div>
    <label className="message-label" htmlFor="contact-message">Your message <span aria-hidden="true">*</span><textarea id="contact-message" name="message" placeholder="Tell us how we can help..." rows={5} required minLength={10} maxLength={3000} value={values.message} onChange={e => change("message", e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : "message-help"} />{errors.message ? <span className="field-error" id="message-error">{errors.message}</span> : <span id="message-help" className="field-hint">10–3,000 characters. Please leave out sensitive personal information.</span>}</label>
    <div className="inquiry-consent"><div><input id="contact-privacyConsent" type="checkbox" name="privacyConsent" required checked={values.privacyConsent === true} onChange={e => change("privacyConsent", e.target.checked)} aria-invalid={!!errors.privacyConsent} aria-describedby={errors.privacyConsent ? "privacyConsent-error" : undefined} /><label htmlFor="contact-privacyConsent">I agree to the <Link href="/policies/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy<span className="sr-only"> (opens in a new tab)</span></Link> <span aria-hidden="true">*</span></label></div>{errors.privacyConsent && <span className="field-error" id="privacyConsent-error">{errors.privacyConsent}</span>}</div>
    <div className="contact-form-bottom"><p className="fine-print">* Required fields</p><Button type="submit">Prepare Email<ArrowRight size={17} aria-hidden="true" /></Button></div>
    <div role="status" aria-live="polite" className="contact-status" tabIndex={-1} ref={successRef}>{status === "drafted" && <p><Check size={18} aria-hidden="true" />Your email draft is ready. <a href={draftHref}>Open the draft</a>, review it, and press Send in your email app. If the draft does not open, email <a href={`mailto:${hotelContact.emails[0]}`}>{hotelContact.emails[0]}</a>.</p>}</div>
  </PreviewForm>;
}

