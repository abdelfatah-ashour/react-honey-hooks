import { describe, expect, it } from "vitest";
import { server } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePersistentStorage";

describe("usePersistentStorage demo", () => {
  it("shows whether offline data is kept and how much storage is used", async () => {
    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("status", { name: "Offline data" }))
      .toMatchTextContent(/^(Kept on this device|May be cleared when space runs low)$/);
    await expect
      .element(screen.getByRole("status", { name: "Storage used" }))
      .toMatchTextContent(/^\d+\.\d MB of \d+\.\d MB$/);
  });

  // Firefox asks the user, and the request settles once they answer, which no test can do.
  it.skipIf(server.browser === "firefox")(
    "asks the browser to keep the data, and shows its answer",
    async () => {
      const screen = await render(<Demo />);
      const offlineData = screen.getByRole("status", { name: "Offline data" });
      await expect
        .element(screen.getByRole("status", { name: "Storage used" }))
        .toMatchTextContent(/ MB$/);
      const button = screen.getByRole("button", { name: "Keep offline data on this device" });
      if (button.query() === null) return; // Already persistent: nothing to ask.

      await button.click();

      await expect
        .poll(
          () =>
            offlineData.element().textContent === "Kept on this device" ||
            screen.getByText(/^The browser said no for now/).query() !== null,
        )
        .toBe(true);
    },
  );
});
