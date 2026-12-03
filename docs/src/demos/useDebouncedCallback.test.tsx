import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useDebouncedCallback";

describe("useDebouncedCallback demo", () => {
  it("autosaves the note once typing pauses", async () => {
    const screen = await render(<Demo />);
    const saved = screen.getByRole("status", { name: "Last saved" });
    await expect.element(saved).toHaveTextContent("Nothing yet");
    await expect.element(screen.getByText("All changes saved")).toBeVisible();

    await userEvent.type(screen.getByRole("textbox", { name: "Note" }), "Buy milk");
    // Straight after typing, the save is still waiting for a pause.
    expect(screen.getByText("Unsaved changes").query()).not.toBeNull();
    expect(saved.element().textContent).toBe("Nothing yet");

    await expect.element(saved, { timeout: 3000 }).toHaveTextContent("Buy milk");
    await expect.element(screen.getByText("All changes saved")).toBeVisible();
  });

  it("saves straight away with Save now", async () => {
    const screen = await render(<Demo />);
    const saved = screen.getByRole("status", { name: "Last saved" });

    await userEvent.type(screen.getByRole("textbox", { name: "Note" }), "Call Sam");
    await userEvent.click(screen.getByRole("button", { name: "Save now" }));

    expect(saved.element().textContent).toBe("Call Sam");
    expect(screen.getByText("All changes saved").query()).not.toBeNull();
  });
});
