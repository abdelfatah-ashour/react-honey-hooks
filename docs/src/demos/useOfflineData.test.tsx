import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useOfflineData";

afterEach(() => {
  localStorage.clear();
});

describe("useOfflineData demo", () => {
  it("loads the menu, then keeps showing it as a saved copy when a refresh fails", async () => {
    const screen = await render(<Demo />);
    await expect.element(screen.getByText(/^Today's special: /)).toBeVisible();
    await expect.element(screen.getByText("Showing a saved copy")).not.toBeInTheDocument();

    await screen.getByRole("checkbox", { name: "Make the server fail" }).click();
    await screen.getByRole("button", { name: "Refresh menu" }).click();

    await expect.element(screen.getByText("The menu server is not responding")).toBeVisible();
    await expect.element(screen.getByText("Showing a saved copy")).toBeVisible();
    await expect.element(screen.getByText(/^Today's special: /)).toBeVisible();

    await screen.getByRole("checkbox", { name: "Make the server fail" }).click();
    await screen.getByRole("button", { name: "Refresh menu" }).click();
    await expect.element(screen.getByText("Showing a saved copy")).not.toBeInTheDocument();
    await expect.element(screen.getByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the saved menu straight away after a remount", async () => {
    const first = await render(<Demo />);
    await expect.element(first.getByText(/^Today's special: /)).toBeVisible();
    await first.unmount();

    const second = await render(<Demo />);
    await expect.element(second.getByText(/^Today's special: /)).toBeVisible();
    await expect.element(second.getByRole("button", { name: "Refreshing…" })).toBeVisible();
  });
});
