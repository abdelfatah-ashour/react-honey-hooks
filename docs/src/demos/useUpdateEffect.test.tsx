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
    const changes = screen.getByRole("status", { name: "Changes" });
    const log = screen.getByRole("list", { name: "Change log" });

    await expect.element(changes).toHaveTextContent("0");
    await expect
      .element(screen.getByText("No changes yet. The effect was skipped on the first render."))
      .toBeVisible();
    await expect.element(log).not.toBeInTheDocument();

    await userEvent.clear(nameInput);

    await expect.element(changes).toHaveTextContent("1");
    await expect.element(log.getByText("Name changed to stranger", { exact: true })).toBeVisible();

    await userEvent.type(nameInput, "Atmika");

    await expect.element(log.getByText("Name changed to Atmika", { exact: true })).toBeVisible();
    // The log shows the five latest changes, newest first.
    await expect.element(changes).toHaveTextContent("7");
    expect(log.getByRole("listitem").all()).toHaveLength(5);
    await expect
      .element(log.getByRole("listitem").first())
      .toHaveTextContent("Name changed to Atmika");

    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Atharva");

    await expect.element(log.getByText("Name changed to Atharva", { exact: true })).toBeVisible();
  });
});
