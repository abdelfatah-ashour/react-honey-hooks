import { useState } from "react";
import { useNow } from "react-honey-hooks";

/** A clock that ticks on the second, and can be paused. */
export default function UseNowDemo() {
  const [running, setRunning] = useState(true);
  const now = useNow(running ? 1000 : null);

  return (
    <div>
      {/* `null` on the server and while hydrating, so both render the placeholder. */}
      <p role="timer" style={{ fontSize: "2rem", fontVariantNumeric: "tabular-nums" }}>
        {now ? now.toLocaleTimeString() : "--:--:--"}
      </p>
      <button
        type="button"
        className="button button--secondary"
        onClick={() => {
          setRunning((r) => !r);
        }}
      >
        {running ? "Pause" : "Resume"}
      </button>
    </div>
  );
}
