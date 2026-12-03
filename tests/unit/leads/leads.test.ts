import { describe, expect, it, vi } from "vitest";

import { leadDocument } from "@/lib/leads/document.ts";
import { IDLE_STATE } from "@/lib/leads/fields.ts";
import { describeLead, notifyNewLead } from "@/lib/leads/notify.ts";
import {
  BUSINESS_TYPES,
  LEAD_STATUSES,
  LEAD_TYPES,
  SERVICES,
  labelFor,
  values,
} from "@/lib/leads/options.ts";
import { leadValues, parseLead } from "@/lib/leads/schema.ts";
import type { SubmitDeps } from "@/lib/leads/submit.ts";
import { MESSAGES, submitLead } from "@/lib/leads/submit.ts";
import { verifyTurnstile } from "@/lib/leads/turnstile.ts";

const GOOD = {
  name: "  Sam Roofer ",
  email: "sam@example.com",
  phone: "(512) 555-0100",
  businessType: "roofing",
  service: "full-system",
  message: "Need a new site before storm season.",
  consent: "on",
  source: "/contact",
};

function form(fields: Record<string, string | undefined>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) data.set(key, value);
  }
  return data;
}

function deps(overrides: Partial<SubmitDeps> = {}) {
  return {
    save: vi.fn(() => Promise.resolve()),
    notify: vi.fn(() => Promise.resolve()),
    logError: vi.fn(),
    ...overrides,
  };
}

describe("lead options", () => {
  it("offers the agreed business types, services and statuses", () => {
    expect(BUSINESS_TYPES.map((o) => o.label)).toEqual([
      "Roofing",
      "HVAC",
      "Law firm",
      "Dental/Medical",
      "Real estate",
      "Contractor",
      "Online store",
      "SaaS or startup",
      "Other",
    ]);
    expect(SERVICES.map((o) => [o.value, o.label])).toEqual([
      ["website", "Website (WordPress or custom)"],
      ["shopify", "Shopify store"],
      ["web-app", "Web app or SaaS"],
      ["gohighlevel", "GoHighLevel or CRM"],
      ["ai-receptionist", "AI receptionist"],
      ["ai-chatbot", "AI chatbot"],
      ["ai-agent", "AI agent"],
      ["ai-automation", "Automation (n8n, Zapier, workflows)"],
      ["full-system", "Full system"],
      ["custom-project", "Custom project"],
      ["other", "Other"],
    ]);
    expect(BUSINESS_TYPES.map((o) => o.value)).toEqual(
      expect.arrayContaining(["ecommerce", "saas"]),
    );
    expect(values(LEAD_TYPES)).toEqual(["quote", "demo"]);
    expect(values(LEAD_STATUSES)).toEqual(["new", "contacted", "booked", "won", "lost"]);
  });
});

describe("labelFor", () => {
  it("returns the label, or the raw value when it is unknown", () => {
    expect(labelFor(SERVICES, "shopify")).toBe("Shopify store");
    expect(labelFor(SERVICES, "old-value")).toBe("old-value");
  });
});

describe("parseLead", () => {
  it("accepts every service and business type, including the new ones", () => {
    for (const service of values(SERVICES)) {
      expect(parseLead(form({ ...GOOD, service })).ok).toBe(true);
    }
    for (const businessType of values(BUSINESS_TYPES)) {
      expect(parseLead(form({ ...GOOD, businessType })).ok).toBe(true);
    }
  });

  it("still accepts the values saved before this change", () => {
    for (const service of ["website", "gohighlevel", "ai-automation", "ai-agent", "full-system"]) {
      expect(parseLead(form({ ...GOOD, service })).ok).toBe(true);
    }
  });

  it('no longer offers "Not sure yet": saved leads became "Other" in the migration', () => {
    expect(values(SERVICES)).not.toContain("not-sure");
    expect(parseLead(form({ ...GOOD, service: "not-sure" })).ok).toBe(false);
  });

  it("rejects a service that is not offered", () => {
    expect(parseLead(form({ ...GOOD, service: "seo" })).ok).toBe(false);
  });

  it("accepts a complete form and trims the text", () => {
    const parsed = parseLead(form(GOOD));
    expect(parsed).toEqual({
      ok: true,
      lead: {
        ...GOOD,
        type: "quote",
        name: "Sam Roofer",
        consent: true,
        smsConsent: false,
      },
    });
  });

  it("reads the request type, and treats anything else as a quote request", () => {
    const type = (value?: string) => {
      const parsed = parseLead(form({ ...GOOD, type: value }));
      return parsed.ok ? parsed.lead.type : "invalid";
    };
    expect(type("demo")).toBe("demo");
    expect(type("quote")).toBe("quote");
    expect(type(undefined)).toBe("quote");
    expect(type("free-money")).toBe("quote");
    const demo = parseLead(form({ ...GOOD, type: "demo", service: "ai-agent" }));
    expect(demo.ok && demo.lead.service).toBe("ai-agent");
  });

  it("lets the phone stay empty", () => {
    expect(parseLead(form({ ...GOOD, phone: "" })).ok).toBe(true);
  });

  it("requires a message of 10 to 1,000 characters after trimming", () => {
    const error = (message?: string) => {
      const parsed = parseLead(form({ ...GOOD, message }));
      return parsed.ok ? "" : parsed.errors.message;
    };
    const tooShort = "Please write at least 10 characters about your project.";
    expect(error(undefined)).toBe(tooShort);
    expect(error("")).toBe(tooShort);
    expect(error("   Ten chars!   ")).toBe("");
    expect(error("  123456789  ")).toBe(tooShort);
    expect(error("x".repeat(10))).toBe("");
    expect(error("x".repeat(1000))).toBe("");
    expect(error(` ${"x".repeat(1000)} `)).toBe("");
    expect(error("x".repeat(1001))).toBe("Please keep your message to 1,000 characters or fewer.");
  });

  it("counts a CRLF line break as one character, like the browser's maxlength", () => {
    const lines = `${"x".repeat(499)}\r\n${"y".repeat(500)}`;
    const parsed = parseLead(form({ ...GOOD, message: lines }));
    expect(parsed.ok && parsed.lead.message).toBe(`${"x".repeat(499)}\n${"y".repeat(500)}`);
  });

  it("requires the contact consent box, and reads the optional text box", () => {
    const missing = parseLead(form({ ...GOOD, consent: undefined }));
    expect(missing).toEqual({
      ok: false,
      errors: { consent: "Please agree to be contacted so I can reply to your request." },
    });
    expect(parseLead(form({ ...GOOD, consent: "yes" })).ok).toBe(false);
    const withSms = parseLead(form({ ...GOOD, smsConsent: "on" }));
    expect(withSms.ok && withSms.lead.smsConsent).toBe(true);
    const forged = parseLead(form({ ...GOOD, smsConsent: "true" }));
    expect(forged.ok && forged.lead.smsConsent).toBe(false);
  });

  it("returns one plain message per bad field", () => {
    const parsed = parseLead(
      form({
        name: "",
        email: "not-an-email",
        phone: "abc",
        businessType: "",
        service: "seo",
        message: "hi",
      }),
    );
    expect(parsed).toEqual({
      ok: false,
      errors: {
        name: "Please enter your name.",
        email: "Please enter a valid email address.",
        phone: "Please enter a valid phone number.",
        businessType: "Please pick your business type.",
        service: "Please pick what you need.",
        message: "Please write at least 10 characters about your project.",
        consent: "Please agree to be contacted so I can reply to your request.",
      },
    });
  });

  it("limits field length", () => {
    const parsed = parseLead(form({ ...GOOD, name: "x".repeat(81) }));
    expect(parsed.ok ? "" : parsed.errors.name).toBe("Keep this under 80 characters.");
  });

  it("falls back to / when the source is missing or not a site path", () => {
    for (const source of [undefined, "https://evil.example", "/ok?x=<script>"]) {
      const parsed = parseLead(form({ ...GOOD, source }));
      expect(parsed.ok && parsed.lead.source).toBe("/");
    }
  });

  it("reads only strings from the form", () => {
    const data = form(GOOD);
    data.set("name", new Blob(["x"]));
    expect(leadValues(data).name).toBe("");
  });
});

describe("submitLead", () => {
  it("saves a valid lead, runs the notification hook and says thanks", async () => {
    const d = deps();
    const state = await submitLead(form(GOOD), d);
    expect(state).toEqual({ status: "success", message: MESSAGES.success, errors: {}, values: {} });
    expect(d.save).toHaveBeenCalledWith(expect.objectContaining({ email: "sam@example.com" }));
    expect(d.notify).toHaveBeenCalledOnce();
  });

  it("returns the errors and what was typed, and saves nothing, when the form is invalid", async () => {
    const d = deps();
    const state = await submitLead(form({ ...GOOD, phone: "abc" }), d);
    expect(state.status).toBe("error");
    expect(state.message).toBe(MESSAGES.invalid);
    expect(state.errors).toEqual({ phone: "Please enter a valid phone number." });
    expect(state.values.name).toBe(GOOD.name);
    expect(d.save).not.toHaveBeenCalled();
  });

  it("drops a submission that fills the honeypot, but still answers thanks", async () => {
    const d = deps();
    const state = await submitLead(form({ ...GOOD, company_website: "https://spam.example" }), d);
    expect(state.status).toBe("success");
    expect(d.save).not.toHaveBeenCalled();
    expect(d.notify).not.toHaveBeenCalled();
  });

  it("requires a valid Turnstile token when the check is configured", async () => {
    const verifySpamCheck = vi.fn((token: string) => Promise.resolve(token === "good"));
    const blocked = deps({ verifySpamCheck });
    const state = await submitLead(form(GOOD), blocked);
    expect(state.message).toBe(MESSAGES.spamCheck);
    expect(verifySpamCheck).toHaveBeenCalledWith("");
    expect(blocked.save).not.toHaveBeenCalled();

    const allowed = deps({ verifySpamCheck });
    const ok = await submitLead(form({ ...GOOD, "cf-turnstile-response": "good" }), allowed);
    expect(ok.status).toBe("success");
    expect(allowed.save).toHaveBeenCalledOnce();
  });

  it("shows a friendly error and logs when saving fails", async () => {
    const error = new Error("database is down");
    const d = deps({ save: vi.fn(() => Promise.reject(error)) });
    const state = await submitLead(form(GOOD), d);
    expect(state).toMatchObject({ status: "error", message: MESSAGES.failed });
    expect(state.values.email).toBe(GOOD.email);
    expect(d.logError).toHaveBeenCalledWith(error);
    expect(d.notify).not.toHaveBeenCalled();
  });

  it("never loses a saved lead because the notification hook failed", async () => {
    const d = deps({ notify: vi.fn(() => Promise.reject(new Error("mail down"))) });
    const state = await submitLead(form(GOOD), d);
    expect(state.status).toBe("success");
    expect(d.logError).toHaveBeenCalledOnce();
  });

  it("starts idle, and the notification hook is a no-op until a service is chosen", async () => {
    expect(IDLE_STATE).toEqual({ status: "idle", message: "", errors: {}, values: {} });
    const parsed = parseLead(form(GOOD));
    await expect(parsed.ok ? notifyNewLead(parsed.lead) : undefined).resolves.toBeUndefined();
  });
});

describe("verifyTurnstile", () => {
  const respond = (body: unknown, ok = true) =>
    vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response));

  it("is true only when Cloudflare says success", async () => {
    const fetcher = respond({ success: true });
    await expect(verifyTurnstile("token", "secret", fetcher)).resolves.toBe(true);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, { body: URLSearchParams }];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    expect(init.body.get("secret")).toBe("secret");
    expect(init.body.get("response")).toBe("token");
  });

  it("is false for an empty token, a failed check, a bad reply or a network error", async () => {
    const never = respond({ success: true });
    await expect(verifyTurnstile("", "secret", never)).resolves.toBe(false);
    expect(never).not.toHaveBeenCalled();
    await expect(verifyTurnstile("t", "s", respond({ success: false }))).resolves.toBe(false);
    await expect(verifyTurnstile("t", "s", respond("nope"))).resolves.toBe(false);
    await expect(verifyTurnstile("t", "s", respond({ success: true }, false))).resolves.toBe(false);
    const down = vi.fn(() => Promise.reject(new Error("offline")));
    await expect(verifyTurnstile("t", "s", down)).resolves.toBe(false);
  });
});

describe("describeLead", () => {
  it("shows the labels of the service, business type and request type", () => {
    const parsed = parseLead(
      form({ ...GOOD, service: "ai-receptionist", businessType: "saas", type: "demo" }),
    );
    if (!parsed.ok) throw new Error("expected a valid lead");
    expect(describeLead(parsed.lead)).toEqual({
      name: "Sam Roofer",
      email: "sam@example.com",
      phone: "(512) 555-0100",
      businessType: "SaaS or startup",
      service: "AI receptionist",
      type: "Demo",
      message: "Need a new site before storm season.",
      smsConsent: "No",
      source: "/contact",
    });
    const sms = parseLead(form({ ...GOOD, smsConsent: "on" }));
    expect(sms.ok && describeLead(sms.lead).smsConsent).toBe("Yes");
  });
});

describe("leadDocument", () => {
  it("maps a lead to the Payload document with the server time of the consent", () => {
    const parsed = parseLead(form({ ...GOOD, smsConsent: "on" }));
    if (!parsed.ok) throw new Error("expected a valid lead");
    const now = new Date("2026-12-02T10:30:00.000Z");
    expect(leadDocument(parsed.lead, now)).toEqual({
      name: "Sam Roofer",
      email: "sam@example.com",
      phone: "(512) 555-0100",
      businessType: "roofing",
      service: "full-system",
      message: "Need a new site before storm season.",
      consent: true,
      smsConsent: true,
      consentAt: "2026-12-02T10:30:00.000Z",
      type: "quote",
      sourcePage: "/contact",
      status: "new",
    });
  });
});
