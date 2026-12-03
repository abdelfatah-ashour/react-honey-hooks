import type { ComponentProps } from "react";

interface SurfaceProps extends Omit<ComponentProps<"div">, "role" | "aria-label"> {
  /** Names the area for screen readers. */
  label: string;
  /** Highlights the area, for example while the pointer is over it or a file is dragged onto it. */
  active?: boolean;
}

/** The area of a demo you act on: hover it, move the mouse over it, drop a file on it. */
export function Surface({ label, active = false, className, ...props }: SurfaceProps) {
  const classes = ["demo-surface", active && "demo-surface--active", className].filter(Boolean);
  return <div {...props} role="group" aria-label={label} className={classes.join(" ")} />;
}
