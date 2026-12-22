import { useEffect, useRef, useState } from "react";
import { useOfflineQueue, useOnlineStatus, type SendContext } from "@luffyts/react-honey-hooks";
import { afterEach, describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";

interface Sale {
  receipt: number;
}

/** Sends a sale with a real request, so it fails while the browser is offline. */
function useSender(sent: string[]) {
  return async (sale: Sale, { signal }: SendContext) => {
    // The test page's own address, which the test server always serves.
    const response = await fetch(location.href, { method: "HEAD", cache: "no-store", signal });
    if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
    sent.push(`#${String(sale.receipt)}`);
  };
}

const options = { retry: { delayMs: 200 } };

function Till({ sent, label }: { sent: string[]; label: string }) {
  const queue = useOfflineQueue<Sale>("e2e-sales", useSender(sent), options);
  return (
    <p>
      {label}: {queue.items.length} waiting
    </p>
  );
}

/**
 * Records `salesWhenOffline` sales as soon as the page sees it is offline. The page does it
 * itself, because in Chromium going offline also cuts the test runner's clicks off until the
 * network is back.
 */
function Shop({
  sent,
  salesWhenOffline,
  tills = 1,
}: {
  sent: string[];
  salesWhenOffline: number;
  tills?: number;
}) {
  const online = useOnlineStatus();
  const queue = useOfflineQueue<Sale>("e2e-sales", useSender(sent), options);
  const recorded = useRef(false);
  const [peak, setPeak] = useState(0);

  useEffect(() => {
    if (online || recorded.current) return;
    recorded.current = true;
    for (let receipt = 1; receipt <= salesWhenOffline; receipt++) queue.enqueue({ receipt });
  }, [online, queue, salesWhenOffline]);

  const waiting = queue.items.length;
  if (waiting > peak) setPeak(waiting);

  return (
    <div>
      <p>{online ? "Online" : "Offline"}</p>
      <p>Status: {queue.status}</p>
      <p>Waiting: {waiting}</p>
      <p>Most waiting: {peak}</p>
      {Array.from({ length: tills - 1 }, (_, index) => (
        <Till key={index} sent={sent} label={`Till ${String(index + 2)}`} />
      ))}
    </div>
  );
}

afterEach(() => {
  localStorage.clear();
});

describe("useOfflineQueue in a real browser", () => {
  it("holds sales recorded offline and sends them in order once the network is back", async () => {
    const sent: string[] = [];
    const screen = await render(<Shop sent={sent} salesWhenOffline={2} />);
    await expect.element(screen.getByText("Online")).toBeVisible();

    void commands.goOfflineFor(1500);

    await expect.element(screen.getByText("Most waiting: 2")).toBeVisible();
    await expect.element(screen.getByText("Waiting: 0"), { timeout: 8000 }).toBeVisible();
    await expect.element(screen.getByText("Status: idle")).toBeVisible();
    expect(sent).toEqual(["#1", "#2"]);
  });

  it("keeps sales across a remount and sends them once the network is back", async () => {
    const sent: string[] = [];
    const first = await render(<Shop sent={sent} salesWhenOffline={1} />);
    void commands.goOfflineFor(1500);
    await expect.element(first.getByText("Waiting: 1")).toBeVisible();
    expect(sent).toEqual([]);
    await first.unmount();

    const second = await render(<Shop sent={sent} salesWhenOffline={0} />);
    await expect.element(second.getByText("Most waiting: 1")).toBeVisible();
    await expect.element(second.getByText("Waiting: 0"), { timeout: 8000 }).toBeVisible();
    expect(sent).toEqual(["#1"]);
  });

  it("sends each sale once when two queues in the page share a key", async () => {
    const sent: string[] = [];
    const screen = await render(<Shop sent={sent} salesWhenOffline={2} tills={2} />);
    void commands.goOfflineFor(1500);
    await expect.element(screen.getByText("Most waiting: 2")).toBeVisible();

    await expect.element(screen.getByText("Till 2: 0 waiting"), { timeout: 8000 }).toBeVisible();
    await expect.element(screen.getByText("Waiting: 0")).toBeVisible();
    expect(sent).toEqual(["#1", "#2"]);
  });
});
