import { useState } from "react";
import { useOfflineData, useOnlineStatus } from "@luffyts/react-honey-hooks";
import { afterEach, describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";

/** A price list that goes up by one on every successful fetch, which is a real request. */
function createPriceServer() {
  let version = 0;
  return async (signal: AbortSignal) => {
    // The test page's own address, which the test server always serves.
    const response = await fetch(location.href, { method: "HEAD", cache: "no-store", signal });
    if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
    version += 1;
    return { version };
  };
}

function PriceList({
  fetcher,
}: {
  fetcher: (signal: AbortSignal) => Promise<{ version: number }>;
}) {
  const online = useOnlineStatus();
  const prices = useOfflineData("e2e-prices", fetcher);
  // What the first render showed, kept because other test files cut and restore the shared
  // browser's network too, so a moment such as "offline with a saved copy" can be brief.
  const [firstRender] = useState(
    () =>
      `${prices.data ? `version ${String(prices.data.version)}` : "none"}, ${prices.isStale ? "stale" : "fresh"}`,
  );
  return (
    <div>
      <p>{online ? "Online" : "Offline"}</p>
      <p>Prices: {prices.data ? `version ${String(prices.data.version)}` : "none"}</p>
      <p>Status: {prices.status}</p>
      <p>{prices.isStale ? "Saved copy" : "Up to date"}</p>
      <p>First render: {firstRender}</p>
    </div>
  );
}

afterEach(() => {
  localStorage.clear();
});

describe("useOfflineData in a real browser", () => {
  it("fetches on mount, shows the saved copy after a remount offline, and refetches on reconnect", async () => {
    const fetcher = createPriceServer();
    const first = await render(<PriceList fetcher={fetcher} />);
    await expect.element(first.getByText("Prices: version 1")).toBeVisible();
    await expect.element(first.getByText("Status: success")).toBeVisible();
    await expect.element(first.getByText("Up to date")).toBeVisible();

    void commands.goOfflineFor(1500);
    await expect.element(first.getByText("Offline")).toBeVisible();
    await first.unmount();

    const second = await render(<PriceList fetcher={fetcher} />);
    await expect.element(second.getByText("First render: version 1, stale")).toBeVisible();

    await expect.element(second.getByText("Prices: version 2"), { timeout: 8000 }).toBeVisible();
    await expect.element(second.getByText("Up to date")).toBeVisible();
  });
});
