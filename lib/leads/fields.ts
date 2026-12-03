/** Field names shared by the form (client) and the server. No validation library in this file. */

/** Visible form fields, in the order the form shows them. */
export const LEAD_FIELDS = [
  "name",
  "email",
  "phone",
  "businessType",
  "service",
  "message",
  "consent",
  "smsConsent",
] as const;
export type LeadField = (typeof LEAD_FIELDS)[number];

/** Required checkbox: the visitor agrees to be contacted by email or phone about the request. */
export const CONSENT_FIELD = "consent";
/** Optional checkbox: text messages. Never a condition of the request (A2P 10DLC, CTIA guidance). */
export const SMS_CONSENT_FIELD = "smsConsent";

/** Message length limits, shared by the live counter in the form and the Zod schema. */
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 1000;

/** Where the visitor lands after a successful submission (`noindex, follow`, never in the sitemap). */
export const THANK_YOU_PATH = "/thank-you";

/** Hidden field real visitors never see. Bots fill it in, and the submission is dropped. */
export const HONEYPOT_FIELD = "company_website";
/** Hidden field with the path of the page the form was sent from. */
export const SOURCE_FIELD = "source";
/** Hidden field with the kind of request: "quote" (default) or "demo". */
export const TYPE_FIELD = "type";
/** Field name the Cloudflare Turnstile widget adds to the form. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

export type LeadValues = Partial<Record<LeadField, string>>;
export type LeadErrors = Partial<Record<LeadField, string>>;

export interface LeadFormState {
  status: "idle" | "success" | "error";
  /** Shown above the form (success or a general error). */
  message: string;
  errors: LeadErrors;
  /** What the visitor typed, so the form can be refilled after an error. */
  values: LeadValues;
}

export const IDLE_STATE: LeadFormState = { status: "idle", message: "", errors: {}, values: {} };
