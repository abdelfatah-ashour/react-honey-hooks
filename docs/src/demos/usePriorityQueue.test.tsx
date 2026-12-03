import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePriorityQueue";

describe("usePriorityQueue demo", () => {
  it("starts the most urgent task first, and the older of two equal ones", async () => {
    const screen = await render(<Demo />);
    const tasks = screen.getByRole("list", { name: "Tasks" });
    const doing = screen.getByRole("status", { name: "Working on" });
    // Each task reads as its title followed by its priority's label.
    await expect.element(tasks).toHaveTextContent("Fix login bugHighReply to emailLow");
    await expect.element(doing).toHaveTextContent("Nothing yet");

    await userEvent.fill(screen.getByRole("textbox", { name: "Task" }), "Deploy hotfix");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Priority" }), "High");
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    await expect
      .element(tasks)
      .toHaveTextContent("Fix login bugHighDeploy hotfixHighReply to emailLow");

    const next = screen.getByRole("button", { name: "Start next task" });
    await userEvent.click(next);
    await expect.element(doing).toHaveTextContent("Fix login bug");
    await userEvent.click(next);
    await expect.element(doing).toHaveTextContent("Deploy hotfix");
    await userEvent.click(next);
    await expect.element(doing).toHaveTextContent("Reply to email");
    await expect.element(next).toBeDisabled();
    await expect.element(screen.getByText("No tasks left")).toBeVisible();
  });
});
