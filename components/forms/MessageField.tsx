"use client";

import { useState } from "react";

import { MESSAGE_MAX, MESSAGE_MIN } from "@/lib/leads/fields.ts";

import { TextAreaField } from "./Field.tsx";

/** Screen readers hear the count only near the limit, never on every key press. */
const ANNOUNCE_BELOW = 100;

const format = (n: number): string => n.toLocaleString("en-US");

/** Line breaks count as one character, the same as `maxlength` and the server (lib/leads/schema.ts). */
export const messageLength = (value: string): number => value.replace(/\r\n?/g, "\n").length;

/**
 * The message box with a live "n / 1,000" counter. The browser enforces the limits too
 * (`minlength`, `maxlength`), and the server checks them again with Zod.
 */
export function MessageField({
  id,
  error,
  defaultValue = "",
  className,
}: {
  id: string;
  error?: string;
  defaultValue?: string;
  className?: string;
}) {
  const [length, setLength] = useState(() => messageLength(defaultValue));
  const left = MESSAGE_MAX - length;
  const counterId = `${id}-count`;
  return (
    <TextAreaField
      id={id}
      name="message"
      label="Your message"
      hint={`at least ${MESSAGE_MIN} characters`}
      error={error}
      defaultValue={defaultValue}
      required
      minLength={MESSAGE_MIN}
      maxLength={MESSAGE_MAX}
      describedById={counterId}
      onChange={(event) => {
        setLength(messageLength(event.target.value));
      }}
      className={className}
      footer={
        <>
          {/* A live status, not a sentence of copy, so not a <p>. */}
          <span id={counterId} className="mt-1.5 block text-right text-small text-text-muted">
            {format(length)} / {format(MESSAGE_MAX)} characters
          </span>
          <p aria-live="polite" className="sr-only">
            {left <= ANNOUNCE_BELOW ? `${format(left)} characters left` : ""}
          </p>
        </>
      }
    />
  );
}
