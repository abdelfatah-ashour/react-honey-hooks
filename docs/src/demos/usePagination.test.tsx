import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./usePagination";

describe("usePagination demo", () => {
  it("pages through the books without going past either end", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status");
    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    await expect.element(status).toHaveTextContent("Page 1 of 9, showing 1 to 5 of 42");
    await expect.element(previous).toBeDisabled();

    await userEvent.click(next);
    await expect.element(status).toHaveTextContent("Page 2 of 9, showing 6 to 10 of 42");
    await expect.element(screen.getByRole("listitem").first()).toHaveTextContent("Book 6");

    for (let page = 3; page <= 9; page += 1) await userEvent.click(next);
    await expect.element(status).toHaveTextContent("Page 9 of 9, showing 41 to 42 of 42");
    await expect.element(next).toBeDisabled();

    await userEvent.click(previous);
    await expect.element(status).toHaveTextContent("Page 8 of 9, showing 36 to 40 of 42");
  });

  it("keeps the first book on screen when the page size changes", async () => {
    const screen = await render(<Demo />);
    const next = screen.getByRole("button", { name: "Next" });
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("Page 4 of 9, showing 16 to 20 of 42");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Per page" }), "10");
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("Page 2 of 5, showing 11 to 20 of 42");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Per page" }), "20");
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("Page 1 of 3, showing 1 to 20 of 42");
  });
});
