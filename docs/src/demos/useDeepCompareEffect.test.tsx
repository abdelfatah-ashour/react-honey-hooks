import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useDeepCompareEffect";

describe("useDeepCompareEffect demo", () => {
  it("searches once on mount, and not again when a render rebuilds the same filters", async () => {
    const screen = await render(<Demo />);
    const searches = screen.getByRole("status", { name: "Searches run" });
    const last = screen.getByRole("status", { name: "Last search" });
    const renders = screen.getByRole("status", { name: "Extra renders" });
    await expect.element(searches).toHaveTextContent("1");
    await expect.element(last).toHaveTextContent("red, size M");
    await expect.element(renders).toHaveTextContent("0");

    const rerender = screen.getByRole("button", { name: "Re-render" });
    await userEvent.click(rerender);
    await userEvent.click(rerender);
    await expect.element(renders).toHaveTextContent("2");
    await expect.element(searches).toHaveTextContent("1");
    await expect.element(last).toHaveTextContent("red, size M");
  });

  it("searches again each time a filter's value changes", async () => {
    const screen = await render(<Demo />);
    const searches = screen.getByRole("status", { name: "Searches run" });
    const last = screen.getByRole("status", { name: "Last search" });

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Color" }), "blue");
    await expect.element(searches).toHaveTextContent("2");
    await expect.element(last).toHaveTextContent("blue, size M");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Size" }), "L");
    await expect.element(searches).toHaveTextContent("3");
    await expect.element(last).toHaveTextContent("blue, size L");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Color" }), "red");
    await expect.element(searches).toHaveTextContent("4");
    await expect.element(last).toHaveTextContent("red, size L");
  });
});
