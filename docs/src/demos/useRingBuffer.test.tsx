import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useRingBuffer";

describe("useRingBuffer demo", () => {
  it("keeps the newest searches, dropping the oldest when full or when the limit shrinks", async () => {
    const screen = await render(<Demo />);
    const recent = screen.getByRole("list", { name: "Recent searches" });
    const stored = screen.getByRole("status", { name: "Stored" });
    const search = screen.getByRole("textbox", { name: "Search" });
    const keep = screen.getByRole("combobox", { name: "Keep" });
    await expect.element(recent).toHaveTextContent("reacthooks");
    await expect.element(stored).toHaveTextContent("2 of 3");
    await expect.element(screen.getByText("Room for more")).toBeVisible();

    await userEvent.fill(search, "vitest");
    await userEvent.keyboard("{Enter}");
    await expect.element(recent).toHaveTextContent("vitestreacthooks");
    await expect.element(stored).toHaveTextContent("3 of 3");
    await expect.element(screen.getByText("Full", { exact: true })).toBeVisible();

    await userEvent.fill(search, "playwright");
    await userEvent.keyboard("{Enter}");
    await expect.element(recent).toHaveTextContent("playwrightvitestreact");

    await userEvent.selectOptions(keep, "2");
    await expect.element(recent).toHaveTextContent("playwrightvitest");
    await userEvent.selectOptions(keep, "5");
    await expect.element(recent).toHaveTextContent("playwrightvitest");
    await expect.element(stored).toHaveTextContent("2 of 5");
    await expect.element(screen.getByText("Room for more")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Clear history" }));
    await expect.element(screen.getByText("No recent searches")).toBeVisible();
    await expect.element(recent).not.toBeInTheDocument();
    await expect.element(stored).toHaveTextContent("0 of 5");
  });
});
