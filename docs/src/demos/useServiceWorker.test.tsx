import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useServiceWorker";

describe("useServiceWorker demo", () => {
  it("says the page isn't cached for offline use while it has no service worker", async () => {
    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("status", { name: "Offline use" }))
      .toHaveTextContent("Not cached");
    await expect
      .element(
        screen.getByText("This page has no service worker, so it isn't cached for offline use."),
      )
      .toBeVisible();
    await expect.element(screen.getByRole("alert")).not.toBeInTheDocument();
  });
});
