
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useUpdateEffect";

describe("useUpdateEffect demo", () => {
  it("skips the initial render and records subsequent name changes", async () => {
    const screen = await render(<Demo />);

    const nameInput = screen.getByRole("textbox", {
      name: "Your name",
    });
    const activityLog = screen.getByRole("status");

    await expect
      .element(activityLog)
      .toHaveTextContent(
        "No changes yet. The effect was skipped on the first render.",
      );

    await userEvent.clear(nameInput);

    await expect
      .element(screen.getByText("Name changed to stranger", { exact: true }))
      .toBeVisible();

    await userEvent.type(nameInput, "Atmika");

    await expect
      .element(screen.getByText("Name changed to Atmika", { exact: true }))
      .toBeVisible();

    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Atharva");

    await expect
      .element(screen.getByText("Name changed to Atharva", { exact: true }))
      .toBeVisible();
  });
});
