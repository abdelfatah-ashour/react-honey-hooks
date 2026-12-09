import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useUnmount";

describe("useUnmount demo", () => {
  it("saves the latest draft when the comment panel closes, and only then", async () => {
    const screen = await render(<Demo />);
    const open = screen.getByRole("button", { name: "Write a comment" });
    const panel = screen.getByRole("region", { name: "Comment" });
    const saved = screen.getByRole("list", { name: "Saved drafts" });
    await expect.element(screen.getByText("No drafts saved yet.")).toBeVisible();

    await userEvent.click(open);
    const draft = panel.getByRole("textbox", { name: "Your comment" });
    await userEvent.type(draft, "Great");
    await userEvent.type(draft, " post");
    await expect.element(draft).toHaveValue("Great post");
    await expect.element(screen.getByText("No drafts saved yet.")).toBeVisible();

    await userEvent.click(panel.getByRole("button", { name: "Close" }));
    await expect.element(panel).not.toBeInTheDocument();
    await expect.element(saved).toHaveTextContent("Draft saved: Great post");

    await userEvent.click(open);
    await userEvent.type(draft, "Thanks!");
    await userEvent.click(panel.getByRole("button", { name: "Close" }));
    await expect.element(saved).toHaveTextContent("Draft saved: Great postDraft saved: Thanks!");
  });
});
