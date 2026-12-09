import { afterEach, describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
// The truck drives with a CSS animation, from the site's stylesheet.
import "../css/custom.css";
import Demo from "./usePrefersReducedMotion";

afterEach(async () => {
  await commands.emulateMedia({ reducedMotion: null });
});

/** How many animations are running in `element` or inside it. */
function runningAnimations(element: Element) {
  return element.getAnimations({ subtree: true }).filter(({ playState }) => playState === "running")
    .length;
}

describe("usePrefersReducedMotion demo", () => {
  it("stops the banner moving while the system asks for reduced motion, and starts it again", async () => {
    await commands.emulateMedia({ reducedMotion: "no-preference" });
    const screen = await render(<Demo />);
    const motion = screen.getByRole("status", { name: "Motion" });
    const banner = screen.getByRole("marquee", { name: "Sale banner" });
    await expect.element(motion).toHaveTextContent("Full");
    await expect.poll(() => runningAnimations(banner.element())).toBeGreaterThan(0);

    await commands.emulateMedia({ reducedMotion: "reduce" });
    await expect.element(motion).toHaveTextContent("Reduced");
    await expect.poll(() => runningAnimations(banner.element())).toBe(0);

    await commands.emulateMedia({ reducedMotion: "no-preference" });
    await expect.element(motion).toHaveTextContent("Full");
    await expect.poll(() => runningAnimations(banner.element())).toBeGreaterThan(0);
  });

  it("shows the banner still from the start when the system already asks for reduced motion", async () => {
    await commands.emulateMedia({ reducedMotion: "reduce" });
    const screen = await render(<Demo />);
    const banner = screen.getByRole("marquee", { name: "Sale banner" });

    await expect
      .element(screen.getByRole("status", { name: "Motion" }))
      .toHaveTextContent("Reduced");
    expect(runningAnimations(banner.element())).toBe(0);
  });
});
