import { useState } from "react";
import { useInterval, useTimeout } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

function Ticker() {
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(true);
  useInterval(
    () => {
      setTicks((t) => t + 1);
    },
    running ? 50 : null,
  );

  return (
    <>
      <p>
        Ticks: <output>{ticks}</output>
      </p>
      <button
        type="button"
        onClick={() => {
          setRunning(false);
        }}
      >
        Pause
      </button>
    </>
  );
}

function Toast() {
  const [visible, setVisible] = useState(true);
  useTimeout(() => {
    setVisible(false);
  }, 300);

  return visible ? <p role="status">Saved</p> : <p>Toast dismissed</p>;
}

describe("useInterval and useTimeout in a real browser", () => {
  it("ticks repeatedly until paused, then stops", async () => {
    const screen = await render(<Ticker />);
    const ticks = () => Number(screen.getByRole("status").element().textContent);
    // Wait for a lower bound, not an exact count: the count moves every 50 ms, and a locator
    // re-checks only every 500 ms after its first few tries, so it can skip past any one value.
    await expect.poll(ticks).toBeGreaterThanOrEqual(3);

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    const pausedAt = ticks();
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(ticks()).toBe(pausedAt);
  });

  it("dismisses a toast once after the delay", async () => {
    const screen = await render(<Toast />);
    await expect.element(screen.getByRole("status")).toHaveTextContent("Saved");

    await expect.element(screen.getByText("Toast dismissed")).toBeVisible();
  });
});
