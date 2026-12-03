import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useVisualViewport";

afterEach(async () => {
  await page.viewport(414, 896);
});

describe("useVisualViewport demo", () => {
  it("shows the visible area as the window is resized and back", async () => {
    await page.viewport(414, 896);
    const screen = await render(<Demo />);
    const area = screen.getByRole("status", { name: "Visible area" });
    await expect.element(area).toHaveTextContent("414 × 896 px");
    await expect.element(screen.getByText("Not zoomed")).toBeVisible();
    await expect
      .element(screen.getByRole("status", { name: "Offset" }))
      .toHaveTextContent("0, 0 px");

    await page.viewport(1024, 768);
    await expect.element(area).toHaveTextContent("1024 × 768 px");

    await page.viewport(414, 896);
    await expect.element(area).toHaveTextContent("414 × 896 px");
  });
});
