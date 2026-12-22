import { usePrefersReducedMotion } from "@luffyts/react-honey-hooks";
import { Hint, Readout } from "../components/demo";

/** A sale banner whose delivery truck drives back and forth, and parks while you reduce motion. */
export default function UsePrefersReducedMotionDemo() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <div className="demo-stack">
      <div
        role="marquee"
        aria-label="Sale banner"
        className={`demo-banner${reduceMotion ? "" : " demo-banner--moving"}`}
      >
        <p>Free delivery all weekend</p>
        <div className="demo-banner__road">
          <span aria-hidden="true" className="demo-banner__truck">
            🚚
          </span>
        </div>
      </div>
      <Readout label="Motion">{reduceMotion ? "Reduced" : "Full"}</Readout>
      <Hint>Turn on Reduce motion in your system&apos;s accessibility settings.</Hint>
    </div>
  );
}
