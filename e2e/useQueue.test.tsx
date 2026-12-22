import { useState } from "react";
import { useQueue } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

function Line() {
  const { items, enqueue, dequeue } = useQueue<string>();
  const [served, setServed] = useState<string[]>([]);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          enqueue("Ann", "Bob");
        }}
      >
        Join
      </button>
      <button
        type="button"
        onClick={() => {
          // Two calls in one click return two people.
          const first = dequeue();
          const second = dequeue();
          setServed([first, second].map(String));
        }}
      >
        Serve two
      </button>
      <p>Waiting: {items.join(",") || "nobody"}</p>
      <p>Served: {served.join(",")}</p>
    </>
  );
}

describe("useQueue in a real browser", () => {
  it("serves people in the order they joined, two per click", async () => {
    const screen = await render(<Line />);

    await userEvent.click(screen.getByRole("button", { name: "Join" }));
    await userEvent.click(screen.getByRole("button", { name: "Join" }));
    await expect.element(screen.getByText("Waiting: Ann,Bob,Ann,Bob")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Serve two" }));
    await expect.element(screen.getByText("Served: Ann,Bob")).toBeVisible();
    await expect.element(screen.getByText("Waiting: Ann,Bob")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Serve two" }));
    await userEvent.click(screen.getByRole("button", { name: "Serve two" }));
    await expect.element(screen.getByText("Served: undefined,undefined")).toBeVisible();
    await expect.element(screen.getByText("Waiting: nobody")).toBeVisible();
  });
});
