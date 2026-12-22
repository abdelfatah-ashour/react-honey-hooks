import { useStack } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

function Plates() {
  const { items, top, push, pop, reset } = useStack(["blue"]);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          push("red", "green");
        }}
      >
        Stack two
      </button>
      <button
        type="button"
        onClick={() => {
          pop();
        }}
      >
        Take one
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
      <p>Plates: {items.join(",") || "none"}</p>
      <p>Top: {String(top)}</p>
    </>
  );
}

describe("useStack in a real browser", () => {
  it("takes the last plate stacked first, and resets to the first plates", async () => {
    const screen = await render(<Plates />);

    await userEvent.click(screen.getByRole("button", { name: "Stack two" }));
    await expect.element(screen.getByText("Top: green")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Take one" }));
    await expect.element(screen.getByText("Plates: blue,red")).toBeVisible();

    for (let index = 0; index < 3; index += 1) {
      await userEvent.click(screen.getByRole("button", { name: "Take one" }));
    }
    await expect.element(screen.getByText("Plates: none")).toBeVisible();
    await expect.element(screen.getByText("Top: undefined")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect.element(screen.getByText("Plates: blue")).toBeVisible();
  });
});
