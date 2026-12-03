import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useMutationObserver";

describe("useMutationObserver demo", () => {
  it("counts messages the widget adds outside React, until they're read", async () => {
    const screen = await render(<Demo />);
    const unread = screen.getByRole("status", { name: "Unread messages" });
    const receive = screen.getByRole("button", { name: "Receive a message" });
    const markAsRead = screen.getByRole("button", { name: "Mark as read" });
    await expect.element(unread).toHaveTextContent("0");
    await expect.element(markAsRead).toBeDisabled();

    await userEvent.click(receive);
    await expect.element(unread).toHaveTextContent("1");
    await userEvent.click(receive);
    await expect.element(unread).toHaveTextContent("2");
    await expect
      .element(
        screen.getByRole("log", { name: "Support chat" }).getByText("Message 2 from support"),
      )
      .toBeVisible();

    await userEvent.click(markAsRead);
    await expect.element(unread).toHaveTextContent("0");
    await expect.element(markAsRead).toBeDisabled();
  });
});
