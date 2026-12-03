import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Surface } from ".";

describe("Surface", () => {
  it("is a group named by its label", async () => {
    const screen = await render(
      <Surface label="Spotlight card">
        <p>Move your mouse here</p>
      </Surface>,
    );

    const surface = screen.getByRole("group", { name: "Spotlight card" });
    await expect.element(surface.getByText("Move your mouse here")).toBeVisible();
  });
});
