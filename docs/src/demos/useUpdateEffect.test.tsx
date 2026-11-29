import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useUpdateEffect";

describe("useUpdateEffect demo", () => {
  it("skips the initial render and updates the preview after editing", async () => {
    const screen = await render(<Demo />);

    const nameInput = screen.getByRole("textbox", {
      name: "Your name",
    });
    const preview = screen.getByRole("status");

    // Initial render: effect should be skipped.
    await expect.element(preview).toHaveTextContent("Hello, Alex!");
    await expect
      .element(screen.getByText("No edits yet. The effect was skipped on the first render."))
      .toBeVisible();

    // Edit the name using a real browser event.
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Atmika");

    // The effect should now run.
    await expect.element(preview).toHaveTextContent("Hello, Atmika!");
    await expect.element(screen.getByText("Preview updated after your edit.")).toBeVisible();
  });
});
