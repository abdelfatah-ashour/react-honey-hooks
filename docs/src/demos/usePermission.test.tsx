import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePermission";

describe("usePermission demo", () => {
  it("shows the browser's answer for a permission, and unsupported for one it doesn't know", async () => {
    const screen = await render(<Demo />);
    const state = screen.getByRole("status", { name: "State" });
    await expect.element(state).toMatchTextContent(/^(granted|denied|prompt)$/);

    await userEvent.fill(screen.getByRole("combobox", { name: "Permission" }), "not-a-permission");

    await expect.element(state).toHaveTextContent("unsupported");
    await expect
      .element(screen.getByText("This browser doesn't know that permission."))
      .toBeVisible();
  });
});
