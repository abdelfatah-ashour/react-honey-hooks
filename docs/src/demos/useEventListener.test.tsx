import { afterEach, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
// The terms box's height and scrolling come from the site's stylesheet.
import "../css/custom.css";
import Demo from "./useEventListener";

afterEach(() => {
  window.scrollTo(0, 0);
});

describe("useEventListener demo", () => {
  it("enables Accept only once the terms are scrolled to the end", async () => {
    const screen = await render(<Demo />);
    const terms = screen.getByRole("region", { name: "Terms of service" });
    const accept = screen.getByRole("button", { name: "Accept" });
    await expect.element(accept).toBeDisabled();
    await expect.element(screen.getByText("Not read yet")).toBeVisible();

    // Part of the way down isn't enough.
    await userEvent.hover(terms);
    await commands.wheel(40);
    await expect.poll(() => terms.element().scrollTop).toBeGreaterThan(0);
    await expect.element(accept).toBeDisabled();
    await expect.element(screen.getByText("Not read yet")).toBeVisible();

    await commands.wheel(2000);
    await expect.element(accept).toBeEnabled();
    await expect.element(screen.getByText("Read to the end")).toBeVisible();
    await expect.element(screen.getByText("Not read yet")).not.toBeInTheDocument();
  });
});
