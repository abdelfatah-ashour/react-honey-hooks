import { describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
// The feed scrolls inside a box of fixed height, from the site's stylesheet.
import "../css/custom.css";
import Demo from "./useInfiniteScroll";

describe("useInfiniteScroll demo", () => {
  it("loads more posts as the feed is scrolled, until the last page", async () => {
    const screen = await render(<Demo />);
    const feed = screen.getByRole("list", { name: "Feed" });
    const loaded = screen.getByRole("status", { name: "Posts loaded" });
    await expect.element(loaded).toHaveTextContent("10");
    await expect.element(screen.getByText("Post 10", { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText("Post 11", { exact: true })).not.toBeInTheDocument();

    await userEvent.hover(feed);
    // Keep scrolling like a reader would: a fixed number of wheel ticks can all land while a
    // page is still loading on a slow machine.
    await expect
      .poll(
        async () => {
          await commands.wheel(1000);
          return screen.getByText("You're all caught up").query();
        },
        { timeout: 10_000 },
      )
      .not.toBeNull();
    await expect.element(screen.getByText("Post 50", { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText("Post 51", { exact: true })).not.toBeInTheDocument();
    await expect.element(loaded).toHaveTextContent("50");
  });
});
