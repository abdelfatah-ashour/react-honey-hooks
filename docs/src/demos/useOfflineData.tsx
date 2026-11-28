import { useState } from "react";
import { useOfflineData } from "react-honey-hooks";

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
    <div>
      <p role="status">
        {menu.data
          ? `Today's special: ${menu.data.special} (menu from ${menu.data.fetchedAt})`
          : menu.status === "fetching"
            ? "Loading the menu…"
            : "No menu saved yet"}
      </p>
      {menu.isStale && <p className="badge badge--warning">Showing a saved copy</p>}
      {menu.error && (
        <div role="alert" className="alert alert--warning">
          {menu.error.message}
        </div>
      )}
      <div className="margin-top--sm">
        <button
          type="button"
          className="button button--primary button--sm"
          disabled={menu.status === "fetching"}
          onClick={menu.refresh}
        >
          {menu.status === "fetching" ? "Refreshing…" : "Refresh menu"}
        </button>{" "}
        <label>
          <input
            type="checkbox"
            checked={serverDown}
            onChange={(event) => {
              setServerDown(event.target.checked);
            }}
          />{" "}
          Make the server fail
        </label>
      </div>
      <p className="margin-top--sm">
        Reload the page, or go offline in your browser's dev tools: the saved menu still shows.
      </p>
    </div>
  );
}
