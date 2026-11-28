import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import Demo from "./useDraft";

afterEach(async () => {
  // Unmount first: unmounting saves pending drafts, which must not leak into the next test.
  await cleanup();
  localStorage.clear();
});

describe("useDraft demo", () => {
  it("restores an unsent ticket after a remount, and discards it on request", async () => {
    const first = await render(<Demo />);
    await userEvent.type(first.getByRole("textbox", { name: "Subject" }), "Printer jam");
    await expect.element(first.getByText(/^Draft saved at /)).toBeVisible();
    await first.unmount();

    const second = await render(<Demo />);
    await expect
      .element(second.getByRole("textbox", { name: "Subject" }))
      .toHaveValue("Printer jam");
    await expect.element(second.getByRole("status")).toBeVisible();

    await second.getByRole("button", { name: "Discard it" }).click();
    await expect.element(second.getByRole("textbox", { name: "Subject" })).toHaveValue("");
    await expect.element(second.getByText("Draft not saved")).toBeVisible();
  });

  it("clears the draft once the ticket is sent", async () => {
    const screen = await render(<Demo />);
    await userEvent.type(screen.getByRole("textbox", { name: "Subject" }), "VPN down");
    await userEvent.type(screen.getByRole("textbox", { name: "Details" }), "Since 9am");

    await screen.getByRole("button", { name: "Send ticket" }).click();

    await expect.element(screen.getByText("Sent “VPN down”.")).toBeVisible();
    await expect.element(screen.getByRole("textbox", { name: "Subject" })).toHaveValue("");
    await expect.element(screen.getByRole("textbox", { name: "Details" })).toHaveValue("");
  });
});
