"use client";

import { useId } from "react";
import fieldStyles from "./Field.module.css";

export { fieldStyles };

export type FieldProps = { id: string; name: string; "aria-invalid"?: boolean; "aria-describedby"?: string };

/**
 * Label above, the field (rendered by `children`, which receives the ids and aria props), an
 * optional hint and the error under it, both named by aria-describedby.
 */
export function Field({
  name,
  label,
  hint,
  error,
  className,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (p: FieldProps) => React.ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const describedBy = [hint && hintId, error && errId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`${fieldStyles.field} ${className ?? ""}`}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      {children({ id, name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && (
        <p id={hintId} className={fieldStyles.hint}>
          {hint}
        </p>
      )}
      {error && <FieldError id={errId}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className={fieldStyles.error}>
      {children}
    </p>
  );
}
