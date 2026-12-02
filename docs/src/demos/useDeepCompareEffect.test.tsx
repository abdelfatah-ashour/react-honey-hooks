import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useDeepCompareEffect";

describe("useDeepCompareEffect demo", () => {
  it("searches once on mount, and not again when a render rebuilds the same filters", async () => {
    const screen = await render(<Demo />);
    const searches = screen.getByRole("status");
    await expect.element(searches).toHaveTextContent("Searches run: 1 (red, size M)");

    const rerender = screen.getByRole("button", { name: /Re-render/ });
    await userEvent.click(rerender);
    await userEvent.click(rerender);
    await expect.element(rerender).toHaveTextContent("Re-render (2 so far)");
    await expect.element(searches).toHaveTextContent("Searches run: 1 (red, size M)");
  });

  it("searches again each time a filter's value changes", async () => {
    const screen = await render(<Demo />);
    const searches = screen.getByRole("status");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Color" }), "blue");
    await expect.element(searches).toHaveTextContent("Searches run: 2 (blue, size M)");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Size" }), "L");
    await expect.element(searches).toHaveTextContent("Searches run: 3 (blue, size L)");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Color" }), "red");
    await expect.element(searches).toHaveTextContent("Searches run: 4 (red, size L)");
  });
});
