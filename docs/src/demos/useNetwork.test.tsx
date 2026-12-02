import { describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useNetwork";

describe("useNetwork demo", () => {
  it("shows the connection dropping and coming back, and when it last changed", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status");
    const since = screen.getByTestId("since");
    await expect.element(status).toHaveTextContent("Online");
    await expect.element(since).toHaveTextContent("No change since you opened this page");

    void commands.goOfflineFor(1500);
    await expect.element(status).toHaveTextContent("Offline");
    await expect.element(since).toMatchTextContent(/^Changed at \d{1,2}:\d{2}:\d{2}/);

    await expect.element(status, { timeout: 5000 }).toHaveTextContent("Online");
  });
});
