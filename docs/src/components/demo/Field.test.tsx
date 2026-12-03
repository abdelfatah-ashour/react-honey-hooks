import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Field } from ".";

describe("Field", () => {
  it("labels the control it wraps", async () => {
    const screen = await render(
      <Field label="City">
        <input />
      </Field>,
    );

    await expect.element(screen.getByRole("textbox", { name: "City" })).toBeVisible();
  });
});
