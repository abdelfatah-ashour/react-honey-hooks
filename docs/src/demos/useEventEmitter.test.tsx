import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useEventEmitter";

describe("useEventEmitter demo", () => {
  it("refreshes every widget once per click of the toolbar's button", async () => {
    const screen = await render(<Demo />);
    const weather = screen.getByRole("region", { name: "Weather" });
    const news = screen.getByRole("region", { name: "News" });
    const refreshed = { name: "Refreshed" };
    await expect.element(weather.getByRole("status", refreshed)).toHaveTextContent("0 times");

    const refresh = screen.getByRole("button", { name: "Refresh all" });
    await userEvent.click(refresh);
    await userEvent.click(refresh);

    await expect.element(weather.getByRole("status", refreshed)).toHaveTextContent("2 times");
    await expect.element(news.getByRole("status", refreshed)).toHaveTextContent("2 times");
  });

  it("stops refreshing a widget once it is hidden, and listens again once it is back", async () => {
    const screen = await render(<Demo />);
    const showNews = screen.getByRole("checkbox", { name: "Show news" });
    const refresh = screen.getByRole("button", { name: "Refresh all" });
    const refreshed = { name: "Refreshed" };

    await userEvent.click(showNews);
    await expect.element(screen.getByRole("region", { name: "News" })).not.toBeInTheDocument();
    await userEvent.click(refresh);
    await expect
      .element(screen.getByRole("region", { name: "Weather" }).getByRole("status", refreshed))
      .toHaveTextContent("1 time");

    await userEvent.click(showNews);
    await userEvent.click(refresh);
    await expect
      .element(screen.getByRole("region", { name: "News" }).getByRole("status", refreshed))
      .toHaveTextContent("1 time");
    await expect
      .element(screen.getByRole("region", { name: "Weather" }).getByRole("status", refreshed))
      .toHaveTextContent("2 times");
  });
});
