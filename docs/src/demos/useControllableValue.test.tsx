import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useControllableValue";

describe("useControllableValue demo", () => {
  it("keeps its own value when uncontrolled, starting at the default", async () => {
    const screen = await render(<Demo />);
    const rating = screen.getByRole("group", { name: "Uncontrolled rating" });
    await expect
      .element(rating.getByRole("button", { name: "3 stars" }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(rating.getByRole("button", { name: "4 stars" }))
      .toHaveAttribute("aria-pressed", "false");

    await userEvent.click(rating.getByRole("button", { name: "5 stars" }));
    await expect
      .element(rating.getByRole("button", { name: "5 stars" }))
      .toHaveAttribute("aria-pressed", "true");
  });

  it("follows its parent when controlled, including the parent's reset", async () => {
    const screen = await render(<Demo />);
    const rating = screen.getByRole("group", { name: "Controlled rating" });
    const parent = screen.getByRole("status", { name: "Parent's value" });
    await expect.element(parent).toHaveTextContent("0");
    await expect
      .element(rating.getByRole("button", { name: "1 star" }))
      .toHaveAttribute("aria-pressed", "false");

    await userEvent.click(rating.getByRole("button", { name: "4 stars" }));
    await expect.element(parent).toHaveTextContent("4");
    await expect
      .element(rating.getByRole("button", { name: "4 stars" }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(rating.getByRole("button", { name: "5 stars" }))
      .toHaveAttribute("aria-pressed", "false");

    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect.element(parent).toHaveTextContent("0");
    await expect
      .element(rating.getByRole("button", { name: "1 star" }))
      .toHaveAttribute("aria-pressed", "false");
  });

  it("doesn't change when its parent ignores the change", async () => {
    const screen = await render(<Demo />);
    const rating = screen.getByRole("group", { name: "Controlled rating" });
    await userEvent.click(rating.getByRole("button", { name: "2 stars" }));

    await userEvent.click(screen.getByRole("checkbox", { name: "Lock the rating" }));
    await userEvent.click(rating.getByRole("button", { name: "5 stars" }));

    await expect
      .element(screen.getByRole("status", { name: "Parent's value" }))
      .toHaveTextContent("2");
    await expect
      .element(rating.getByRole("button", { name: "2 stars" }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(rating.getByRole("button", { name: "3 stars" }))
      .toHaveAttribute("aria-pressed", "false");
  });
});
