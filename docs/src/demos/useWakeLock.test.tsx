import { describe, expect, it } from "vitest";
import { commands, server, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useWakeLock";

const hasWakeLock = "wakeLock" in navigator;

describe("useWakeLock demo", () => {
  // First, before the next test grants the permission: headless Chromium refuses wake locks
  // without it, even after a click, while Firefox and WebKit allow them after a click.
  it.runIf(hasWakeLock && server.browser === "chromium")(
    "shows the browser's refusal",
    async () => {
      const screen = await render(<Demo />);
      const toggle = screen.getByRole("checkbox", { name: "Keep the screen on while cooking" });

      await userEvent.click(toggle);

      await expect.element(screen.getByRole("alert")).toMatchTextContent(/NotAllowedError/);
      await expect
        .element(screen.getByRole("status", { name: "Screen" }))
        .toHaveTextContent("May sleep");
      await expect.element(toggle).not.toBeChecked();
    },
  );

  it.runIf(hasWakeLock)("keeps the screen on while the box is ticked", async () => {
    // Only Chromium knows this permission; asking another browser breaks its later grants.
    if (server.browser === "chromium") {
      expect(await commands.grantPermission("screen-wake-lock")).toBe(true);
    }
    const screen = await render(<Demo />);
    const toggle = screen.getByRole("checkbox", { name: "Keep the screen on while cooking" });
    const state = screen.getByRole("status", { name: "Screen" });
    await expect.element(state).toHaveTextContent("May sleep");

    await userEvent.click(toggle);
    await expect.element(state).toHaveTextContent("Stays on");
    await expect.element(toggle).toBeChecked();
    expect(screen.getByRole("alert").query()).toBeNull();

    await userEvent.click(toggle);
    await expect.element(state).toHaveTextContent("May sleep");
    await expect.element(toggle).not.toBeChecked();
  });

  it.skipIf(hasWakeLock)("says so in a browser that can't keep the screen on", async () => {
    const screen = await render(<Demo />);

    await expect.element(screen.getByText("This browser can't keep the screen on.")).toBeVisible();
    expect(screen.getByRole("checkbox").query()).toBeNull();
  });
});
