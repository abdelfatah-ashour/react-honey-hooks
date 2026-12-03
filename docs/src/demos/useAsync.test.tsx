import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useAsync";

describe("useAsync demo", () => {
  it("shows loading, then the weather for a known city", async () => {
    const screen = await render(<Demo />);
    const weather = screen.getByRole("status", { name: "Weather" });
    await expect.element(weather).toHaveTextContent("Enter a city to look up");
    await expect.element(screen.getByText("Idle")).toBeVisible();

    await userEvent.type(screen.getByRole("textbox", { name: "City" }), "Cairo");
    await userEvent.click(screen.getByRole("button", { name: "Look up" }));

    await expect.element(weather).toHaveTextContent("Loading…");
    await expect.element(screen.getByText("Loading", { exact: true })).toBeVisible();
    await expect.element(weather).toHaveTextContent("Cairo: 24°C and sunny");
    await expect.element(screen.getByText("Done")).toBeVisible();
  });

  it("shows the error for a city it can't find", async () => {
    const screen = await render(<Demo />);

    await userEvent.type(screen.getByRole("textbox", { name: "City" }), "Atlantis");
    await userEvent.keyboard("{Enter}");

    await expect
      .element(screen.getByRole("status", { name: "Weather" }))
      .toHaveTextContent("No weather for Atlantis");
    await expect.element(screen.getByText("Failed")).toBeVisible();
  });
});
