import type { ReactNode } from "react";

/** Tells the reader what to try in the demo, in muted text below it. */
export function Hint({ children }: { children: ReactNode }) {
  return <p className="demo-hint">{children}</p>;
}
