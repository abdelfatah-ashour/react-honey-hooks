import { beforeAll, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useGeolocation";

beforeAll(async () => {
  expect(await commands.grantPermission("geolocation")).toBe(true);
});

describe("useGeolocation demo", () => {
  it("asks for the position only on a click, then shows it", async () => {
    await commands.setGeolocation(30.0444, 31.2357);
    const screen = await render(<Demo />);
    await expect
      .element(screen.getByRole("status", { name: "Your location" }))
      .toHaveTextContent("Not asked yet");

    await userEvent.click(screen.getByRole("button", { name: "Show my location" }));

    await expect
      .element(screen.getByRole("status", { name: "Your location" }))
      .toHaveTextContent("30.0444, 31.2357");
  });
});
