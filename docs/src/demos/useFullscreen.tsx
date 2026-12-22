import { useRef } from "react";
import { useFullscreen } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Pill, Readout } from "../components/demo";

/** A slide you can present fullscreen; press Escape or the button to leave. */
export default function UseFullscreenDemo() {
  const ref = useRef<HTMLElement>(null);
  const { isFullscreen, supported, toggle } = useFullscreen(ref);

  return (
    <div className="demo-stack">
      <div className="demo-row demo-wide">
        <Panel ref={ref} title="Q3 results">
          <p>Revenue is up 24% on last quarter.</p>
          <div className="demo-row demo-row--end">
            <Readout label="View">
              <Pill tone={isFullscreen ? "info" : "neutral"}>
                {isFullscreen ? "Fullscreen" : "Windowed"}
              </Pill>
            </Readout>
            {supported ? (
              <Button variant="primary" onClick={() => void toggle()}>
                {isFullscreen ? "Exit fullscreen" : "Present fullscreen"}
              </Button>
            ) : (
              <p>This browser can&apos;t show this slide fullscreen.</p>
            )}
          </div>
        </Panel>
      </div>
      <Hint>Press Escape or the button to leave fullscreen.</Hint>
    </div>
  );
}
