import { useState } from "react";
import { useNow } from "@luffyts/react-honey-hooks";
import { Button, Pill, Readout } from "../components/demo";

/** A clock that ticks on the second, and can be paused. */
export default function UseNowDemo() {
  const [running, setRunning] = useState(true);
  const now = useNow(running ? 1000 : null);

  return (
    <div className="demo-stack">
      {/* `null` on the server and while hydrating, so both render the placeholder. */}
      <Readout label="Local time" role="timer">
        {now ? now.toLocaleTimeString() : "--:--:--"}
      </Readout>
      <div className="demo-row">
        <Button
          onClick={() => {
            setRunning((r) => !r);
          }}
        >
          {running ? "Pause" : "Resume"}
        </Button>
        <Pill tone={running ? "success" : "neutral"}>{running ? "Live" : "Paused"}</Pill>
      </div>
    </div>
  );
}
