import { afterEach, describe, expect, it } from "vitest";
import { commands, server } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useScreenOrientation";

afterEach(async () => {
  if (server.browser === "chromium") await commands.resetScreenOrientation();
});

describe("useScreenOrientation demo", () => {
  // Playwright's desktop browsers report a landscape screen at 0° whatever the viewport.
  it("shows the screen's orientation type and angle", async () => {
    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("status", { name: "Type" }))
      .toHaveTextContent("landscape-primary");
    await expect.element(screen.getByRole("status", { name: "Angle" })).toHaveTextContent("0°");
    await expect.element(screen.getByText("Landscape")).toBeVisible();
  });

  // Only Chromium can turn the screen in a test (see e2e/useScreenOrientation.test.tsx).
  it.runIf(server.browser === "chromium")("updates as the screen turns", async () => {
    const screen = await render(<Demo />);
    await expect.element(screen.getByText("Landscape")).toBeVisible();

    await commands.rotateScreen("portrait-secondary", 180);

    await expect
      .element(screen.getByRole("status", { name: "Type" }))
      .toHaveTextContent("portrait-secondary");
    await expect.element(screen.getByRole("status", { name: "Angle" })).toHaveTextContent("180°");
    await expect.element(screen.getByText("Portrait")).toBeVisible();
  });
});
