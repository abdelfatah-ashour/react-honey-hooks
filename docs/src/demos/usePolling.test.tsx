import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePolling";

describe("usePolling demo", () => {
  it("checks the order as soon as it shows", async () => {
    const screen = await render(<Demo />);

    await expect.element(screen.getByRole("status", { name: "Order" })).toHaveTextContent("Placed");
    await expect.element(screen.getByRole("status", { name: "Checks" })).toHaveTextContent("1");
  });

  it("keeps checking, so the order moves on by itself", async () => {
    const screen = await render(<Demo />);
    const order = screen.getByRole("status", { name: "Order" });
    await expect.element(order).toHaveTextContent("Placed");

    await expect.element(order, { timeout: 3000 }).toHaveTextContent("Packed");
    await expect.element(order, { timeout: 3000 }).toHaveTextContent("Shipped");
  });

  it("stops checking while paused, and starts again on Resume", async () => {
    const screen = await render(<Demo />);
    const checks = screen.getByRole("status", { name: "Checks" });
    await expect.element(checks).toHaveTextContent("1");

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    const pausedAt = checks.element().textContent;
    // Longer than the time between checks, so another check would have shown by now.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    expect(checks.element().textContent).toBe(pausedAt);

    await userEvent.click(screen.getByRole("button", { name: "Resume" }));
    await expect
      .poll(() => Number(checks.element().textContent), { timeout: 3000 })
      .toBeGreaterThan(Number(pausedAt));
  });

  it("checks at once on Refresh, even while paused", async () => {
    const screen = await render(<Demo />);
    const checks = screen.getByRole("status", { name: "Checks" });
    await expect.element(checks).toHaveTextContent("1");
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));

    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));

    await expect.element(checks).toHaveTextContent("2");
    await expect.element(screen.getByRole("status", { name: "Order" })).toHaveTextContent("Packed");
  });

  it("keeps the last answer while the server is down, and clears the error once it is back", async () => {
    const screen = await render(<Demo />);
    const order = screen.getByRole("status", { name: "Order" });
    await expect.element(order).toHaveTextContent("Placed");
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    const serverDown = screen.getByRole("checkbox", { name: "Server down" });

    await userEvent.click(serverDown);
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("Couldn't check: the tracking server is down.");
    await expect.element(order).toHaveTextContent("Placed");

    await userEvent.click(serverDown);
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await expect.element(order).toHaveTextContent("Packed");
    await expect.element(screen.getByRole("alert")).not.toBeInTheDocument();
  });
});
