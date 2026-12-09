import { describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
// The article scrolls inside a box of fixed height, from the site's stylesheet.
import "../css/custom.css";
import Demo from "./useScroll";

describe("useScroll demo", () => {
  it("shows how far the article is read as it is scrolled, and back to 0% at the top", async () => {
    const screen = await render(<Demo />);
    const article = screen.getByRole("article", { name: "How bees make honey" });
    const progress = screen.getByRole("status", { name: "Read" });
    await expect.element(progress).toHaveTextContent("0%");

    await userEvent.hover(article);
    // Keep scrolling like a reader would, until the end of the article.
    await expect
      .poll(
        async () => {
          await commands.wheel(200);
          return progress.element().textContent;
        },
        { timeout: 10_000 },
      )
      .toBe("100%");

    await expect
      .poll(
        async () => {
          await commands.wheel(-200);
          return progress.element().textContent;
        },
        { timeout: 10_000 },
      )
      .toBe("0%");
  });
});
