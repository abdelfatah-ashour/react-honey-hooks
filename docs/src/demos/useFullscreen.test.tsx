import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useFullscreen";

afterEach(async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
});

describe("useFullscreen demo", () => {
  it("shows the slide fullscreen on a click, and leaves on another", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status", { name: "View" });
    await expect.element(status).toHaveTextContent("Windowed");

    await userEvent.click(screen.getByRole("button", { name: "Present fullscreen" }));
    await expect.element(status).toHaveTextContent("Fullscreen");
    expect(document.fullscreenElement).toBe(
      screen.getByRole("region", { name: "Q3 results" }).element(),
    );

    await userEvent.click(screen.getByRole("button", { name: "Exit fullscreen" }));
    await expect.element(status).toHaveTextContent("Windowed");
    expect(document.fullscreenElement).toBeNull();
  });
});
