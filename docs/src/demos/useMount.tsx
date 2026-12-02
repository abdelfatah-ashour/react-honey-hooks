import { useState } from "react";
import { useMount } from "react-honey-hooks";

const TIPS = ["Press / to search.", "Drag cards to reorder them.", "Press ? for shortcuts."];

/** A tips widget that logs a view once each time it appears, however often it re-renders. */
function TipsWidget({ onView }: { onView: () => void }) {
  const [tip, setTip] = useState(0);
  useMount(onView);

  return (
    <div className="alert alert--info margin-top--sm">
      <p>
        <strong>
          Tip {tip + 1} of {TIPS.length}
        </strong>
        : {TIPS[tip]}
      </p>
      <button
        type="button"
        className="button button--secondary button--sm"
        disabled={tip === TIPS.length - 1}
        onClick={() => {
          setTip(tip + 1);
        }}
      >
        Next tip
      </button>
    </div>
  );
}

/** Show and hide the widget to count its mounts; moving between tips re-renders it. */
export default function UseMountDemo() {
  const [shown, setShown] = useState(false);
  const [views, setViews] = useState(0);

  return (
    <div>
      <button
        type="button"
        className="button button--primary button--sm"
        onClick={() => {
          setShown(!shown);
        }}
      >
        {shown ? "Hide widget" : "Show widget"}
      </button>
      <p role="status" className="margin-top--sm">
        Mounted {views} {views === 1 ? "time" : "times"}
      </p>
      {shown && (
        <TipsWidget
          onView={() => {
            setViews((count) => count + 1);
          }}
        />
      )}
    </div>
  );
}
