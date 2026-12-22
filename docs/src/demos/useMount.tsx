import { useState } from "react";
import { useMount } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Readout } from "../components/demo";

const TIPS = ["Press / to search.", "Drag cards to reorder them.", "Press ? for shortcuts."];

/** A tips widget that logs a view once each time it appears, however often it re-renders. */
function TipsWidget({ onView }: { onView: () => void }) {
  const [tip, setTip] = useState(0);
  useMount(onView);

  return (
    <Panel title={`Tip ${String(tip + 1)} of ${String(TIPS.length)}`}>
      <p>{TIPS[tip]}</p>
      <div className="demo-row">
        <Button
          disabled={tip === TIPS.length - 1}
          onClick={() => {
            setTip(tip + 1);
          }}
        >
          Next tip
        </Button>
      </div>
    </Panel>
  );
}

/** Show and hide the widget to count its mounts; moving between tips re-renders it. */
export default function UseMountDemo() {
  const [shown, setShown] = useState(false);
  const [views, setViews] = useState(0);

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Button
          variant="primary"
          onClick={() => {
            setShown(!shown);
          }}
        >
          {shown ? "Hide widget" : "Show widget"}
        </Button>
        <Readout label="Times mounted">{views}</Readout>
      </div>
      {shown && (
        <div className="demo-wide">
          <TipsWidget
            onView={() => {
              setViews((count) => count + 1);
            }}
          />
        </div>
      )}
      <Hint>Moving to the next tip re-renders the widget without mounting it again.</Hint>
    </div>
  );
}
