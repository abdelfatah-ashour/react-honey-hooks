import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useLockFn";

describe("useLockFn demo", () => {
  it("places one order however often the button is clicked while placing it", async () => {
    const screen = await render(<Demo />);
    const button = screen.getByRole("button", { name: "Place order" });
    const orders = screen.getByRole("status", { name: "Orders placed" });
    const placing = screen.getByText("Placing order…");
    await expect.element(orders).toHaveTextContent("0");
    await expect.element(placing).not.toBeInTheDocument();

    await userEvent.click(button);
    await userEvent.click(button);
    await userEvent.click(button);
    await expect.element(placing).toBeVisible();
    await expect.element(orders, { timeout: 3000 }).toHaveTextContent("1");
    await expect.element(placing).not.toBeInTheDocument();
    // The extra clicks didn't queue more orders behind the first.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(orders.element().textContent).toBe("1");

    // Once the order is placed, the button works again.
    await userEvent.click(button);
    await expect.element(orders, { timeout: 3000 }).toHaveTextContent("2");
  });
});
