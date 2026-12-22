import { useState } from "react";
import { usePolling } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

const steps = ["Placed", "Packed", "Shipped", "Delivered"] as const;

interface Tracking {
  step: (typeof steps)[number];
  checks: number;
}

/** A pretend tracking server: each answer moves the order on a step, until it is delivered. */
function createServer() {
  let checks = 0;
  return {
    track(signal: AbortSignal, down: boolean): Promise<Tracking> {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          if (down) {
            reject(new Error("the tracking server is down."));
            return;
          }
          checks += 1;
          resolve({ step: steps[checks - 1] ?? "Delivered", checks });
        }, 150);
        signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(new DOMException("The check was cancelled.", "AbortError"));
        });
      });
    },
  };
}

/** An order tracker that polls a pretend server. */
export default function UsePollingDemo() {
  const [server] = useState(createServer);
  const [paused, setPaused] = useState(false);
  const [down, setDown] = useState(false);
  // `null` stops the checks; a number starts them again. The latest `down` is always used.
  const { data, error, refresh } = usePolling(
    (signal) => server.track(signal, down),
    paused ? null : 1000,
  );

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Readout label="Order">{data?.step ?? "Checking…"}</Readout>
        <Readout label="Checks">{data?.checks ?? 0}</Readout>
      </div>
      <div className="demo-row">
        <Button variant="primary" onClick={() => void refresh()}>
          Refresh
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setPaused((value) => !value);
          }}
        >
          {paused ? "Resume" : "Pause"}
        </Button>
        <label className="demo-check">
          <input
            type="checkbox"
            checked={down}
            onChange={(event) => {
              setDown(event.target.checked);
            }}
          />
          Server down
        </label>
      </div>
      {error && (
        <div role="alert" className="demo-callout">
          <p>Couldn&apos;t check: {error.message}</p>
        </div>
      )}
      <Hint>
        It checks every second while this tab is visible and online. Switch tabs and come back: it
        checks again as soon as you return.
      </Hint>
    </div>
  );
}
