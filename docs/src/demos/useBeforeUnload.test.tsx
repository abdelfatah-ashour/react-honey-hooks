import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useBeforeUnload";

/**
 * The test runs inside a frame it can't navigate away from, so it fires the browser's own
 * `beforeunload` event and checks it was cancelled, which is what makes the browser warn.
 */
function leavingIsBlocked(): boolean {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

describe("useBeforeUnload demo", () => {
  it("warns before leaving only while the comment has unsaved changes", async () => {
    const screen = await render(<Demo />);
    const comment = screen.getByRole("textbox", { name: "Comment" });
    const status = screen.getByRole("status");
    await expect.element(status).toHaveTextContent("No unsaved changes.");
    expect(leavingIsBlocked()).toBe(false);

    await userEvent.type(comment, "Nice post");
    await expect
      .element(status)
      .toHaveTextContent("Unsaved changes: leaving the page will ask you to confirm.");
    expect(leavingIsBlocked()).toBe(true);

    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await expect.element(status).toHaveTextContent("No unsaved changes.");
    expect(leavingIsBlocked()).toBe(false);

    await userEvent.type(comment, "!");
    expect(leavingIsBlocked()).toBe(true);
  });

  it("doesn't warn for a comment of only spaces, or once the comment is cleared", async () => {
    const screen = await render(<Demo />);
    const comment = screen.getByRole("textbox", { name: "Comment" });

    await userEvent.type(comment, "   ");
    expect(leavingIsBlocked()).toBe(false);

    await userEvent.type(comment, "Hi");
    expect(leavingIsBlocked()).toBe(true);

    await userEvent.clear(comment);
    await expect.element(screen.getByRole("status")).toHaveTextContent("No unsaved changes.");
    expect(leavingIsBlocked()).toBe(false);
  });
});
