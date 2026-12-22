import { useNow } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";

function Clock({ intervalMs }: { intervalMs: number | null }) {
  const now = useNow(intervalMs);
  return <time>{now ? now.toISOString() : "no time"}</time>;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Waits until the wall clock is about halfway through a second. */
function waitForHalfSecond() {
  return wait(1500 - (Date.now() % 1000));
}

describe("useNow in a real browser", () => {
  it("ticks on the second even when it mounts halfway through one", async () => {
    await waitForHalfSecond();
    const screen = await render(<Clock intervalMs={1000} />);
    const clock = screen.getByRole("time");
    const text = () => clock.element().textContent;
    const mounted = text();
    expect(new Date(mounted).getMilliseconds()).toBeGreaterThanOrEqual(400);

    await expect.poll(text, { timeout: 2000 }).not.toBe(mounted);

    // Lined up with the second, not 1000 ms after mounting. Measured to the nearest second, so
    // the check doesn't depend on which side of it the browser's timer lands.
    const ms = new Date(text()).getMilliseconds();
    expect(Math.min(ms, 1000 - ms)).toBeLessThan(200);
  });

  it("keeps its date while stopped and catches up as soon as it starts again", async () => {
    const screen = await render(<Clock intervalMs={1000} />);
    const clock = screen.getByRole("time");
    const text = () => clock.element().textContent;

    await screen.rerender(<Clock intervalMs={null} />);
    const stopped = text();
    await wait(1500);
    expect(text()).toBe(stopped);

    await screen.rerender(<Clock intervalMs={1000} />);
    await expect.poll(text, { timeout: 200 }).not.toBe(stopped);
  });
});
