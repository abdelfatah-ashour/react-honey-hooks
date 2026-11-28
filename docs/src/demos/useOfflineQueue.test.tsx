import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useOfflineQueue";

afterEach(() => {
  localStorage.clear();
});

describe("useOfflineQueue demo", () => {
  it("syncs a sale straight away while the server is up", async () => {
    const screen = await render(<Demo />);

    await screen.getByRole("button", { name: "Sell Espresso" }).click();

    await expect.element(screen.getByText("Synced: Espresso")).toBeVisible();
    await expect.element(screen.getByRole("status")).toHaveTextContent("All sales synced");
  });

  it("holds sales while the server fails, in order, and syncs them on retry", async () => {
    const screen = await render(<Demo />);
    await screen.getByRole("checkbox", { name: "Make the server fail" }).click();

    await screen.getByRole("button", { name: "Sell Espresso" }).click();
    await screen.getByRole("button", { name: "Sell Croissant" }).click();

    await expect
      .element(screen.getByRole("alert").getByText(/The server is not responding/))
      .toBeVisible();
    await expect.element(screen.getByRole("status")).toHaveTextContent("2 waiting to sync");
    await expect
      .element(screen.getByRole("list", { name: "Waiting" }))
      .toHaveTextContent("EspressoCroissant");

    await screen.getByRole("checkbox", { name: "Make the server fail" }).click();
    await screen.getByRole("button", { name: "Retry now" }).click();

    await expect.element(screen.getByText("Synced: Espresso, Croissant")).toBeVisible();
    await expect.element(screen.getByRole("status")).toHaveTextContent("All sales synced");
  });
});
