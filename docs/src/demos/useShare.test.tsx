import { beforeAll, describe, expect, it } from "vitest";
import { commands, server, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { hideShare, stubShare } from "../../../e2e/testing/share";
import Demo from "./useShare";

// Headless Chromium refuses clipboard writes unless granted, unlike a real Chrome tab after a
// click. Only Chromium knows these permissions; asking another browser breaks its later grants.
let canRead = false;
beforeAll(async () => {
  if (server.browser !== "chromium") return;
  canRead =
    (await commands.grantPermission("clipboard-read")) &&
    (await commands.grantPermission("clipboard-write"));
});

describe("useShare demo", () => {
  it("shares the recipe through the share sheet", async () => {
    const calls = stubShare("share");
    const screen = await render(<Demo />);
    const recipe = screen.getByRole("region", { name: "Honey lemon tea" });

    await userEvent.click(recipe.getByRole("button", { name: "Share" }));

    await expect.element(recipe.getByRole("button", { name: "Shared!" })).toBeVisible();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.title).toBe("Honey lemon tea");
  });

  it("shows no error when the share sheet is closed", async () => {
    stubShare("cancel");
    const screen = await render(<Demo />);

    await userEvent.click(screen.getByRole("button", { name: "Share" }));

    await expect.element(screen.getByRole("button", { name: "Share" })).toBeVisible();
    expect(screen.getByRole("alert").query()).toBeNull();
  });

  it("falls back to copying the link where the browser can't share", async () => {
    hideShare();
    const screen = await render(<Demo />);

    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));

    await expect.element(screen.getByRole("button", { name: "Link copied!" })).toBeVisible();
    if (canRead) {
      expect(await navigator.clipboard.readText()).toBe(
        "https://abdelfatah-ashour.github.io/react-honey-hooks/",
      );
    }
  });
});
