import type { InputHTMLAttributes, ReactNode } from "react";
import { inputClass } from "@/components/AuthCard";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  error?: string;
  /** Shown at the right of the label. */
  aside?: ReactNode;
};

/** Labelled text field of the account forms, with its error below. */
export default function AuthField({ name, label, error, aside, ...input }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
        {aside}
      </div>
      <input id={name} name={name} className={inputClass} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} {...input} />
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
