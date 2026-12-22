import { useVisualViewport } from "@luffyts/react-honey-hooks";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

function Viewport() {
  const { width, height, offsetTop, offsetLeft, scale } = useVisualViewport();
  return (
    <p>
      Visible: {width} × {height} at {offsetLeft},{offsetTop}, scale {scale}
    </p>
  );
}

afterEach(async () => {
  await page.viewport(414, 896);
});

// Pinch-zoom can't be driven from a test, so `scale` and the offsets stay at 1 and 0 here; the
// unit tests cover them changing.
describe("useVisualViewport in a real browser", () => {
  it("follows the viewport as it is resized and back", async () => {
    await page.viewport(414, 896);
    const screen = await render(<Viewport />);
    await expect.element(screen.getByText("Visible: 414 × 896 at 0,0, scale 1")).toBeVisible();

    await page.viewport(1024, 768);
    await expect.element(screen.getByText("Visible: 1024 × 768 at 0,0, scale 1")).toBeVisible();

    await page.viewport(414, 896);
    await expect.element(screen.getByText("Visible: 414 × 896 at 0,0, scale 1")).toBeVisible();
  });

  it("keeps a second hook updating after the first unmounts", async () => {
    await page.viewport(414, 896);
    function Both({ showFirst }: { showFirst: boolean }) {
      return (
        <>
          {showFirst && <Viewport />}
          <Viewport />
        </>
      );
    }
    const screen = await render(<Both showFirst />);
    await expect
      .element(screen.getByText("Visible: 414 × 896 at 0,0, scale 1").nth(1))
      .toBeVisible();

    await screen.rerender(<Both showFirst={false} />);
    await page.viewport(1024, 768);

    await expect.element(screen.getByText("Visible: 1024 × 768 at 0,0, scale 1")).toBeVisible();
  });
});
