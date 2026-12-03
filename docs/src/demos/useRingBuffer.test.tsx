import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useRingBuffer";

describe("useRingBuffer demo", () => {
  it("keeps the newest searches, dropping the oldest when full or when the limit shrinks", async () => {
    const screen = await render(<Demo />);
    const recent = screen.getByRole("list", { name: "Recent searches" });
    const search = screen.getByRole("textbox", { name: "Search" });
    await expect.element(recent).toHaveTextContent("reacthooks");

    await userEvent.fill(search, "vitest");
    await userEvent.keyboard("{Enter}");
    await expect.element(recent).toHaveTextContent("vitestreacthooks");
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("Full: the next search drops the oldest");

    await userEvent.fill(search, "playwright");
    await userEvent.keyboard("{Enter}");
    await expect.element(recent).toHaveTextContent("playwrightvitestreact");

    await userEvent.selectOptions(screen.getByRole("combobox"), "2");
    await expect.element(recent).toHaveTextContent("playwrightvitest");
    await userEvent.selectOptions(screen.getByRole("combobox"), "5");
    await expect.element(recent).toHaveTextContent("playwrightvitest");
    await expect.element(screen.getByRole("status")).toHaveTextContent("Room for more");

    await userEvent.click(screen.getByRole("button", { name: "Clear history" }));
    await expect.element(recent).toBeEmptyDOMElement();
  });
});
