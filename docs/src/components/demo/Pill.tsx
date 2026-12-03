import type { ReactNode } from "react";

interface PillProps {
  /** The pill's colour: `success` for a good state, `danger` for a bad one. */
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
  children: ReactNode;
}

/** A short state label, such as Online or Away, coloured by how good the state is. */
export function Pill({ tone = "neutral", children }: PillProps) {
  return <span className={`demo-pill demo-pill--${tone}`}>{children}</span>;
}
