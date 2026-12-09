import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useQueryState";

let originalUrl: string;

beforeEach(() => {
  originalUrl = window.location.href;
});

afterEach(() => {
  window.history.replaceState(null, "", originalUrl);
});

/** The `diet` values in the page's real query string. */
function dietsInUrl(): string[] {
  return new URLSearchParams(window.location.search).getAll("diet");
}

describe("useQueryState demo", () => {
  it("writes a chosen diet to the URL and filters the recipes by it", async () => {
    const screen = await render(<Demo />);
    const vegetarian = screen.getByRole("button", { name: "Vegetarian" });
    await expect.element(vegetarian).toHaveAttribute("aria-pressed", "false");
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("6 of 6 recipes");

    await userEvent.click(vegetarian);

    await expect.element(vegetarian).toHaveAttribute("aria-pressed", "true");
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("4 of 6 recipes");
    expect(dietsInUrl()).toEqual(["vegetarian"]);
  });

  it("undoes the last chip when the browser goes Back", async () => {
    const screen = await render(<Demo />);
    const glutenFree = screen.getByRole("button", { name: "Gluten-free" });
    await userEvent.click(screen.getByRole("button", { name: "Vegetarian" }));
    await userEvent.click(glutenFree);
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("3 of 6 recipes");
    expect(dietsInUrl()).toEqual(["vegetarian", "gluten-free"]);

    window.history.back();

    await expect.element(glutenFree).toHaveAttribute("aria-pressed", "false");
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("4 of 6 recipes");
    expect(dietsInUrl()).toEqual(["vegetarian"]);
  });

  it("takes the diet out of the URL when the filters are cleared", async () => {
    const screen = await render(<Demo />);
    const vegan = screen.getByRole("button", { name: "Vegan" });
    await userEvent.click(vegan);
    await expect.element(vegan).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    await expect.element(vegan).toHaveAttribute("aria-pressed", "false");
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("6 of 6 recipes");
    expect(new URLSearchParams(window.location.search).has("diet")).toBe(false);
  });

  it("takes the diet out of the URL when its last chip is turned off", async () => {
    const screen = await render(<Demo />);
    const vegan = screen.getByRole("button", { name: "Vegan" });
    await userEvent.click(vegan);
    await expect.element(vegan).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(vegan);

    await expect.element(vegan).toHaveAttribute("aria-pressed", "false");
    expect(new URLSearchParams(window.location.search).has("diet")).toBe(false);
  });
});
