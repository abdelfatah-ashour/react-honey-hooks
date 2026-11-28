import { describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useOnReconnect";

describe("useOnReconnect demo", () => {
  it("logs a re-sync with the outage length when the connection comes back", async () => {
    const screen = await render(<Demo />);
    await expect.element(screen.getByRole("status")).toHaveTextContent("No reconnections yet.");

    void commands.goOfflineFor(1500);

    const log = screen.getByRole("list", { name: "Sync log" });
    await expect.element(log, { timeout: 5000 }).toBeVisible();
    await expect.element(log.getByText(/^Re-synced prices after \d+\.\ds offline$/)).toBeVisible();
  });
});
