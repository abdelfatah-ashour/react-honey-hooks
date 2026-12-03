import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useGetState";

describe("useGetState demo", () => {
  it("saves the latest count from a key listener added once on mount", async () => {
    const screen = await render(<Demo />);
    const add = screen.getByRole("button", { name: "Add item" });
    const saved = screen.getByRole("status", { name: "Last saved" });
    await expect.element(saved).toHaveTextContent("Nothing yet");

    await userEvent.click(add);
    await userEvent.click(add);
    await userEvent.keyboard("s");
    await expect.element(saved).toHaveTextContent("2 items");

    await userEvent.click(add);
    await userEvent.keyboard("s");
    await expect.element(saved).toHaveTextContent("3 items");
  });
});
