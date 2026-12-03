import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
// The box's width is set through a CSS custom property, which the site's stylesheet reads.
import "../css/custom.css";
import Demo from "./useElementSize";

describe("useElementSize demo", () => {
  it("shows the box's size as it grows to its widest and shrinks back", async () => {
    const screen = await render(<Demo />);
    const box = screen.getByRole("group", { name: "Resizable box" });
    const size = box.getByRole("status", { name: "Size" });
    const grow = screen.getByRole("button", { name: "Wider" });
    await expect.element(size).toHaveTextContent("240 × 96 px");

    await userEvent.click(grow);
    await expect.element(size).toHaveTextContent("360 × 96 px");
    await expect.element(grow).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Narrower" }));
    await expect.element(size).toHaveTextContent("240 × 96 px");
    await expect.element(grow).toBeEnabled();
  });
});
