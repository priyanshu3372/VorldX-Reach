import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from "react";
import { Badge, Button } from "@/components/ui";
import { cn } from "@/utils/cn";
import { API_BASE } from "@/lib/adminApi";
import { trackEvent } from "@/lib/analytics";

/* ------------------------------------------------------------------ *
 * A deliberately small form engine: accessible, validated, and honest
 * about the fact that this build has no backend to receive anything.
 * ------------------------------------------------------------------ */

type Values = Record<string, string>;
type Errors = Partial<Record<string, string>>;
type Rule = (v: string, all: Values) => string | undefined;
export type SetFn = (key: string) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
export type FormProps = { values: Values; errors: Errors; set: SetFn };
export type RenderForm = (p: FormProps) => ReactNode;

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export const required =
  (label: string, min = 2, max = 400) =>
  (v: string): string | undefined => {
    if (!v) return `${label} is required.`;
    if (v.length < min) return `${label} looks too short (${min} characters minimum).`;
    if (v.length > max) return `${label} must be ${max} characters or fewer.`;
    return undefined;
  };

export const pickOne = (label: string): Rule => (v) => (v ? undefined : `Choose a ${label.toLowerCase()} so this can be routed correctly.`);

export const emailRule: Rule = (v) =>
  !v ? "A work email is required so a reply is possible." : !EMAIL.test(v) ? "Enter a valid email address, e.g. name@company.com." : undefined;

/* ---------------- fields ---------------- */

const inputCls =
  "w-full rounded-xl border bg-[color-mix(in_oklab,var(--color-raise)_70%,transparent)] px-3.5 py-2.5 text-[14px] text-ink transition-colors placeholder:text-muted focus:outline-none";

function borderFor(error?: string) {
  return error
    ? "border-[var(--color-rose)] focus:border-[var(--color-rose)]"
    : "border-[var(--color-line)] hover:border-[color-mix(in_oklab,var(--color-gold)_55%,transparent)] focus:border-[var(--color-gold)]";
}

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13.5px] font-semibold text-ink">
          {label}
          {optional ? <span className="ml-1.5 font-mono text-[10.5px] font-normal text-muted">optional</span> : null}
        </label>
        {hint ? <span className="hidden text-[11.5px] text-muted sm:block">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-[var(--color-rose)]">
          <CircleAlert className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  id,
  name,
  label,
  values,
  errors,
  set,
  type = "text",
  placeholder,
  hint,
  optional,
  maxLength = 120,
  autoComplete,
}: {
  id: string;
  name: string;
  label: string;
  values: Values;
  errors: Errors;
  set: SetFn;
  type?: string;
  placeholder?: string;
  hint?: string;
  optional?: boolean;
  maxLength?: number;
  autoComplete?: string;
}) {
  return (
    <Field id={id} label={label} hint={hint} error={errors[name]} optional={optional}>
      <input
        id={id}
        name={name}
        type={type}
        value={values[name] ?? ""}
        onChange={set(name)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${id}-err` : undefined}
        className={cn(inputCls, borderFor(errors[name]))}
      />
    </Field>
  );
}

export function TextAreaField({
  id,
  name,
  label,
  values,
  errors,
  set,
  placeholder,
  hint,
  rows = 4,
  optional,
  maxLength = 800,
}: {
  id: string;
  name: string;
  label: string;
  values: Values;
  errors: Errors;
  set: SetFn;
  placeholder?: string;
  hint?: string;
  rows?: number;
  optional?: boolean;
  maxLength?: number;
}) {
  const len = (values[name] ?? "").length;
  return (
    <Field id={id} label={label} hint={hint} error={errors[name]} optional={optional}>
      <textarea
        id={id}
        name={name}
        rows={rows}
        value={values[name] ?? ""}
        onChange={set(name)}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={`${id}-err ${id}-count`}
        className={cn(inputCls, borderFor(errors[name]), "resize-y")}
      />
      <p id={`${id}-count`} className="mt-1 text-right font-mono text-[10.5px] text-muted">
        {len}/{maxLength}
      </p>
    </Field>
  );
}

export function SelectField({
  id,
  name,
  label,
  values,
  errors,
  set,
  options,
  hint,
  optional,
}: {
  id: string;
  name: string;
  label: string;
  values: Values;
  errors: Errors;
  set: SetFn;
  options: string[];
  hint?: string;
  optional?: boolean;
}) {
  return (
    <Field id={id} label={label} hint={hint} error={errors[name]} optional={optional}>
      <select
        id={id}
        name={name}
        value={values[name] ?? ""}
        onChange={set(name)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${id}-err` : undefined}
        className={cn(inputCls, borderFor(errors[name]))}
      >
        <option value="">Choose one...</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  );
}

/* ---------------- the form shell (owns state, validates, never submits) ---------------- */

export function SimulatedForm({
  formId,
  rules,
  cta,
  successTitle,
  successBody,
  variant = "gold",
  submitValues,
  confirmationBadge,
  submissionKey,
  onRestart,
  children,
}: {
  formId: string;
  rules: Record<string, Rule>;
  cta: string;
  successTitle: string;
  successBody: string;
  variant?: "gold" | "ink";
  submitValues: (values: Values) => Promise<string | void>;
  confirmationBadge: string;
  submissionKey?: string;
  onRestart?: () => void;
  children: RenderForm;
}) {
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "working" | "done">("idle");
  const [touched, setTouched] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const set: SetFn =
    (key) =>
    (e) => {
      const v = e.target.value;
      setValues((prev) => {
        const next = { ...prev, [key]: v };
        if (touched) setErrors((pe) => ({ ...pe, [key]: rules[key]?.(v.trim(), next) }));
        return next;
      });
    };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const next: Errors = {};
    for (const [k, rule] of Object.entries(rules)) {
      const msg = rule((values[k] ?? "").trim(), values);
      if (msg) next[k] = msg;
    }
    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`);
      el?.focus();
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setStatus("working");
    setSubmissionError("");
    try {
      setReferenceNumber((await submitValues(values)) || "");
      setStatus("done");
      window.setTimeout(() => resultRef.current?.focus(), 100);
    } catch (error) {
      setStatus("idle");
      setSubmissionError(error instanceof Error ? error.message : "Could not submit this form. Please try again.");
    }
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <div>
      {status !== "done" && <form ref={formRef} id={formId} noValidate onSubmit={onSubmit} className="grid gap-3.5">
        {children({ values, errors, set })}

        {touched && errorCount > 0 ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-rose)_45%,transparent)] bg-[color-mix(in_oklab,var(--color-rose)_10%,transparent)] px-3 py-2 text-[12.5px] text-[var(--color-rose)]"
          >
            <CircleAlert className="h-4 w-4" aria-hidden />
            {errorCount} field{errorCount > 1 ? "s" : ""} need{errorCount > 1 ? "" : "s"} attention. Please review the
            highlighted {errorCount > 1 ? "fields" : "field"} first.
          </p>
        ) : null}

        <Button type="submit" variant={variant} size="md" disabled={status === "working"} className="mt-1 min-h-11 w-full sm:w-auto">
          {status === "working" ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            Submitting securely...
            </>
          ) : (
            cta
          )}
        </Button>

        {submissionKey && <input type="hidden" name="submissionKey" value={submissionKey} readOnly />}
        {submissionError && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/[0.08] px-3 py-2.5 text-sm text-red-300">{submissionError}</p>}
      </form>}

      {status === "done" ? (
        <div
          ref={resultRef}
          tabIndex={-1}
          role="status"
          className="mt-4 rounded-2xl border border-[color-mix(in_oklab,var(--color-mint)_38%,transparent)] bg-[color-mix(in_oklab,var(--color-mint)_7%,transparent)] p-4 outline-none sm:p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-[17px] font-semibold text-ink">
              <CircleCheck className="h-5 w-5 text-[var(--color-mint)]" aria-hidden />
              {successTitle}
            </span>
            <Badge tone="mint">{confirmationBadge}</Badge>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{successBody}</p>
          {referenceNumber && <p className="mt-3 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-[var(--color-glass-line)] bg-black/30 px-3 py-2 text-xs"><span className="text-muted">Reference ID</span><span className="break-all font-mono font-semibold text-[var(--color-gold)]">{referenceNumber}</span></p>}
          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setValues({});
                setErrors({});
                setTouched(false);
                setStatus("idle");
                setSubmissionError("");
                setReferenceNumber("");
                onRestart?.();
              }}
            >
              Send another request
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------- shared public inquiry forms ---------------- */

export function ContactForm() {
  return <InquiryForm requestType="CONTACT" />;
}

type InquiryRequestType = "BOOK_DEMO" | "GET_STARTED" | "CONTACT";

export function DemoForm({ requestType = "BOOK_DEMO" }: { requestType?: "BOOK_DEMO" | "GET_STARTED" }) {
  return <InquiryForm requestType={requestType} />;
}

function InquiryForm({ requestType }: { requestType: InquiryRequestType }) {
  const [submissionKey, setSubmissionKey] = useState(() => createSubmissionKey());
  const submitValues = async (values: Values) => {
    const response = await fetch(`${API_BASE}/api/public/demo-onboarding-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestType, responses: values, submissionKey }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    trackEvent(requestType === "CONTACT" ? "contact_form_submit" : "demo_form_submit", {
      request_type: requestType,
    });
    return data.referenceNumber as string;
  };
  const isContact = requestType === "CONTACT";
  return <SimulatedForm
    formId={`inquiry-${requestType.toLowerCase().replace(/_/g, "-")}-form`}
    variant="gold"
    cta={requestType === "BOOK_DEMO" ? "Send demo request" : requestType === "GET_STARTED" ? "Send get started request" : "Send message"}
    successTitle={requestType === "BOOK_DEMO" ? "Demo request received" : requestType === "GET_STARTED" ? "Request received" : "Message received"}
    successBody="Your details are saved securely. The VorldX Reach team has been notified and will follow up with you."
    submitValues={submitValues}
    confirmationBadge="saved securely"
    submissionKey={submissionKey}
    onRestart={() => setSubmissionKey(createSubmissionKey())}
    rules={isContact ? {
      name: required("Your name", 2, 80),
      email: emailRule,
      topic: pickOne("topic"),
      message: required("Your message", 12, 800),
    } : {
      name: required("Your name", 2, 80),
      email: emailRule,
      company: required("Company", 2, 80),
      team: pickOne("team size"),
      focus: required("Focus area", 12, 600),
    }}
  >
    {(p) => isContact ? <>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField {...p} id="c-name" name="name" label="Your name" autoComplete="name" placeholder="Priya Menon" />
        <TextField {...p} id="c-email" name="email" type="email" label="Work email" autoComplete="email" placeholder="you@company.com" />
      </div>
      <SelectField {...p} id="c-topic" name="topic" label="Topic" options={["Product questions", "Pipeline and stage design", "Campaign attribution", "Follow-up cadences", "Analytics and reporting", "Feedback about this preview"]} />
      <TextAreaField {...p} id="c-message" name="message" label="What would you like to know?" hint="At least 12 characters" maxLength={800} placeholder="Tell us what you are trying to solve and how we can help." />
    </> : <>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField {...p} id="d-name" name="name" label="Your name" autoComplete="name" placeholder="Rahul Verma" />
        <TextField {...p} id="d-email" name="email" type="email" label="Work email" autoComplete="email" placeholder="you@company.com" />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField {...p} id="d-company" name="company" label="Company" autoComplete="organization" placeholder="Northwind Textiles" />
        <SelectField {...p} id="d-team" name="team" label="People who would use it" options={["Just me", "2-5", "6-15", "16-40", "41+"]} />
      </div>
      <SelectField {...p} id="d-motion" name="motion" label="Selling motion" optional options={["Inbound enquiries", "Outbound prospecting", "Both inbound and outbound", "Partner or reseller led", "Not selling yet"]} />
      <TextAreaField {...p} id="d-focus" name="focus" label={requestType === "BOOK_DEMO" ? "What should the walkthrough focus on?" : "What are you looking to build?"} hint="Specific beats vague" maxLength={600} placeholder="Share a little about your team, sales process, and what you would like help with." />
    </>}
  </SimulatedForm>;
}
function createSubmissionKey() {
  const bytes = new Uint8Array(24);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  return Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
}

export type { Values as FormValues, Errors as FormErrors };
export type FormRef = RefObject<HTMLFormElement | null>;

