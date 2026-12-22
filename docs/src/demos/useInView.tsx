import { useRef } from "react";
import { useInView } from "@luffyts/react-honey-hooks";
import { Pill, Readout, Surface } from "../components/demo";

/** A picture that fades in as it scrolls into view, and out again as it leaves. */
export default function UseInViewDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.5 });

  return (
    <div className="demo-stack">
      <Readout label="Picture">
        <Pill tone={inView ? "success" : "neutral"}>{inView ? "In view" : "Out of view"}</Pill>
      </Readout>
      <Surface label="Scrolling area" active={inView} className="demo-scroll">
        <p className="demo-scroll__spacer">Scroll down to see the picture.</p>
        <div
          ref={ref}
          role="img"
          aria-label="A sunset over the hills"
          className={`demo-sunset${inView ? " demo-sunset--shown" : ""}`}
        />
      </Surface>
    </div>
  );
}
