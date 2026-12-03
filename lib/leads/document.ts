import type { Lead } from "../../payload-types.ts";

import type { LeadInput } from "./schema.ts";

/** The fields the website sets when it creates a lead (Payload adds id and timestamps). */
export type LeadDocument = Omit<Lead, "id" | "createdAt" | "updatedAt" | "notes">;

/**
 * Maps a validated submission to the Payload "leads" document. `now` is the server time the consent
 * was given; it is never taken from the browser.
 */
export function leadDocument(lead: LeadInput, now: Date): LeadDocument {
  return {
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    businessType: lead.businessType,
    service: lead.service,
    message: lead.message,
    consent: lead.consent,
    smsConsent: lead.smsConsent,
    consentAt: now.toISOString(),
    type: lead.type,
    sourcePage: lead.source,
    status: "new",
  };
}
