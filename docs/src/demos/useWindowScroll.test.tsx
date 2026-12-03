import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
// The button floats over the page, out of the flow, with the site's stylesheet.
import "../css/custom.css";
import Demo from "./useWindowScroll";

afterEach(() => {
  window.scrollTo(0, 0);
});

describe("useWindowScroll demo", () => {
  it("shows a back-to-top button once the page is scrolled down, which scrolls back up", async () => {
    const screen = await render(
      <>
        <Demo />
        <div style={{ height: "300vh" }} />
      </>,
    );
    const position = screen.getByRole("status", { name: "Scrolled" });
    const backToTop = screen.getByRole("button", { name: "Back to top" });
    await expect.element(position).toHaveTextContent("0 px");
    await expect.element(backToTop).not.toBeInTheDocument();

    window.scrollTo(0, 600);
    await expect.element(position).toHaveTextContent("600 px");
    await expect.element(backToTop).toBeVisible();

    await userEvent.click(backToTop);
    await expect.element(position, { timeout: 3000 }).toHaveTextContent("0 px");
    await expect.element(backToTop).not.toBeInTheDocument();
  });
});
