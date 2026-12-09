import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useQuery";

let originalUrl: string;

beforeEach(() => {
  originalUrl = window.location.href;
});

afterEach(() => {
  window.history.replaceState(null, "", originalUrl);
});

describe("useQuery demo", () => {
  it("searches the shop with the query and every tag in the URL", async () => {
    window.history.pushState(null, "", "?q=honey&tag=new&tag=sale");

    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("status", { name: "Searching for" }))
      .toHaveTextContent("honey");
    await expect
      .element(screen.getByRole("status", { name: "Tags" }))
      .toHaveTextContent("new, sale");
    const results = screen.getByRole("list", { name: "Results" }).getByRole("listitem");
    await expect.element(results).toHaveTextContent("Honey gift box");
    expect(results.all()).toHaveLength(1);
  });

  it("searches again when Back goes to an earlier URL", async () => {
    // Push both entries: in WebKit, Back from a push can land before a replaceState just made.
    window.history.pushState(null, "", "?tag=sale");
    window.history.pushState(null, "", "?q=candle");
    const screen = await render(<Demo />);
    const searchingFor = screen.getByRole("status", { name: "Searching for" });
    await expect.element(searchingFor).toHaveTextContent("candle");

    window.history.back();

    await expect.element(searchingFor).toHaveTextContent("everything");
    await expect.element(screen.getByRole("status", { name: "Tags" })).toHaveTextContent("sale");
    expect(screen.getByRole("list", { name: "Results" }).getByRole("listitem").all()).toHaveLength(
      3,
    );
  });

  it("shows the whole shop, and links to searches to try, when the URL has no query", async () => {
    window.history.pushState(null, "", "?");

    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("status", { name: "Searching for" }))
      .toHaveTextContent("everything");
    await expect.element(screen.getByRole("status", { name: "Tags" })).toHaveTextContent("any");
    expect(screen.getByRole("list", { name: "Results" }).getByRole("listitem").all()).toHaveLength(
      5,
    );
    await expect
      .element(screen.getByRole("link", { name: "New honey on sale" }))
      .toHaveAttribute("href", "?q=honey&tag=new&tag=sale");
    await expect
      .element(screen.getByRole("link", { name: "Clear the search" }))
      .toHaveAttribute("href", "?");
  });
});
