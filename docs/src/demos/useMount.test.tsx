import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useMount";

describe("useMount demo", () => {
  it("runs once per mount, not on later renders", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status");
    const toggle = screen.getByRole("button", { name: "Show widget" });
    await expect.element(status).toHaveTextContent("Mounted 0 times");

    await userEvent.click(toggle);
    await expect.element(status).toHaveTextContent("Mounted 1 time");

    await userEvent.click(screen.getByRole("button", { name: "Next tip" }));
    await userEvent.click(screen.getByRole("button", { name: "Next tip" }));
    await expect.element(screen.getByText("Tip 3 of 3")).toBeVisible();
    await expect.element(status).toHaveTextContent("Mounted 1 time");

    await userEvent.click(screen.getByRole("button", { name: "Hide widget" }));
    await userEvent.click(toggle);
    await expect.element(status).toHaveTextContent("Mounted 2 times");
  });
});
