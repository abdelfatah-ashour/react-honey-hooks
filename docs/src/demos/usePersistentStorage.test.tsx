import { describe, expect, it } from "vitest";
import { server } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePersistentStorage";

describe("usePersistentStorage demo", () => {
  it("shows whether offline data is kept and how much storage is used", async () => {
    const screen = await render(<Demo />);

    await expect
      .element(
        screen
          .getByRole("status")
          .getByText(
            /^(Offline data is kept on this device|The browser may clear offline data when space runs low)$/,
          ),
      )
      .toBeVisible();
    await expect.element(screen.getByText(/^Using \d+\.\d MB of \d+\.\d MB$/)).toBeVisible();
  });

  // Firefox asks the user, and the request settles once they answer, which no test can do.
  it.skipIf(server.browser === "firefox")(
    "asks the browser to keep the data, and shows its answer",
    async () => {
      const screen = await render(<Demo />);
      await expect.element(screen.getByText(/^Using /)).toBeVisible();
      const button = screen.getByRole("button", { name: "Keep offline data on this device" });
      if (button.query() === null) return; // Already persistent: nothing to ask.

      await button.click();

      await expect
        .poll(
          () =>
            screen.getByText("Offline data is kept on this device").query() !== null ||
            screen.getByText(/^The browser said no for now/).query() !== null,
        )
        .toBe(true);
    },
  );
});
