import { useState } from "react";
import { useOnReconnect } from "@luffyts/react-honey-hooks";
import { Hint, List, Readout } from "../components/demo";

/** A point-of-sale screen that re-syncs its price list each time the connection comes back. */
export default function UseOnReconnectDemo() {
  const [syncs, setSyncs] = useState<string[]>([]);

  useOnReconnect((offlineMs) => {
    const seconds = (offlineMs / 1000).toFixed(1);
    setSyncs((previous) => [`Re-synced prices after ${seconds}s offline`, ...previous]);
  });

  return (
    <div className="demo-stack">
      <Readout label="Reconnections">{syncs.length}</Readout>
      <List label="Sync log" empty="No reconnections yet.">
        {syncs.map((sync, index) => (
          <li key={syncs.length - index}>{sync}</li>
        ))}
      </List>
      <Hint>Turn off your Wi-Fi, or go offline in your browser's dev tools, then come back.</Hint>
    </div>
  );
}
