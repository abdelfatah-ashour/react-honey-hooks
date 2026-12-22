import { useState } from "react";
import { useRafTimeout } from "@luffyts/react-honey-hooks";
import { Button, Hint, Pill } from "../components/demo";

/** Waits a second of animation frames, then shows the hint. */
function DelayedHint() {
  const [shown, setShown] = useState(false);
  useRafTimeout(() => {
    setShown(true);
  }, 1000);

  if (!shown) return <Pill tone="warning">Waiting</Pill>;
  return (
    <div className="demo-callout">
      <p>Tip: press / to jump to search.</p>
    </div>
  );
}

/** An onboarding hint that appears after a second of animation frames, paused in hidden tabs. */
export default function UseRafTimeoutDemo() {
  // Each press gets a new key, so a fresh hint starts its own wait.
  const [hintKey, setHintKey] = useState<number | null>(null);

  return (
    <div className="demo-stack">
      <Button
        variant="primary"
        onClick={() => {
          setHintKey((key) => (key ?? 0) + 1);
        }}
      >
        Show hint
      </Button>
      {hintKey !== null && <DelayedHint key={hintKey} />}
      <Hint>
        The hint appears after a second of animation frames. Press again to restart the wait, or
        switch tabs to pause it.
      </Hint>
    </div>
  );
}
