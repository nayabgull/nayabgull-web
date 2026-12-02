import type { ChangeEvent, ReactNode } from "react";

import { CheckIcon } from "@/components/ui/icons.tsx";

const CONTROL =
  "mt-1.5 block min-h-12 w-full rounded-md border border-border-strong bg-bg-raised px-3.5 py-2.5 text-text placeholder:text-text-muted aria-invalid:border-danger";

export interface FieldProps {
  id: string;
  name: string;
  label: string;
  /** Shown after the label, for example "optional". */
  hint?: string;
  error?: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
}

function Shell({
  id,
  label,
  hint,
  error,
  className = "",
  children,
}: Pick<FieldProps, "id" | "label" | "hint" | "error" | "className"> & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-small font-semibold">
        {label}
        {hint ? <span className="font-normal text-text-muted"> ({hint})</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-small font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** The error first (it matters most), then any extra description such as a character counter. */
const describedBy = (id: string, error?: string, extra?: string): string | undefined =>
  [error ? `${id}-error` : undefined, extra].filter(Boolean).join(" ") || undefined;

export function TextField({
  type = "text",
  autoComplete,
  inputMode,
  ...field
}: FieldProps & {
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel";
}) {
  return (
    <Shell {...field}>
      <input
        id={field.id}
        name={field.name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required={field.required}
        defaultValue={field.defaultValue}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={describedBy(field.id, field.error)}
        className={CONTROL}
      />
    </Shell>
  );
}

export function SelectField({
  options,
  placeholder,
  ...field
}: FieldProps & {
  options: readonly { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <Shell {...field}>
      <select
        id={field.id}
        name={field.name}
        required={field.required}
        defaultValue={field.defaultValue ?? ""}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={describedBy(field.id, field.error)}
        className={CONTROL}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}

export function TextAreaField({
  rows = 3,
  minLength,
  maxLength,
  describedById,
  onChange,
  footer,
  ...field
}: FieldProps & {
  rows?: number;
  minLength?: number;
  maxLength?: number;
  /** Id of extra help text (for example a character counter) read after the error. */
  describedById?: string;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Rendered right under the control, before the error (for example a character counter). */
  footer?: ReactNode;
}) {
  return (
    <Shell {...field}>
      <textarea
        id={field.id}
        name={field.name}
        rows={rows}
        required={field.required}
        minLength={minLength}
        maxLength={maxLength}
        defaultValue={field.defaultValue}
        onChange={onChange}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={describedBy(field.id, field.error, describedById)}
        className={CONTROL}
      />
      {footer}
    </Shell>
  );
}

/**
 * A checkbox with its label and any trailing text (links stay outside the <label>, so a click on
 * them never toggles the box). The real input covers a 44 × 44 px tap target; the visible 20 px box
 * is drawn next to it and follows its checked, invalid and focus states.
 */
export function CheckboxField({
  id,
  name,
  label,
  after,
  error,
  checked,
  required,
  className = "",
}: {
  id: string;
  name: string;
  label: string;
  /** Text after the label, outside it (for example links to the legal pages). */
  after?: ReactNode;
  error?: string;
  /** Initial state, used to refill the form after a server error. */
  checked?: boolean;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-start gap-2">
        <span className="relative grid size-11 shrink-0 place-items-center">
          <input
            id={id}
            name={name}
            type="checkbox"
            required={required}
            defaultChecked={checked}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, error)}
            className="peer absolute inset-0 m-0 size-11 cursor-pointer opacity-0"
          />
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-sm border-2 border-text-muted bg-bg-raised text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-aria-invalid:border-danger"
          >
            <CheckIcon className="size-4" />
          </span>
        </span>
        <p className="pt-2.5 text-small">
          <label htmlFor={id} className="cursor-pointer">
            {label}
          </label>
          {after ? <> {after}</> : null}
        </p>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 ml-13 text-small font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
