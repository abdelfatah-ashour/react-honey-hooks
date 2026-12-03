import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePagination";

describe("usePagination demo", () => {
  it("pages through the books without going past either end", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status", { name: "Showing" });
    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    await expect.element(status).toHaveTextContent("1–5 of 42 · page 1 of 9");
    await expect.element(previous).toBeDisabled();

    await userEvent.click(next);
    await expect.element(status).toHaveTextContent("6–10 of 42 · page 2 of 9");
    await expect.element(screen.getByRole("listitem").first()).toHaveTextContent("Book 6");

    for (let page = 3; page <= 9; page += 1) await userEvent.click(next);
    await expect.element(status).toHaveTextContent("41–42 of 42 · page 9 of 9");
    await expect.element(next).toBeDisabled();

    await userEvent.click(previous);
    await expect.element(status).toHaveTextContent("36–40 of 42 · page 8 of 9");
  });

  it("keeps the first book on screen when the page size changes", async () => {
    const screen = await render(<Demo />);
    const next = screen.getByRole("button", { name: "Next" });
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("16–20 of 42 · page 4 of 9");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Per page" }), "10");
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("11–20 of 42 · page 2 of 5");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Per page" }), "20");
    await expect
      .element(screen.getByRole("status", { name: "Showing" }))
      .toHaveTextContent("1–20 of 42 · page 1 of 3");
  });
});
