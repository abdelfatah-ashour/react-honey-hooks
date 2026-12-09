import { afterEach, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useTheme";

/** The demo's own key, apart from the `theme` key the docs site keeps its theme under. */
const storageKey = "react-honey-hooks-docs:theme";

afterEach(async () => {
  localStorage.removeItem(storageKey);
  await commands.emulateMedia({ colorScheme: null });
});

describe("useTheme demo", () => {
  it("themes the card as Light or Dark is picked, and follows the system in System mode", async () => {
    await commands.emulateMedia({ colorScheme: "light" });
    const screen = await render(<Demo />);
    const theme = screen.getByRole("status", { name: "Card theme" });
    const mode = (name: string) => screen.getByRole("button", { name });
    await expect.element(mode("System")).toHaveAttribute("aria-pressed", "true");
    await expect.element(theme).toHaveTextContent("Light");

    await userEvent.click(mode("Dark"));
    await expect.element(mode("Dark")).toHaveAttribute("aria-pressed", "true");
    await expect.element(mode("System")).toHaveAttribute("aria-pressed", "false");
    await expect.element(theme).toHaveTextContent("Dark");

    await userEvent.click(mode("Light"));
    await expect.element(theme).toHaveTextContent("Light");
    await commands.emulateMedia({ colorScheme: "dark" });
    await expect.element(theme).toHaveTextContent("Light");

    await userEvent.click(mode("System"));
    await expect.element(theme).toHaveTextContent("Dark");
    await commands.emulateMedia({ colorScheme: "light" });
    await expect.element(theme).toHaveTextContent("Light");
    await commands.emulateMedia({ colorScheme: "dark" });
    await expect.element(theme).toHaveTextContent("Dark");
  });

  it("remembers the picked mode after the demo mounts again, without touching the site's theme", async () => {
    await commands.emulateMedia({ colorScheme: "light" });
    const siteTheme = localStorage.getItem("theme");
    const first = await render(<Demo />);
    await userEvent.click(first.getByRole("button", { name: "Dark" }));
    await expect
      .element(first.getByRole("status", { name: "Card theme" }))
      .toHaveTextContent("Dark");
    await first.unmount();

    const second = await render(<Demo />);
    await expect
      .element(second.getByRole("button", { name: "Dark" }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(second.getByRole("status", { name: "Card theme" }))
      .toHaveTextContent("Dark");
    expect(localStorage.getItem("theme")).toBe(siteTheme);
  });
});
