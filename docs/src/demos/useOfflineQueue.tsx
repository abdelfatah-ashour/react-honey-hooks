import { useState } from "react";
import { useOfflineQueue } from "@luffyts/react-honey-hooks";
import { Button, Hint, List, Panel, Pill, Readout } from "../components/demo";

interface Sale {
  item: string;
}

const menu = ["Espresso", "Flat white", "Croissant"];

/** A café till that keeps selling while the server or the network is down. */
export default function UseOfflineQueueDemo() {
  const [serverDown, setServerDown] = useState(false);
  const [synced, setSynced] = useState<string[]>([]);

  const sales = useOfflineQueue<Sale>(
    "demo-cafe-sales",
    async (sale, { signal }) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      signal.throwIfAborted();
      if (serverDown) throw new Error("The server is not responding");
      setSynced((previous) => [...previous, sale.item]);
    },
    { retry: { delayMs: 2000 } },
  );

  const status = {
    idle: { tone: "success", text: "All sales synced" },
    sending: { tone: "info", text: "Syncing…" },
    paused: { tone: "warning", text: `${String(sales.items.length)} waiting to sync` },
  } as const;

  return (
    <div className="demo-stack">
      <div className="demo-row">
        {menu.map((item) => (
          <Button key={item} onClick={() => sales.enqueue({ item })}>
            Sell {item}
          </Button>
        ))}
      </div>
      <label className="demo-check">
        <input
          type="checkbox"
          checked={serverDown}
          onChange={(event) => {
            setServerDown(event.target.checked);
          }}
        />
        Make the server fail
      </label>
      <Readout label="Sync status">
        <Pill tone={status[sales.status].tone}>{status[sales.status].text}</Pill>
      </Readout>
      {sales.error && sales.status !== "idle" && (
        <div role="alert" className="demo-callout demo-row">
          <p>{sales.error.message}.</p>
          <Button variant="outline" onClick={sales.flush}>
            Retry now
          </Button>
        </div>
      )}
      <div className="demo-row demo-wide">
        <Panel title="Waiting">
          <List label="Waiting" empty="Nothing waiting">
            {sales.items.map((sale) => (
              <li key={sale.id}>{sale.payload.item}</li>
            ))}
          </List>
        </Panel>
        <Panel title="Synced">
          <List label="Synced" empty="Nothing synced yet">
            {synced.map((item, index) => (
              // Sales are only ever added to the end, so a sale keeps its place.
              <li key={index}>{item}</li>
            ))}
          </List>
        </Panel>
      </div>
      <Hint>Go offline in your browser's dev tools, and sales wait until you're back.</Hint>
    </div>
  );
}
