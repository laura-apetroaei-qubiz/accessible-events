import { useId } from "react";
import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/**
 * Accessible labelled text input (WCAG 1.3.1 / 4.1.2).
 * - Label is associated via htmlFor/id pair
 * - Error messages are tied to the input with aria-describedby
 */
export function TextField({
  label,
  error,
  className = "",
  id,
  "aria-describedby": describedBy,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id || generatedId;

  return (
    <div className="flex flex-col gap-1">
      {/* A1: real label element associated with input via htmlFor */}
      <label htmlFor={fieldId} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={[describedBy, error ? `${fieldId}-error` : undefined].filter(Boolean).join(" ") || undefined}
        className={`rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 ${className}`}
        {...rest}
      />
      {error && (
        <span
          id={`${fieldId}-error`}
          className="text-xs text-red-500"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
}
