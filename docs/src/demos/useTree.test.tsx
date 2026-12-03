import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useTree";

describe("useTree demo", () => {
  it("adds a file inside the selected folder, moves it to the top level and deletes it", async () => {
    const screen = await render(<Demo />);
    const selected = screen.getByRole("status", { name: "Selected" });
    await expect.element(selected).toHaveTextContent("src/components");
    await expect
      .element(screen.getByRole("button", { name: "components" }))
      .toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: "New file inside" }));
    await userEvent.click(screen.getByRole("button", { name: "new-1.ts" }));
    await expect.element(selected).toHaveTextContent("src/components/new-1.ts");

    await userEvent.click(screen.getByRole("button", { name: "Move to top level" }));
    await expect.element(selected).toHaveTextContent("new-1.ts");

    await userEvent.click(screen.getByRole("button", { name: "src", exact: true }));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await expect.element(selected).toHaveTextContent("Nothing");
    await expect.element(screen.getByRole("button", { name: "index.ts" })).not.toBeInTheDocument();
    await expect.element(screen.getByRole("button", { name: "new-1.ts" })).toBeVisible();
    await expect.element(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
  });
});
