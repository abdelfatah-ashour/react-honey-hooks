import { useState } from "react";
import { usePriorityQueue } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

function Patients() {
  const [highestFirst, setHighestFirst] = useState(false);
  const { items, push, pop } = usePriorityQueue(
    (a: number, b: number) => (highestFirst ? b - a : a - b),
    [3, 1],
  );
  const [seen, setSeen] = useState<number[]>([]);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          push(2, 1);
        }}
      >
        Arrive
      </button>
      <button
        type="button"
        onClick={() => {
          setHighestFirst(!highestFirst);
        }}
      >
        Flip order
      </button>
      <button
        type="button"
        onClick={() => {
          const next = pop();
          if (next !== undefined) setSeen([...seen, next]);
        }}
      >
        See next
      </button>
      <p>Waiting: {items.join(",") || "none"}</p>
      <p>Seen: {seen.join(",")}</p>
    </>
  );
}

describe("usePriorityQueue in a real browser", () => {
  it("sees the first by the current order, which can flip between clicks", async () => {
    const screen = await render(<Patients />);
    await expect.element(screen.getByText("Waiting: 1,3")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Arrive" }));
    await expect.element(screen.getByText("Waiting: 1,1,2,3")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "See next" }));
    await userEvent.click(screen.getByRole("button", { name: "Flip order" }));
    await expect.element(screen.getByText("Waiting: 3,2,1")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "See next" }));
    await expect.element(screen.getByText("Seen: 1,3")).toBeVisible();
    await expect.element(screen.getByText("Waiting: 2,1")).toBeVisible();
  });
});
