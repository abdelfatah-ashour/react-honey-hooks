import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePriorityQueue";

describe("usePriorityQueue demo", () => {
  it("starts the most urgent task first, and the older of two equal ones", async () => {
    const screen = await render(<Demo />);
    const tasks = screen.getByRole("list", { name: "Tasks" });
    const status = screen.getByRole("status");
    await expect.element(tasks).toHaveTextContent("Fix login bug (High)Reply to email (Low)");

    await userEvent.fill(screen.getByRole("textbox", { name: "Task" }), "Deploy hotfix");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Priority" }), "High");
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    await expect
      .element(tasks)
      .toHaveTextContent("Fix login bug (High)Deploy hotfix (High)Reply to email (Low)");

    const next = screen.getByRole("button", { name: "Start next task" });
    await userEvent.click(next);
    await expect.element(status).toHaveTextContent("Working on: Fix login bug");
    await userEvent.click(next);
    await expect.element(status).toHaveTextContent("Working on: Deploy hotfix");
    await userEvent.click(next);
    await expect.element(status).toHaveTextContent("Working on: Reply to email");
    await expect.element(next).toBeDisabled();
  });
});
