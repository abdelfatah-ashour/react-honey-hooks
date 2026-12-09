import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useScript";

describe("useScript demo", () => {
  it("loads the chat widget's script only when asked, then shows what the script set up", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status", { name: "Script" });
    await expect.element(status).toHaveTextContent("idle");
    expect(document.querySelector('script[src^="data:"]')).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Load widget" }));

    await expect.element(status).toHaveTextContent("ready");
    const chat = screen.getByRole("region", { name: "Support chat" });
    await expect.element(chat.getByText("Hi! How can we help with your hooks?")).toBeVisible();
    await expect.element(screen.getByRole("button", { name: "Load widget" })).toBeDisabled();
  });
});
