import type { ReactNode } from "react";

interface FieldProps {
  /** The control's name, shown above it. */
  label: string;
  /** One input, select or textarea. */
  children: ReactNode;
}

/** A form control with its label above it. */
export function Field({ label, children }: FieldProps) {
  return (
    <label className="demo-field">
      <span className="demo-field__label">{label}</span>
      {children}
    </label>
  );
}
