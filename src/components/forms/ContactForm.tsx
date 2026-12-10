import { useEffect, useState, type FormEvent } from "react";
import type { StoreRecord } from "@/data/load";
import type { Locale } from "@/lib/i18n";
import { text } from "@/lib/i18n";

const inquiries = ["general", "feedback", "store", "complaint", "partnership", "supplier", "career", "other"] as const;

type Copy = {
  name: string;
  email: string;
  phone: string;
  phoneOptional: string;
  inquiry: string;
  store: string;
  storeOptional: string;
  storeNone: string;
  message: string;
  privacyBefore: string;
  privacyLink: string;
  submit: string;
  sending: string;
  success: string;
  failure: string;
  rateLimit: string;
  verificationExpired: string;
  unavailable: string;
  stagingNote: string;
  required: string;
  invalidEmail: string;
  tooShort: string;
  tooLong: string;
  privacyRequired: string;
  inquiries: Record<(typeof inquiries)[number], string>;
};

type Props = {
  lang: Locale;
  copy: Copy;
  privacyHref: string;
  stores: StoreRecord[];
  endpoint: string;
  siteKey: string;
  defaultInquiry?: (typeof inquiries)[number];
};

type Errors = Partial<Record<"name" | "email" | "phone" | "message" | "privacy" | "inquiry", string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ lang, copy, privacyHref, stores, endpoint, siteKey, defaultInquiry = "general" }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiry, setInquiry] = useState<(typeof inquiries)[number]>(defaultInquiry);
  const [storeId, setStoreId] = useState("");
  const [message, setMessage] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [banner, setBanner] = useState("");

  useEffect(() => {
    const topic = new URLSearchParams(window.location.search).get("topic");
    if (topic && (inquiries as readonly string[]).includes(topic)) {
      setInquiry(topic as (typeof inquiries)[number]);
    }
  }, []);

  useEffect(() => {
    if (!siteKey || document.querySelector("script[data-turnstile]")) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.dataset.turnstile = "true";
    document.head.appendChild(script);
  }, [siteKey]);

  function validate(): Errors {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = copy.required;
    if (!emailPattern.test(email.trim())) next.email = copy.invalidEmail;
    if (phone.trim().length > 30) next.phone = copy.tooLong;
    if (message.trim().length < 10) next.message = copy.tooShort;
    if (message.trim().length > 3000) next.message = copy.tooLong;
    if (!privacy) next.privacy = copy.privacyRequired;
    return next;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus("idle");
      return;
    }
    setStatus("submitting");
    setBanner("");
    const tokenInput = document.querySelector<HTMLTextAreaElement>("[name='cf-turnstile-response']");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          inquiry,
          storeId,
          message: message.trim(),
          privacy: true,
          turnstileToken: tokenInput?.value ?? "",
          lang,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { success?: boolean; code?: string; fields?: Record<string, string> } | null;
      if (response.ok && payload?.success) {
        setStatus("success");
        setBanner(copy.success);
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
        setPrivacy(false);
        setStoreId("");
        return;
      }
      if (payload?.code === "VALIDATION_ERROR" && payload.fields) {
        const mapped: Errors = {};
        if (payload.fields.email) mapped.email = copy.invalidEmail;
        if (payload.fields.name) mapped.name = copy.required;
        if (payload.fields.message) mapped.message = copy.tooShort;
        if (payload.fields.privacy) mapped.privacy = copy.privacyRequired;
        setErrors(mapped);
      }
      setStatus("error");
      if (response.status === 429 || payload?.code === "RATE_LIMITED") setBanner(copy.rateLimit);
      else if (payload?.code === "TURNSTILE_FAILED") setBanner(copy.verificationExpired);
      else if (response.status === 503 || payload?.code === "NOT_CONFIGURED") setBanner(copy.unavailable);
      else setBanner(copy.failure);
    } catch {
      setStatus("error");
      setBanner(copy.failure);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit} noValidate>
      <label className="field">
        <span>{copy.name} *</span>
        <input name="name" autoComplete="name" value={name} aria-invalid={Boolean(errors.name)} onChange={(event) => setName(event.target.value)} />
        {errors.name ? <span className="text-sm text-brand-red">{errors.name}</span> : null}
      </label>
      <label className="field">
        <span>{copy.email} *</span>
        <input name="email" type="email" autoComplete="email" value={email} aria-invalid={Boolean(errors.email)} onChange={(event) => setEmail(event.target.value)} />
        {errors.email ? <span className="text-sm text-brand-red">{errors.email}</span> : null}
      </label>
      <label className="field">
        <span>
          {copy.phone} <span className="text-brand-muted">({copy.phoneOptional})</span>
        </span>
        <input name="phone" type="tel" autoComplete="tel" value={phone} aria-invalid={Boolean(errors.phone)} onChange={(event) => setPhone(event.target.value)} />
        {errors.phone ? <span className="text-sm text-brand-red">{errors.phone}</span> : null}
      </label>
      <label className="field">
        <span>{copy.inquiry} *</span>
        <select value={inquiry} onChange={(event) => setInquiry(event.target.value as (typeof inquiries)[number])}>
          {inquiries.map((item) => (
            <option key={item} value={item}>
              {copy.inquiries[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>
          {copy.store} <span className="text-brand-muted">({copy.storeOptional})</span>
        </span>
        <select value={storeId} onChange={(event) => setStoreId(event.target.value)}>
          <option value="">{copy.storeNone}</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {text(store.name, lang)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{copy.message} *</span>
        <textarea name="message" maxLength={3000} value={message} aria-invalid={Boolean(errors.message)} onChange={(event) => setMessage(event.target.value)} />
        {errors.message ? <span className="text-sm text-brand-red">{errors.message}</span> : null}
      </label>
      <label className="flex items-start gap-3 text-sm leading-6">
        <input className="mt-1 size-5" type="checkbox" checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} />
        <span>
          {copy.privacyBefore}{" "}
          <a className="font-semibold text-brand-blue underline" href={privacyHref}>
            {copy.privacyLink}
          </a>
          .
        </span>
      </label>
      {errors.privacy ? <p className="text-sm text-brand-red">{errors.privacy}</p> : null}
      {siteKey ? <div className="cf-turnstile" data-sitekey={siteKey} /> : null}
      <button className="btn btn-primary w-full sm:w-auto" type="submit" disabled={status === "submitting"} aria-busy={status === "submitting"}>
        {status === "submitting" ? copy.sending : copy.submit}
      </button>
      {banner ? (
        <p role="status" className={`text-sm font-medium ${status === "success" ? "text-brand-blue" : "text-brand-red"}`}>
          {banner}
        </p>
      ) : null}
      <p className="text-sm text-brand-muted">{copy.stagingNote}</p>
    </form>
  );
}
