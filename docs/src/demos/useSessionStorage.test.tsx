import { beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useSessionStorage";

describe("useSessionStorage demo", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("remembers the checkout step after the demo mounts again, until starting over", async () => {
    const first = await render(<Demo />);
    const firstStep = first.getByRole("status", { name: "Checkout" });
    await expect.element(firstStep).toHaveTextContent("Step 1 of 3: Cart");

    await userEvent.click(first.getByRole("button", { name: "Continue" }));
    await expect.element(firstStep).toHaveTextContent("Step 2 of 3: Shipping");
    await first.unmount();

    const second = await render(<Demo />);
    const step = second.getByRole("status", { name: "Checkout" });
    const next = second.getByRole("button", { name: "Continue" });
    await expect.element(step).toHaveTextContent("Step 2 of 3: Shipping");

    await userEvent.click(next);
    await expect.element(step).toHaveTextContent("Step 3 of 3: Payment");
    await expect.element(next).toBeDisabled();

    await userEvent.click(second.getByRole("button", { name: "Start over" }));
    await expect.element(step).toHaveTextContent("Step 1 of 3: Cart");
    await expect.element(next).toBeEnabled();
  });
});
