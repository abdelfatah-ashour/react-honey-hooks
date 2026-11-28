import { useState } from "react";
import { useOnReconnect } from "react-honey-hooks";

/** A point-of-sale screen that re-syncs its price list each time the connection comes back. */
export default function UseOnReconnectDemo() {
  const [syncs, setSyncs] = useState<string[]>([]);

  useOnReconnect((offlineMs) => {
    const seconds = (offlineMs / 1000).toFixed(1);
    setSyncs((previous) => [`Re-synced prices after ${seconds}s offline`, ...previous]);
  });

  return (
    <div>
      <p>Turn off your Wi-Fi, or go offline in your browser's dev tools, then come back.</p>
      {syncs.length === 0 ? (
        <p role="status">No reconnections yet.</p>
      ) : (
        <ul aria-label="Sync log">
          {syncs.map((sync, index) => (
            <li key={syncs.length - index}>{sync}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
