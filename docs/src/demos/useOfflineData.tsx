import { useState } from "react";
import { useOfflineData } from "@luffyts/react-honey-hooks";
import { Button, Hint, Pill, Readout } from "../components/demo";

interface Menu {
  special: string;
  fetchedAt: string;
}

const specials = ["Pistachio croissant", "Cold brew tonic", "Cardamom bun", "Iced matcha"];

/** A café menu that keeps showing its last copy while the server or the network is down. */
export default function UseOfflineDataDemo() {
  const [serverDown, setServerDown] = useState(false);
  const menu = useOfflineData<Menu>("demo-cafe-menu", async (signal) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    signal.throwIfAborted();
    if (serverDown) throw new Error("The menu server is not responding");
    return {
      special: specials[Math.floor(Math.random() * specials.length)] ?? "Espresso",
      fetchedAt: new Date().toLocaleTimeString(),
    };
  });

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Readout label="Today's special">
          {menu.data
            ? menu.data.special
            : menu.status === "fetching"
              ? "Loading the menu…"
              : "No menu saved yet"}
        </Readout>
        {menu.data && <Readout label="Menu from">{menu.data.fetchedAt}</Readout>}
      </div>
      {menu.data && (
        <Pill tone={menu.isStale ? "warning" : "success"}>
          {menu.isStale ? "Showing a saved copy" : "Up to date"}
        </Pill>
      )}
      {menu.error && (
        <div role="alert" className="demo-callout">
          <p>{menu.error.message}</p>
        </div>
      )}
      <div className="demo-row">
        <Button variant="primary" disabled={menu.status === "fetching"} onClick={menu.refresh}>
          {menu.status === "fetching" ? "Refreshing…" : "Refresh menu"}
        </Button>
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
      </div>
      <Hint>
        Reload the page, or go offline in your browser's dev tools: the saved menu still shows.
      </Hint>
    </div>
  );
}
