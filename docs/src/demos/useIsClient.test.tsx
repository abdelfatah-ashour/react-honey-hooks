import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useIsClient";

describe("useIsClient demo", () => {
  it("shows the browser's time zone, not the server placeholder", async () => {
    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("status", { name: "Your time zone" }))
      .toMatchTextContent(/^\S+$/);
    await expect.element(screen.getByText("Rendered in the browser")).toBeVisible();
    await expect.element(screen.getByText("Checking…")).not.toBeInTheDocument();
    await expect.element(screen.getByText("Server HTML")).not.toBeInTheDocument();
  });
});
