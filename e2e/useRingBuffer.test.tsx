import { useEffect, useState } from "react";
import { useRingBuffer } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

function Keys() {
  const [capacity, setCapacity] = useState(3);
  const { items, isFull, push } = useRingBuffer<string>(capacity);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      push(event.key);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [push]);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCapacity(capacity === 3 ? 1 : 3);
        }}
      >
        Toggle capacity
      </button>
      <p>Keys: {items.join("") || "none"}</p>
      <p>{isFull ? "full" : "not full"}</p>
    </>
  );
}

describe("useRingBuffer in a real browser", () => {
  it("keeps the last keys pressed, and drops old ones for good when the capacity shrinks", async () => {
    const screen = await render(<Keys />);

    await userEvent.keyboard("abcd");
    await expect.element(screen.getByText("Keys: bcd")).toBeVisible();
    await expect.element(screen.getByText("full", { exact: true })).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Toggle capacity" }));
    await expect.element(screen.getByText("Keys: d")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Toggle capacity" }));
    await expect.element(screen.getByText("Keys: d")).toBeVisible();
    await expect.element(screen.getByText("not full")).toBeVisible();

    await userEvent.keyboard("ef");
    await expect.element(screen.getByText("Keys: def")).toBeVisible();
  });
});
