import Link from "next/link";

import { CONSENT_LABEL, SMS_CONSENT_LABEL } from "@/lib/leads/consent.ts";
import { CONSENT_FIELD, SMS_CONSENT_FIELD } from "@/lib/leads/fields.ts";

import { CheckboxField } from "./Field.tsx";

const LegalLinks = () => (
  <>
    See the{" "}
    <Link prefetch={false} href="/privacy-policy" className="text-link whitespace-nowrap">
      Privacy Policy
    </Link>{" "}
    and{" "}
    <Link prefetch={false} href="/terms" className="text-link whitespace-nowrap">
      Terms
    </Link>
    .
  </>
);

/**
 * Contact consent (required) and text-message consent (optional, so texting is never a condition
 * of the request). Both are saved on the lead with the server time.
 */
export function ConsentFields({
  idPrefix,
  errors,
  values,
}: {
  idPrefix: string;
  errors: { consent?: string; smsConsent?: string };
  values: { consent?: string; smsConsent?: string };
}) {
  return (
    <div className="grid gap-1 sm:col-span-2">
      <CheckboxField
        id={`${idPrefix}-${CONSENT_FIELD}`}
        name={CONSENT_FIELD}
        label={CONSENT_LABEL}
        after={<LegalLinks />}
        error={errors.consent}
        checked={values.consent === "on"}
        required
      />
      <CheckboxField
        id={`${idPrefix}-${SMS_CONSENT_FIELD}`}
        name={SMS_CONSENT_FIELD}
        label={SMS_CONSENT_LABEL}
        error={errors.smsConsent}
        checked={values.smsConsent === "on"}
      />
    </div>
  );
}
