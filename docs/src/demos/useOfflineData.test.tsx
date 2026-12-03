import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useOfflineData";

afterEach(() => {
  localStorage.clear();
});

const aSpecial = /^(Pistachio croissant|Cold brew tonic|Cardamom bun|Iced matcha)$/;

describe("useOfflineData demo", () => {
  it("loads the menu, then keeps showing it as a saved copy when a refresh fails", async () => {
    const screen = await render(<Demo />);
    const special = screen.getByRole("status", { name: "Today's special" });
    await expect.element(special).toMatchTextContent(aSpecial);
    await expect.element(screen.getByText("Up to date")).toBeVisible();
    await expect.element(screen.getByText("Showing a saved copy")).not.toBeInTheDocument();

    await screen.getByRole("checkbox", { name: "Make the server fail" }).click();
    await screen.getByRole("button", { name: "Refresh menu" }).click();

    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("The menu server is not responding");
    await expect.element(screen.getByText("Showing a saved copy")).toBeVisible();
    await expect.element(special).toMatchTextContent(aSpecial);

    await screen.getByRole("checkbox", { name: "Make the server fail" }).click();
    await screen.getByRole("button", { name: "Refresh menu" }).click();
    await expect.element(screen.getByText("Showing a saved copy")).not.toBeInTheDocument();
    await expect.element(screen.getByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the saved menu straight away after a remount", async () => {
    const first = await render(<Demo />);
    await expect
      .element(first.getByRole("status", { name: "Today's special" }))
      .toMatchTextContent(aSpecial);
    await first.unmount();

    const second = await render(<Demo />);
    await expect
      .element(second.getByRole("status", { name: "Today's special" }))
      .toMatchTextContent(aSpecial);
    await expect.element(second.getByRole("button", { name: "Refreshing…" })).toBeVisible();
  });
});
