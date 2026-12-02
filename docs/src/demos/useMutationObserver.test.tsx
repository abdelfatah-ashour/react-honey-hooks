import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useMutationObserver";

describe("useMutationObserver demo", () => {
  it("counts messages the widget adds outside React, until they're read", async () => {
    const screen = await render(<Demo />);
    const unread = screen.getByRole("status");
    const receive = screen.getByRole("button", { name: "Receive a message" });
    await expect.element(unread).toHaveTextContent("0 new messages");

    await userEvent.click(receive);
    await expect.element(unread).toHaveTextContent("1 new message");
    await userEvent.click(receive);
    await expect.element(unread).toHaveTextContent("2 new messages");
    await expect.element(screen.getByText("Message 2 from support")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Mark as read" }));
    await expect.element(unread).toHaveTextContent("0 new messages");
  });
});
