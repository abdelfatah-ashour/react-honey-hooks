import { useScreenOrientation } from "@luffyts/react-honey-hooks";
import { afterEach, describe, expect, it } from "vitest";
import { commands, server } from "vitest/browser";
import { render } from "vitest-browser-react";

function Orientation() {
  const { type, angle } = useScreenOrientation();
  return (
    <p>
      Orientation: {type} at {angle}°
    </p>
  );
}

afterEach(async () => {
  if (server.browser === "chromium") await commands.resetScreenOrientation();
});

describe("useScreenOrientation in a real browser", () => {
  // Playwright's desktop browsers report a landscape screen at 0° whatever the viewport, which
  // the default server value (portrait-primary) can't be mistaken for.
  it("shows the orientation the browser reports", async () => {
    const screen = await render(<Orientation />);

    await expect.element(screen.getByText("Orientation: landscape-primary at 0°")).toBeVisible();
  });

  // Only Chromium can turn the screen in a test: Playwright sets the orientation only for
  // mobile contexts, and resizing the viewport leaves it unchanged in all three browsers, so
  // `rotateScreen` uses the DevTools protocol, which Firefox and WebKit don't have.
  it.runIf(server.browser === "chromium")("follows the screen as it turns", async () => {
    const screen = await render(<Orientation />);
    await expect.element(screen.getByText("Orientation: landscape-primary at 0°")).toBeVisible();

    await commands.rotateScreen("portrait-primary", 0);
    await expect.element(screen.getByText("Orientation: portrait-primary at 0°")).toBeVisible();

    await commands.rotateScreen("landscape-secondary", 270);
    await expect
      .element(screen.getByText("Orientation: landscape-secondary at 270°"))
      .toBeVisible();
  });
});
