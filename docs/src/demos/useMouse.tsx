import { useRef } from "react";
import { useMouse } from "@luffyts/react-honey-hooks";
import { Hint, Readout, Surface } from "../components/demo";

/** A card with a spotlight that follows the mouse while it is over the card. */
export default function UseMouseDemo() {
  const cardRef = useRef<HTMLDivElement>(null);
  const spot = useMouse(cardRef)?.element;
  const inside =
    spot !== undefined &&
    spot !== null &&
    spot.x >= 0 &&
    spot.y >= 0 &&
    spot.x <= spot.width &&
    spot.y <= spot.height;
  const x = inside ? Math.round(spot.x) : 0;
  const y = inside ? Math.round(spot.y) : 0;

  return (
    <div className="demo-stack">
      <Surface
        ref={cardRef}
        label="Spotlight card"
        active={inside}
        className="demo-spotlight"
        style={{ "--spot-x": `${String(x)}px`, "--spot-y": `${String(y)}px` }}
      >
        <Readout label="Pointer">
          {inside ? `x ${String(x)}, y ${String(y)}` : "Outside the card"}
        </Readout>
      </Surface>
      <Hint>Move your mouse over the card.</Hint>
    </div>
  );
}
