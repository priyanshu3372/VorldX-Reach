import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Breadcrumbs, Card, Container, SectionHeading } from "@/components/ui";
import { trackEvent } from "@/lib/analytics";
import { useSeo } from "@/lib/seo";

const API_BASE = import.meta.env.VITE_API_URL || "";
const categories = ["SaaS & Software", "Hardware & IoT", "EdTech", "FinTech", "HealthTech", "B2B & B2C Solutions", "Other"];
const steps = ["Personal Information", "Professional Details", "Interest & Skills", "Review & Submit"];
const stepDescriptions = ["Share your contact details and where you are based.", "Tell us about your current role, education, and sales experience.", "Choose the products and work arrangement that suit you.", "Review your information and confirm the required consent."];
const inputClass = "w-full rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-paper)] px-3.5 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-[var(--color-gold)]";

type Registration = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  currentOccupation: string;
  experienceType: string;
  totalSalesExperience: string;
  currentCompany: string;
  highestEducation: string;
  previousExperience: string;
  preferredWorkType: string;
  productCategories: string[];
  salesSkills: string;
  communicationSkills: string;
  linkedinUrl: string;
  portfolioUrl: string;
  additionalInformation: string;
  termsAccepted: boolean;
  privacyConsent: boolean;
  website: string;
};

const emptyForm: Registration = {
  fullName: "", email: "", phone: "", city: "", state: "", currentOccupation: "", experienceType: "",
  totalSalesExperience: "", currentCompany: "", highestEducation: "", previousExperience: "", preferredWorkType: "",
  productCategories: [], salesSkills: "", communicationSkills: "", linkedinUrl: "", portfolioUrl: "",
  additionalInformation: "", termsAccepted: false, privacyConsent: false, website: "",
};

function Field({ label, value, onChange, error, required = false, type = "text", placeholder, autoComplete }: {
  label: string; value: string; onChange: (value: string) => void; error?: string; required?: boolean;
  type?: string; placeholder?: string; autoComplete?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return <label htmlFor={id} className="grid min-w-0 gap-1.5 text-sm font-medium text-ink">
    <span>{label}{required ? <span className="ml-1 text-[var(--color-gold)]" aria-hidden="true">*</span> : null}</span>
    <input id={id} className={`${inputClass} ${error ? "border-red-400 focus:border-red-400" : ""}`} type={type}
      value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} autoComplete={autoComplete}
      required={required} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
    {error ? <span id={`${id}-error`} className="text-xs text-red-400">{error}</span> : null}
  </label>;
}

function ReviewRow({ label, value }: { label: string; value: ReactNode }) {
  return <div className="min-w-0 border-b border-[var(--color-glass-line)] py-3 last:border-0">
    <dt className="text-xs font-medium text-muted">{label}</dt>
    <dd className="mt-1 break-words text-sm text-ink">{value || "—"}</dd>
  </div>;
}

export default function SalesNetworkRegistration() {
  useSeo({ title: "Apply to Join Tech Sales Network India | VorldX Reach", description: "Register to join VorldX Reach's pan-India tech sales network. Submit your profile to represent SaaS, software, and hardware products on commission.", path: "/join-us/register", robots: "noindex, nofollow" });
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Registration>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [reference, setReference] = useState("");

  const update = (key: keyof Registration, value: string | boolean | string[]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => { const next = { ...current }; delete next[key]; return next; });
  };
  const handleInput = (key: keyof Registration) => (value: string) => update(key, value);
  const toggleCategory = (value: string) => update("productCategories", form.productCategories.includes(value)
    ? form.productCategories.filter((item) => item !== value) : [...form.productCategories, value]);

  const validateStep = () => {
    const next: Record<string, string> = {};
    if (step === 0) {
      if (!form.fullName.trim()) next.fullName = "Enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = "Enter a valid email address.";
      const digits = form.phone.replace(/\D/g, "");
      if (!/^\+?[\d\s().-]+$/.test(form.phone.trim()) || digits.length < 10 || digits.length > 15) next.phone = "Enter a valid mobile number with 10–15 digits.";
      if (!form.city.trim()) next.city = "Enter your city.";
      if (!form.state.trim()) next.state = "Enter your state.";
    } else if (step === 1) {
      if (!form.currentOccupation.trim()) next.currentOccupation = "Enter your current occupation.";
      if (!form.experienceType) next.experienceType = "Choose fresher or experienced.";
      if (!form.totalSalesExperience) next.totalSalesExperience = "Select your sales experience.";
      if (!form.highestEducation.trim()) next.highestEducation = "Enter your highest education.";
    } else if (step === 2) {
      if (!form.preferredWorkType) next.preferredWorkType = "Choose your preferred work type.";
      if (!form.productCategories.length) next.productCategories = "Select at least one product category.";
      if (form.linkedinUrl && !validUrl(form.linkedinUrl)) next.linkedinUrl = "Enter a valid LinkedIn URL.";
      if (form.portfolioUrl && !validUrl(form.portfolioUrl)) next.portfolioUrl = "Enter a valid portfolio URL.";
    } else {
      if (!form.termsAccepted) next.termsAccepted = "You must accept the terms and conditions.";
      if (!form.privacyConsent) next.privacyConsent = "Consent is required to process your application.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateStep() || submitting) return;
    if (step < 3) { setStep((value) => value + 1); setSubmitError(""); return; }
    setSubmitting(true); setSubmitError("");
    try {
      const { website: honeypot, ...payload } = form;
      const response = await fetch(`${API_BASE}/api/public/sales-network-applications`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, honeypot }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "We could not submit your application. Please try again.");
      trackEvent("network_join_submit");
      setReference(result.reference);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We could not submit your application. Please try again.");
    } finally { setSubmitting(false); }
  };

  const select = (label: string, value: string, onChange: (value: string) => void, options: string[], error?: string) => {
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return <label htmlFor={id} className="grid min-w-0 gap-1.5 text-sm font-medium text-ink">
      <span>{label}<span className="ml-1 text-[var(--color-gold)]" aria-hidden="true">*</span></span>
      <select id={id} className={`${inputClass} ${error ? "border-red-400" : ""}`} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}>
        <option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      {error ? <span id={`${id}-error`} className="text-xs text-red-400">{error}</span> : null}
    </label>;
  };

  const textarea = (label: string, value: string, onChange: (value: string) => void, placeholder?: string) => <label className="grid min-w-0 gap-1.5 text-sm font-medium text-ink">
    {label}<textarea className={`${inputClass} min-h-28 resize-y`} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
  </label>;

  if (reference) return <div className="py-8 sm:py-12"><Container>
    <Card className="mx-auto max-w-2xl p-6 text-center sm:p-10">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--color-gold)_14%,transparent)] text-[var(--color-gold)]"><CheckCircle2 className="h-7 w-7" aria-hidden /></div>
      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-gold)]">Application received</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-[var(--color-blue)] sm:text-3xl">Thank you, {form.fullName.split(" ")[0]}.</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Your Sales Network application has been submitted successfully. Keep this reference number for your records.</p>
      <p className="mt-5 rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-paper)] px-4 py-3 font-mono text-lg font-bold text-ink">{reference}</p>
      <Link to="/join-us" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-gold)] px-6 py-3 text-sm font-semibold text-[#141207]">Return to How to Join Us</Link>
    </Card>
  </Container></div>;

  return <div className="py-6 sm:py-10 lg:py-12"><Container>
    <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "How to Join us", to: "/join-us" }, { label: "Sales Network Registration", to: "/join-us/register" }]} />
    <SectionHeading as="h1" eyebrow="Sales Network" title="Sales Network Registration" lead="Tell us about yourself and the kind of sales work you’re looking for." className="mt-2" />
    <Card className="mx-auto mt-6 max-w-4xl p-4 sm:mt-8 sm:p-6 lg:p-8">
      <ol className="grid grid-cols-4 gap-2" aria-label="Registration progress">
        {steps.map((title, index) => <li key={title} aria-current={step === index ? "step" : undefined} className="min-w-0">
          <div className={`h-1.5 rounded-full ${index <= step ? "bg-[var(--color-gold)]" : "bg-[var(--color-glass-line)]"}`} />
          <p className={`mt-2 hidden truncate text-xs font-semibold sm:block ${index === step ? "text-ink" : "text-muted"}`}>{String(index + 1).padStart(2, "0")} {title}</p>
          <p className={`mt-2 text-center text-xs font-semibold sm:hidden ${index === step ? "text-ink" : "text-muted"}`}>{index + 1} / 4</p>
        </li>)}
      </ol>

      <form className="mt-7" onSubmit={submit} noValidate>
        <div className="mb-5 border-b border-[var(--color-glass-line)] pb-4">
          <h2 className="font-display text-xl font-bold text-[var(--color-blue)]">{steps[step]}</h2>
          <p className="mt-1 text-sm text-muted">{stepDescriptions[step]}</p>
          <p className="mt-1 text-xs text-muted">Step {step + 1} of 4 · Fields marked * are required.</p>
        </div>

        {step === 0 ? <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" value={form.fullName} onChange={handleInput("fullName")} error={errors.fullName} required autoComplete="name" />
          <Field label="Email address" value={form.email} onChange={handleInput("email")} error={errors.email} required type="email" autoComplete="email" />
          <Field label="Mobile number" value={form.phone} onChange={handleInput("phone")} error={errors.phone} required type="tel" placeholder="Include country code if needed" autoComplete="tel" />
          <Field label="City" value={form.city} onChange={handleInput("city")} error={errors.city} required autoComplete="address-level2" />
          <Field label="State" value={form.state} onChange={handleInput("state")} error={errors.state} required autoComplete="address-level1" />
          <label className="sr-only" aria-hidden="true">Leave this field empty<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => handleInput("website")(event.target.value)} /></label>
        </div> : null}

        {step === 1 ? <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Current occupation" value={form.currentOccupation} onChange={handleInput("currentOccupation")} error={errors.currentOccupation} required placeholder="For example, student or sales executive" />
          {select("Experience type", form.experienceType, handleInput("experienceType"), ["Fresher", "Experienced"], errors.experienceType)}
          {select("Total sales experience", form.totalSalesExperience, handleInput("totalSalesExperience"), ["No experience", "Less than 1 year", "1–2 years", "3–5 years", "6–10 years", "More than 10 years"], errors.totalSalesExperience)}
          <Field label="Current company (optional)" value={form.currentCompany} onChange={handleInput("currentCompany")} />
          <Field label="Highest education" value={form.highestEducation} onChange={handleInput("highestEducation")} error={errors.highestEducation} required placeholder="For example, Bachelor’s degree" />
          <div className="sm:col-span-2">{textarea("Previous work experience (optional)", form.previousExperience, handleInput("previousExperience"), "Briefly describe relevant roles or experience")}</div>
        </div> : null}

        {step === 2 ? <div className="grid gap-4 sm:grid-cols-2">
          {select("Preferred work type", form.preferredWorkType, handleInput("preferredWorkType"), ["Full-time", "Part-time", "Freelance"], errors.preferredWorkType)}
          <fieldset className="min-w-0 sm:col-span-2">
            <legend className="text-sm font-medium text-ink">Interested product categories <span className="text-[var(--color-gold)]" aria-hidden="true">*</span></legend>
            <p className="mt-1 text-xs text-muted">Select all that apply.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => <label key={category} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-paper)] px-3 py-2 text-sm text-ink">
                <input type="checkbox" checked={form.productCategories.includes(category)} onChange={() => toggleCategory(category)} className="h-4 w-4 accent-[var(--color-gold)]" />{category}
              </label>)}
            </div>
            {errors.productCategories ? <p className="mt-2 text-xs text-red-400">{errors.productCategories}</p> : null}
          </fieldset>
          <div>{textarea("Sales experience and skills", form.salesSkills, handleInput("salesSkills"), "Sales, negotiation, prospecting, or relevant skills")}</div>
          <div>{textarea("Communication skills", form.communicationSkills, handleInput("communicationSkills"), "Languages and communication strengths")}</div>
          <Field label="LinkedIn URL (optional)" value={form.linkedinUrl} onChange={handleInput("linkedinUrl")} error={errors.linkedinUrl} type="url" placeholder="https://linkedin.com/in/…" />
          <Field label="Portfolio URL (optional)" value={form.portfolioUrl} onChange={handleInput("portfolioUrl")} error={errors.portfolioUrl} type="url" placeholder="https://…" />
          <div className="sm:col-span-2">{textarea("Additional information (optional)", form.additionalInformation, handleInput("additionalInformation"))}</div>
        </div> : null}

        {step === 3 ? <div>
          <div className="grid gap-x-8 sm:grid-cols-2">
            <dl><ReviewRow label="Full name" value={form.fullName} /><ReviewRow label="Email address" value={form.email} /><ReviewRow label="Mobile number" value={form.phone} /><ReviewRow label="City and state" value={`${form.city}, ${form.state}`} /></dl>
            <dl><ReviewRow label="Current occupation" value={form.currentOccupation} /><ReviewRow label="Experience" value={`${form.experienceType} · ${form.totalSalesExperience}`} /><ReviewRow label="Current company" value={form.currentCompany} /><ReviewRow label="Highest education" value={form.highestEducation} /><ReviewRow label="Previous work experience" value={form.previousExperience} /></dl>
            <dl><ReviewRow label="Preferred work type" value={form.preferredWorkType} /><ReviewRow label="Product categories" value={form.productCategories.join(", ")} /><ReviewRow label="Sales experience and skills" value={form.salesSkills} /><ReviewRow label="Communication skills" value={form.communicationSkills} /></dl>
            <dl><ReviewRow label="LinkedIn" value={form.linkedinUrl} /><ReviewRow label="Portfolio" value={form.portfolioUrl} /><ReviewRow label="Additional information" value={form.additionalInformation} /></dl>
          </div>
          <div className="mt-5 grid gap-3 border-t border-[var(--color-glass-line)] pt-5">
            <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-gold)]" checked={form.termsAccepted} onChange={(event: ChangeEvent<HTMLInputElement>) => update("termsAccepted", event.target.checked)} aria-invalid={Boolean(errors.termsAccepted)} /><span>I agree to the <Link to="/terms-and-conditions" target="_blank" className="text-ink underline decoration-[var(--color-gold)] underline-offset-4">Terms and Conditions</Link>.</span></label>
            {errors.termsAccepted ? <p className="-mt-2 pl-7 text-xs text-red-400">{errors.termsAccepted}</p> : null}
            <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-gold)]" checked={form.privacyConsent} onChange={(event: ChangeEvent<HTMLInputElement>) => update("privacyConsent", event.target.checked)} aria-invalid={Boolean(errors.privacyConsent)} /><span>I consent to VorldX Reach processing my information under its <Link to="/privacy-policy" target="_blank" className="text-ink underline decoration-[var(--color-gold)] underline-offset-4">Privacy Policy</Link> to review this application. My information will not be shown publicly.</span></label>
            {errors.privacyConsent ? <p className="-mt-2 pl-7 text-xs text-red-400">{errors.privacyConsent}</p> : null}
          </div>
        </div> : null}

        {submitError ? <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{submitError}</p> : null}
        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[var(--color-glass-line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={() => { setErrors({}); setStep((value) => Math.max(0, value - 1)); }} disabled={step === 0 || submitting} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--color-glass-line)] px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-[var(--color-blue)] disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft className="h-4 w-4" aria-hidden />Previous</button>
          <div className="flex items-center gap-2 text-xs text-muted"><ShieldCheck className="h-4 w-4 text-[var(--color-gold)]" aria-hidden />Your information is submitted securely.</div>
          <button type="submit" disabled={submitting} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] px-6 py-2.5 text-sm font-semibold text-[#141207] transition-all hover:brightness-105 disabled:cursor-wait disabled:opacity-60">
            {submitting ? "Submitting application…" : step === 3 ? <><Check className="h-4 w-4" aria-hidden />Submit application</> : <>Continue<ArrowRight className="h-4 w-4" aria-hidden /></>}
          </button>
        </div>
      </form>
    </Card>
  </Container></div>;
}

function validUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" && Boolean(url.hostname); }
  catch { return false; }
}
