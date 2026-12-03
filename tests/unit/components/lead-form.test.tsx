import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { submitLeadAction } from "@/app/(site)/actions.ts";
import { LeadForm } from "@/components/forms/LeadForm.tsx";
import { messageLength } from "@/components/forms/MessageField.tsx";
import { Turnstile } from "@/components/forms/Turnstile.tsx";
import { ContactPage } from "@/components/sections/ContactPage.tsx";
import { MobileCtaBar } from "@/components/sections/MobileCtaBar.tsx";
import { InView } from "@/components/ui/InView.tsx";
import { contact } from "@/content/contact.ts";
import { CONSENT_LABEL, SMS_CONSENT_LABEL } from "@/lib/leads/consent.ts";
import type { LeadFormState } from "@/lib/leads/fields.ts";

const action = vi.mocked(submitLeadAction);

afterEach(() => {
  cleanup();
  action.mockReset();
  vi.unstubAllGlobals();
  document.head.innerHTML = "";
});

/** A controllable IntersectionObserver: tests decide what is on screen. */
function stubObserver() {
  const instances: { callback: IntersectionObserverCallback; targets: Element[] }[] = [];
  class FakeObserver {
    targets: Element[] = [];
    callback: IntersectionObserverCallback;
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
      instances.push(this);
    }
    observe(target: Element) {
      this.targets.push(target);
    }
    disconnect() {
      this.targets = [];
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  const emit = (index: number, entries: { target: Element; isIntersecting: boolean }[]) => {
    act(() => {
      instances[index]?.callback(
        entries as IntersectionObserverEntry[],
        {} as IntersectionObserver,
      );
    });
  };
  return { instances, emit };
}

describe("LeadForm", () => {
  it("renders every field with a label, the right options and a hidden source", () => {
    render(
      <>
        <h2 id="form-title">Get a free quote</h2>
        <LeadForm source="/contact" labelledBy="form-title" />
      </>,
    );
    const form = screen.getByRole("form", { name: "Get a free quote" });
    expect(screen.getByLabelText("Name")).toBeRequired();
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Phone (optional)")).not.toBeRequired();
    expect(screen.getByLabelText("Business type")).toBeRequired();
    expect(screen.getByLabelText("What you need")).toBeRequired();
    const message = screen.getByLabelText("Your message (at least 10 characters)");
    expect(message).toBeRequired();
    expect(message).toHaveAttribute("minlength", "10");
    expect(message).toHaveAttribute("maxlength", "1000");
    expect(message).toHaveAccessibleDescription("0 / 1,000 characters");
    expect(screen.getByRole("option", { name: "Custom project" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Not sure yet" })).toBeNull();
    expect(screen.getByLabelText(CONSENT_LABEL)).toBeRequired();
    expect(screen.getByLabelText(CONSENT_LABEL)).toHaveAttribute("name", "consent");
    expect(screen.getByLabelText(SMS_CONSENT_LABEL)).not.toBeRequired();
    expect(screen.getByLabelText(SMS_CONSENT_LABEL)).toHaveAttribute("name", "smsConsent");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy-policy",
    );
    expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("option", { name: "Dental/Medical" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Full system" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Get my free quote" })).toHaveAttribute(
      "type",
      "submit",
    );
    expect(form.querySelector('input[name="source"]')).toHaveValue("/contact");
    expect(form.querySelector('input[name="type"]')).toHaveValue("quote");
    expect(screen.getByLabelText("What you need")).toHaveValue("");
    expect(form.querySelector('input[name="company_website"]')).toHaveAttribute("tabindex", "-1");
    expect(form.querySelector("[data-turnstile]")).toBeNull();
    expect(form.querySelector("noscript")).toBeNull();
  });

  it("as a demo request, preselects the service and changes only the button and the hidden type", () => {
    render(
      <>
        <h2 id="demo-title">Get a free demo</h2>
        <LeadForm
          source="/ai-automation-agency/ai-agent-development"
          labelledBy="demo-title"
          request={{ type: "demo", service: "ai-agent" }}
        />
      </>,
    );
    const form = screen.getByRole("form", { name: "Get a free demo" });
    expect(form.querySelector('input[name="type"]')).toHaveValue("demo");
    expect(screen.getByLabelText("What you need")).toHaveValue("ai-agent");
    expect(screen.getByRole("button", { name: "Get my free demo" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Get my free quote" })).toBeNull();
    expect(screen.getByLabelText("Name")).toBeRequired();
  });

  it("with Turnstile on and JavaScript off, says why the form cannot send and links the call", () => {
    const html = renderToStaticMarkup(
      <LeadForm source="/" labelledBy="t" turnstileSiteKey="site-key" />,
    );
    const noscript = /<noscript>(.*?)<\/noscript>/.exec(html)?.[1] ?? "";
    expect(noscript).toContain("The spam check on this form needs JavaScript.");
    expect(noscript).toContain('href="https://cal.com/nayab-gull/strategy-call"');
    expect(noscript).toContain("book a free call");
  });

  async function submitWith(state: LeadFormState) {
    action.mockResolvedValue(state);
    render(
      <>
        <h2 id="t">Quote</h2>
        <LeadForm source="/" labelledBy="t" />
      </>,
    );
    await act(async () => {
      fireEvent.submit(screen.getByRole("form"));
      await Promise.resolve();
    });
  }

  it("shows field errors next to their fields and keeps what was typed", async () => {
    await submitWith({
      status: "error",
      message: "Please fix the marked fields and send the form again.",
      errors: { phone: "Please enter a valid phone number." },
      values: { name: "Sam", phone: "abc" },
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Please fix the marked fields");
    const phone = screen.getByLabelText("Phone (optional)");
    expect(phone).toHaveAttribute("aria-invalid", "true");
    expect(phone).toHaveAccessibleDescription("Please enter a valid phone number.");
    expect(phone).toHaveValue("abc");
    expect(screen.getByLabelText("Name")).toHaveValue("Sam");
  });

  it("links the consent error to its checkbox and keeps both boxes as they were", async () => {
    await submitWith({
      status: "error",
      message: "Please fix the marked fields and send the form again.",
      errors: { consent: "Please agree to be contacted so I can reply to your request." },
      values: { name: "Sam", smsConsent: "on", message: "Need a new website soon." },
    });
    const consent = await screen.findByLabelText(CONSENT_LABEL);
    expect(consent).toHaveAttribute("aria-invalid", "true");
    expect(consent).toHaveAccessibleDescription(
      "Please agree to be contacted so I can reply to your request.",
    );
    expect(consent).not.toBeChecked();
    expect(screen.getByLabelText(SMS_CONSENT_LABEL)).toBeChecked();
    expect(
      screen.getByLabelText("Your message (at least 10 characters)"),
    ).toHaveAccessibleDescription("24 / 1,000 characters");
  });

  it("counts the message as the visitor types and warns only near the limit", () => {
    render(
      <>
        <h2 id="t">Quote</h2>
        <LeadForm source="/" labelledBy="t" />
      </>,
    );
    const message = screen.getByLabelText("Your message (at least 10 characters)");
    const live = document.querySelector('[aria-live="polite"]');
    fireEvent.change(message, { target: { value: "Hello there" } });
    expect(screen.getByText("11 / 1,000 characters")).toBeInTheDocument();
    expect(live).toHaveTextContent("");
    fireEvent.change(message, { target: { value: "a".repeat(950) } });
    expect(screen.getByText("950 / 1,000 characters")).toBeInTheDocument();
    expect(live).toHaveTextContent("50 characters left");
  });

  it("loads Turnstile only after the visitor focuses the form", () => {
    render(
      <>
        <h2 id="t">Quote</h2>
        <LeadForm source="/" labelledBy="t" turnstileSiteKey="site-key" />
      </>,
    );
    expect(document.querySelector('script[src*="turnstile"]')).toBeNull();
    fireEvent.focus(screen.getByLabelText("Name"));
    expect(document.querySelector('script[src*="turnstile"]')).not.toBeNull();
  });
});

describe("messageLength", () => {
  it("counts a line break as one character, like maxlength and the server", () => {
    expect(messageLength("a\r\nb")).toBe(3);
    expect(messageLength("a\nb")).toBe(3);
    expect(messageLength("a\rb")).toBe(3);
  });
});

describe("Turnstile", () => {
  it("renders the widget once the script has loaded, and only once", () => {
    const renderWidget = vi.fn();
    const { rerender } = render(<Turnstile siteKey="k" active={false} />);
    expect(document.querySelector("script")).toBeNull();

    rerender(<Turnstile siteKey="k" active />);
    const script = document.querySelector("script") ?? document.createElement("script");
    expect(script.src).toContain("challenges.cloudflare.com/turnstile/v0/api.js");
    fireEvent.load(script); // script loaded but API missing: nothing to render
    vi.stubGlobal("turnstile", { render: renderWidget });
    fireEvent.load(script);
    fireEvent.load(script);
    expect(renderWidget).toHaveBeenCalledOnce();
    expect(renderWidget.mock.calls[0]?.[1]).toEqual({ sitekey: "k" });
  });

  it("reuses a script another form already added, and an API that is already there", () => {
    render(<Turnstile siteKey="a" active />);
    render(<Turnstile siteKey="b" active />);
    expect(document.querySelectorAll("script")).toHaveLength(1);

    const renderWidget = vi.fn();
    vi.stubGlobal("turnstile", { render: renderWidget });
    render(<Turnstile siteKey="c" active />);
    expect(renderWidget).toHaveBeenCalledWith(expect.any(HTMLElement), { sitekey: "c" });
  });
});

describe("InView", () => {
  it("flips data-inview as its content enters and leaves the screen", () => {
    const { instances, emit } = stubObserver();
    render(
      <InView className="flow">
        <p>Steps</p>
      </InView>,
    );
    const box = screen.getByText("Steps").parentElement ?? document.body;
    expect(box).toHaveAttribute("data-inview", "false");
    expect(instances[0]?.targets).toEqual([box]);
    emit(0, [{ target: box, isIntersecting: true }]);
    expect(box).toHaveAttribute("data-inview", "true");
    emit(0, [{ target: box, isIntersecting: false }]);
    expect(box).toHaveAttribute("data-inview", "false");
  });

  it("stays in its final state when IntersectionObserver is missing", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(
      <InView>
        <p>Steps</p>
      </InView>,
    );
    expect(screen.getByText("Steps").parentElement).toHaveAttribute("data-inview", "false");
  });
});

describe("MobileCtaBar", () => {
  it("shows only while no hero or quote section is on screen", () => {
    const { emit } = stubObserver();
    const { container } = render(
      <>
        <section data-cta-zone>Hero</section>
        <MobileCtaBar />
      </>,
    );
    const zone = screen.getByText("Hero");
    const bar = container.querySelector("div.fixed") ?? document.body;
    expect(bar).not.toBeVisible();
    emit(0, [{ target: zone, isIntersecting: true }]);
    expect(bar).not.toBeVisible();
    emit(0, [{ target: zone, isIntersecting: false }]);
    expect(bar).toBeVisible();
    expect(screen.getByRole("link", { name: "Get a quote" })).toHaveAttribute("href", "#quote");
    expect(screen.getByRole("link", { name: "Book a free call" })).toHaveAttribute(
      "href",
      "https://cal.com/nayab-gull/strategy-call",
    );
  });

  it("stays hidden when IntersectionObserver is missing", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<MobileCtaBar />);
    expect(container.querySelector("div.fixed")).not.toBeVisible();
  });
});

describe("ContactPage", () => {
  it("shows the email card only when a real address is set", () => {
    const { rerender } = render(<ContactPage content={contact} email={null} />);
    expect(screen.queryByRole("heading", { name: "Email" })).toBeNull();
    expect(screen.queryByRole("link", { name: /@/ })).toBeNull();

    rerender(<ContactPage content={contact} email="hello@example.com" />);
    expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute(
      "href",
      "mailto:hello@example.com",
    );
  });
});
