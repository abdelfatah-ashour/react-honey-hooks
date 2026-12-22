import { useState } from "react";
import { useInterval } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

/** A stopwatch that ticks every tenth of a second while running. */
export default function UseIntervalDemo() {
  const [tenths, setTenths] = useState(0);
  const [running, setRunning] = useState(false);

  useInterval(
    () => {
      setTenths((t) => t + 1);
    },
    running ? 100 : null,
  );

  return (
    <div className="demo-stack">
      <Readout label="Stopwatch" role="timer">
        {(tenths / 10).toFixed(1)} s
      </Readout>
      <div className="demo-row">
        <Button
          variant="primary"
          onClick={() => {
            setRunning((r) => !r);
          }}
        >
          {running ? "Stop" : "Start"}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setTenths(0);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
