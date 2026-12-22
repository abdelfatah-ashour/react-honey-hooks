import { useState } from "react";
import { useTimeout } from "@luffyts/react-honey-hooks";
import { Button, Hint } from "../components/demo";

/** A toast that hides itself a second after it appears. */
function Toast({ onHide }: { onHide: () => void }) {
  useTimeout(onHide, 1000);

  return (
    <p role="status" className="demo-callout">
      Changes saved
    </p>
  );
}

export default function UseTimeoutDemo() {
  // Each save gets a new key, so a fresh toast starts its own timer.
  const [toastKey, setToastKey] = useState<number | null>(null);

  return (
    <div className="demo-stack">
      <Button
        variant="primary"
        onClick={() => {
          setToastKey((key) => (key ?? 0) + 1);
        }}
      >
        Save
      </Button>
      {toastKey !== null && (
        <Toast
          key={toastKey}
          onHide={() => {
            setToastKey(null);
          }}
        />
      )}
      <Hint>The toast hides itself a second after it appears.</Hint>
    </div>
  );
}
