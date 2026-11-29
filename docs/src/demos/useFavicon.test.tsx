import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useFavicon";

let originalIcons: HTMLLinkElement[] = [];

function getTestFavicon(): HTMLLinkElement {
  const icon = document.head.querySelector<HTMLLinkElement>("[data-test-favicon]");

  if (!icon) {
    throw new Error("Test favicon was not found");
  }

  return icon;
}

beforeEach(() => {
  originalIcons = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));

  originalIcons.forEach((icon) => {
    icon.remove();
  });

  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = "/original-favicon.svg";
  icon.type = "image/svg+xml";
  icon.dataset.testFavicon = "true";

  document.head.append(icon);
});

afterEach(() => {
  document.head.querySelector("[data-test-favicon]")?.remove();
  originalIcons.forEach((icon) => {
    document.head.append(icon);
  });
});

describe("useFavicon demo", () => {
  it("changes the favicon and restores the original when disabled", async () => {
    const screen = await render(<Demo />);

    expect(getTestFavicon().getAttribute("href")).toBe("/original-favicon.svg");

    await userEvent.click(
      screen.getByRole("button", {
        name: "Show notification favicon",
      }),
    );

    const restoreButton = screen.getByRole("button", {
      name: "Restore original favicon",
    });

    await expect.element(restoreButton).toHaveAttribute("aria-pressed", "true");

    await expect
      .poll(() => getTestFavicon().getAttribute("href"))
      .toMatch(/^data:image\/svg\+xml,/);

    expect(getTestFavicon().getAttribute("type")).toBeNull();

    await userEvent.click(restoreButton);

    const showButton = screen.getByRole("button", {
      name: "Show notification favicon",
    });

    await expect.element(showButton).toHaveAttribute("aria-pressed", "false");

    await expect.poll(() => getTestFavicon().getAttribute("href")).toBe("/original-favicon.svg");

    expect(getTestFavicon().getAttribute("type")).toBe("image/svg+xml");
  });
});
