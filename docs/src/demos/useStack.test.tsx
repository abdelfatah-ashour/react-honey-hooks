import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useStack";

describe("useStack demo", () => {
  it("opens pages on top of each other and goes back one at a time", async () => {
    const screen = await render(<Demo />);
    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    const page = screen.getByRole("status", { name: "Current page" });
    const back = screen.getByRole("button", { name: "Back" });
    await expect.element(page).toHaveTextContent("Home");
    await expect.element(back).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Open Products" }));
    await userEvent.click(screen.getByRole("button", { name: "Open Shoes" }));
    await expect.element(breadcrumb).toHaveTextContent("Home › Products › Shoes");
    await expect.element(page).toHaveTextContent("Shoes");

    await userEvent.click(back);
    await expect.element(breadcrumb).toHaveTextContent("Home › Products");
    await expect.element(page).toHaveTextContent("Products");

    await userEvent.click(screen.getByRole("button", { name: "Open Running" }));
    await userEvent.click(screen.getByRole("button", { name: "Home" }));
    await expect.element(breadcrumb).toHaveTextContent("Home");
    await expect.element(page).toHaveTextContent("Home");
    await expect.element(back).toBeDisabled();
  });
});
