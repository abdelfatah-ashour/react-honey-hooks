import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useLatest";

describe("useLatest demo", () => {
  it("sends the message as it reads when the delay ends, not as it read on the click", async () => {
    const screen = await render(<Demo />);
    const message = screen.getByRole("textbox", { name: "Message" });
    const status = screen.getByRole("status");

    await userEvent.fill(message, "On my way");
    await userEvent.click(screen.getByRole("button", { name: "Send in 2 seconds" }));
    await expect.element(status).toHaveTextContent("Sending soon… keep editing.");
    await userEvent.fill(message, "On my way, 5 minutes late");

    await expect
      .element(status, { timeout: 5000 })
      .toHaveTextContent("Sent: On my way, 5 minutes late");
  });
});
