import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useNow";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("useNow demo", () => {
  it("shows a ticking clock that pauses and resumes", async () => {
    const screen = await render(<Demo />);
    const timer = screen.getByRole("timer", { name: "Local time" });
    const text = () => timer.element().textContent;
    const first = text();
    expect(first).not.toBe("--:--:--");
    await expect.element(screen.getByText("Live")).toBeVisible();

    await expect.poll(text, { timeout: 2000 }).not.toBe(first);

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    const paused = text();
    await expect.element(screen.getByText("Paused")).toBeVisible();
    await wait(1500);
    expect(text()).toBe(paused);

    await userEvent.click(screen.getByRole("button", { name: "Resume" }));
    await expect.poll(text, { timeout: 500 }).not.toBe(paused);
  });
});
