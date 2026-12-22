import { useId, useRef } from "react";
import { useHover } from "@luffyts/react-honey-hooks";
import { Hint, Pill } from "../components/demo";

/** A badge that shows delivery details in a tooltip while the pointer is over it. */
export default function UseHoverDemo() {
  const badgeRef = useRef<HTMLSpanElement>(null);
  const hovered = useHover(badgeRef);
  const tooltipId = useId();

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <span ref={badgeRef} aria-describedby={hovered ? tooltipId : undefined}>
          <Pill tone="success">Free shipping</Pill>
        </span>
        {hovered && (
          <span id={tooltipId} role="tooltip" className="demo-tooltip">
            Arrives in 3–5 business days.
          </span>
        )}
      </div>
      <p>Orders over $50 ship free.</p>
      <Hint>Point at the badge to see when your order arrives.</Hint>
    </div>
  );
}
