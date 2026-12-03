import { type ReactNode, useId } from "react";

interface ReadoutProps {
  /** What the value is, shown small above it and used as its accessible name. */
  label: string;
  /** The value, shown large. Screen readers announce it when it changes. */
  children: ReactNode;
  /** `timer` for a value that counts time, so screen readers don't announce every tick. */
  role?: "status" | "timer";
}

/** The value a demo is about, such as a count or a size, with a label above it. */
export function Readout({ label, children, role = "status" }: ReadoutProps) {
  const labelId = useId();
  return (
    <div className="demo-readout">
      <span id={labelId} className="demo-readout__label">
        {label}
      </span>
      <output role={role} aria-labelledby={labelId} className="demo-readout__value">
        {children}
      </output>
    </div>
  );
}
