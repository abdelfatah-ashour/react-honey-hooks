import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useLatest";

describe("useLatest demo", () => {
  it("sends the message as it reads when the delay ends, not as it read on the click", async () => {
    const screen = await render(<Demo />);
    const message = screen.getByRole("textbox", { name: "Message" });
    const sent = screen.getByRole("status", { name: "Last sent" });
    await expect.element(sent).toHaveTextContent("Nothing yet");
    await expect.element(screen.getByText("Draft")).toBeVisible();

    await userEvent.fill(message, "On my way");
    await userEvent.click(screen.getByRole("button", { name: "Send in 2 seconds" }));
    await expect.element(screen.getByText("Sending soon")).toBeVisible();
    await userEvent.fill(message, "On my way, 5 minutes late");
    await expect.element(sent).toHaveTextContent("Nothing yet");

    await expect.element(sent, { timeout: 5000 }).toHaveTextContent("On my way, 5 minutes late");
    await expect.element(screen.getByText("Sent", { exact: true })).toBeVisible();
  });
});
