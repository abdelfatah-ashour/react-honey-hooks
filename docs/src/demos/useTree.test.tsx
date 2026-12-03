import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useTree";

describe("useTree demo", () => {
  it("adds a file inside the selected folder, moves it to the top level and deletes it", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status");
    await expect.element(status).toHaveTextContent("Selected: src/components");

    await userEvent.click(screen.getByRole("button", { name: "New file inside" }));
    await userEvent.click(screen.getByRole("button", { name: "new-1.ts" }));
    await expect.element(status).toHaveTextContent("Selected: src/components/new-1.ts");

    await userEvent.click(screen.getByRole("button", { name: "Move to top level" }));
    await expect.element(status).toHaveTextContent("Selected: new-1.ts");

    await userEvent.click(screen.getByRole("button", { name: "src", exact: true }));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await expect.element(status).toHaveTextContent("Nothing selected");
    await expect.element(screen.getByRole("button", { name: "index.ts" })).not.toBeInTheDocument();
    await expect.element(screen.getByRole("button", { name: "new-1.ts" })).toBeVisible();
  });
});
