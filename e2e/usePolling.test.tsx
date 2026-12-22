import { useOnlineStatus, usePolling } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

/** A fetch that counts its calls, answering with the count. */
function createTicker() {
  const ticker = {
    calls: 0,
    fetch: () => Promise.resolve(`Tick ${String(++ticker.calls)}`),
  };
  return ticker;
}

function Ticker({
  fetchTick,
  intervalMs,
}: {
  fetchTick: () => Promise<string>;
  intervalMs: number;
}) {
  const { data, refresh } = usePolling(fetchTick, intervalMs);
  const online = useOnlineStatus();
  return (
    <>
      <p>{data ?? "No tick"}</p>
      <p>{online ? "Online" : "Offline"}</p>
      <button type="button" onClick={() => void refresh()}>
        Refresh
      </button>
    </>
  );
}

describe("usePolling in a real browser", () => {
  it("fetches on mount and keeps polling", async () => {
    const ticker = createTicker();
    const screen = await render(<Ticker fetchTick={ticker.fetch} intervalMs={100} />);

    // Each tick shows for only 100 ms, so count the calls rather than look for one tick.
    await expect.element(screen.getByText(/^Tick \d+$/)).toBeVisible();
    await expect.poll(() => ticker.calls).toBeGreaterThanOrEqual(3);
  });

  it("polls at once when Refresh is clicked", async () => {
    const ticker = createTicker();
    const screen = await render(<Ticker fetchTick={ticker.fetch} intervalMs={60_000} />);
    await expect.element(screen.getByText("Tick 1")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));

    await expect.element(screen.getByText("Tick 2")).toBeVisible();
    expect(ticker.calls).toBe(2);
  });

  it("waits while the network is down, and polls again once it is back", async () => {
    const ticker = createTicker();
    const screen = await render(<Ticker fetchTick={ticker.fetch} intervalMs={100} />);
    await expect.poll(() => ticker.calls).toBeGreaterThanOrEqual(2);

    void commands.goOfflineFor(1500);
    await expect.element(screen.getByText("Offline")).toBeVisible();
    const offlineAt = ticker.calls;
    await new Promise((resolve) => setTimeout(resolve, 600));
    // At most one poll that was already due as the network went down.
    expect(ticker.calls).toBeLessThanOrEqual(offlineAt + 1);

    await expect.element(screen.getByText("Online"), { timeout: 5000 }).toBeVisible();
    await expect.poll(() => ticker.calls).toBeGreaterThanOrEqual(offlineAt + 3);
  });
});
