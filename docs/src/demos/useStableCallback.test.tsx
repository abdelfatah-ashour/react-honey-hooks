import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useStableCallback";

describe("useStableCallback demo", () => {
  it("keeps the memoised button from re-rendering as you type, yet sends the latest text", async () => {
    const screen = await render(<Demo />);
    const message = screen.getByRole("textbox", { name: "Message" });
    const renders = screen.getByRole("status", { name: "Button renders" });
    const sent = screen.getByRole("status", { name: "Last sent" });
    await expect.element(renders).toHaveTextContent("1");
    await expect.element(sent).toHaveTextContent("Nothing yet");

    await userEvent.type(message, "Hello");
    await expect.element(message).toHaveValue("Hello");
    await expect.element(renders).toHaveTextContent("1");

    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    await expect.element(sent).toHaveTextContent("Hello");

    await userEvent.type(message, " there");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    await expect.element(sent).toHaveTextContent("Hello there");
    await expect.element(renders).toHaveTextContent("1");
  });
});
