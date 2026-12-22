import { useState } from "react";
import { useRafInterval } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

const SLIDES = ["🌅 Sunrise", "🏔️ Mountains", "🌊 Ocean", "🌌 Night sky"];

/** A slideshow that moves on every 0.7 s while playing, and rests while the tab is hidden. */
export default function UseRafIntervalDemo() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useRafInterval(
    () => {
      setIndex((i) => (i + 1) % SLIDES.length);
    },
    playing ? 700 : null,
  );

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Readout label="Now showing">{SLIDES[index]}</Readout>
        <Readout label="Slide">
          {index + 1} of {SLIDES.length}
        </Readout>
      </div>
      <Button
        variant="primary"
        onClick={() => {
          setPlaying((p) => !p);
        }}
      >
        {playing ? "Pause" : "Play"}
      </Button>
    </div>
  );
}
