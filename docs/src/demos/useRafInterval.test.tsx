import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useRafInterval";

describe("useRafInterval demo", () => {
  it("advances the slideshow only while playing", async () => {
    const screen = await render(<Demo />);
    const slide = screen.getByRole("status", { name: "Now showing" });
    const position = screen.getByRole("status", { name: "Slide" });
    await expect.element(slide).toHaveTextContent("🌅 Sunrise");
    // It waits for Play rather than starting on its own.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(position.element().textContent).toBe("1 of 4");

    await userEvent.click(screen.getByRole("button", { name: "Play" }));
    await expect.element(position, { timeout: 4000 }).toHaveTextContent("3 of 4");

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    const pausedAt = position.element().textContent;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(position.element().textContent).toBe(pausedAt);
    // The slide shown is the one the position names.
    const slides = ["🌅 Sunrise", "🏔️ Mountains", "🌊 Ocean", "🌌 Night sky"];
    expect(slide.element().textContent).toBe(slides[parseInt(pausedAt) - 1]);
  });
});
