import { useState } from "react";
import { useOfflineQueue } from "react-honey-hooks";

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

  return (
    <div>
      <div className="button-group">
        {menu.map((item) => (
          <button
            key={item}
            type="button"
            className="button button--primary button--sm"
            onClick={() => sales.enqueue({ item })}
          >
            Sell {item}
          </button>
        ))}
      </div>
      <label className="margin-top--sm" style={{ display: "block" }}>
        <input
          type="checkbox"
          checked={serverDown}
          onChange={(event) => {
            setServerDown(event.target.checked);
          }}
        />{" "}
        Make the server fail
      </label>
      <p role="status" className="margin-top--sm">
        {sales.status === "idle" && "All sales synced"}
        {sales.status === "sending" && "Syncing…"}
        {sales.status === "paused" && `${String(sales.items.length)} waiting to sync`}
      </p>
      {sales.error && sales.status !== "idle" && (
        <div role="alert" className="alert alert--warning">
          {sales.error.message}.{" "}
          <button type="button" className="button button--link" onClick={sales.flush}>
            Retry now
          </button>
        </div>
      )}
      <ul aria-label="Waiting">
        {sales.items.map((sale) => (
          <li key={sale.id}>{sale.payload.item}</li>
        ))}
      </ul>
      <p>Synced: {synced.length === 0 ? "nothing yet" : synced.join(", ")}</p>
      <p>Go offline in your browser's dev tools, and sales wait until you're back.</p>
    </div>
  );
}
