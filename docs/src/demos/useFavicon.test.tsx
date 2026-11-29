import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import Demo from "./useFavicon";

const ORIGINAL_FAVICON_HREF = "/original-favicon.svg";
const ORIGINAL_FAVICON_TYPE = "image/svg+xml";

let originalIcons: Array<{
  icon: HTMLLinkElement;
  marker: Comment;
}> = [];

let testFavicon: HTMLLinkElement;

beforeEach(() => {
  const icons = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));

  originalIcons = icons.map((icon) => {
    const marker = document.createComment("original favicon");
    icon.replaceWith(marker);

    return { icon, marker };
  });

  testFavicon = document.createElement("link");
  testFavicon.rel = "icon";
  testFavicon.href = ORIGINAL_FAVICON_HREF;
  testFavicon.type = ORIGINAL_FAVICON_TYPE;
  testFavicon.dataset.testFavicon = "true";

  document.head.append(testFavicon);
});

afterEach(async () => {
  await cleanup();
  testFavicon.remove();

  originalIcons.forEach(({ icon, marker }) => {
    marker.replaceWith(icon);
  });
});

describe("useFavicon demo", () => {
  it("updates the favicon as unread messages change and restores the original", async () => {
    const screen = await render(<Demo />);
    const status = screen.getByRole("status");
    const toggle = screen.getByRole("button", { name: "Show unread in tab" });

    await expect.element(status).toHaveTextContent("2 unread messages");
    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");

    expect(testFavicon.getAttribute("href")).toBe(ORIGINAL_FAVICON_HREF);

    await userEvent.click(toggle);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "true");

    await expect.poll(() => testFavicon.getAttribute("href")).toMatch(/^data:image\/svg\+xml,/);

    expect(testFavicon.getAttribute("type")).toBeNull();
    expect(document.head.querySelectorAll('link[rel~="icon"]')).toHaveLength(1);

    const twoUnreadFavicon = testFavicon.getAttribute("href");

    await userEvent.click(screen.getByRole("button", { name: "New message" }));
    await expect.element(status).toHaveTextContent("3 unread messages");

    await expect.poll(() => testFavicon.getAttribute("href")).not.toBe(twoUnreadFavicon);

    await expect
      .poll(() => decodeURIComponent(testFavicon.getAttribute("href")?.split(",")[1] ?? ""))
      .toContain(">3</text>");

    await userEvent.click(screen.getByRole("button", { name: "Mark all read" }));
    await expect.element(status).toHaveTextContent("0 unread messages");

    await expect.poll(() => testFavicon.getAttribute("href")).toBe(ORIGINAL_FAVICON_HREF);

    expect(testFavicon.getAttribute("type")).toBe(ORIGINAL_FAVICON_TYPE);

    await userEvent.click(screen.getByRole("button", { name: "New message" }));
    await expect.element(status).toHaveTextContent("1 unread message");

    await expect.poll(() => testFavicon.getAttribute("href")).toMatch(/^data:image\/svg\+xml,/);

    await userEvent.click(toggle);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");

    await expect.poll(() => testFavicon.getAttribute("href")).toBe(ORIGINAL_FAVICON_HREF);

    expect(testFavicon.getAttribute("type")).toBe(ORIGINAL_FAVICON_TYPE);
  });
});
