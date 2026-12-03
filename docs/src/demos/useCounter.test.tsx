import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useCounter";

describe("useCounter demo", () => {
  it("keeps the quantity between 1 and 5 and resets it", async () => {
    const screen = await render(<Demo />);
    const quantity = screen.getByRole("status", { name: "Quantity" });
    const more = screen.getByRole("button", { name: "Add one" });
    await expect.element(quantity).toHaveTextContent("1");
    await expect.element(screen.getByRole("button", { name: "Remove one" })).toBeDisabled();

    for (let click = 1; click < 5; click++) await userEvent.click(more);
    await expect.element(quantity).toHaveTextContent("5");
    await expect.element(more).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect.element(quantity).toHaveTextContent("1");
  });
});
