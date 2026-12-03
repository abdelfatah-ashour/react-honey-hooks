import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useCookieState";

function consentCookie(): string | undefined {
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("honey-demo-consent="))
    ?.split("=")[1];
}

afterEach(() => {
  document.cookie = "honey-demo-consent=; max-age=0; path=/";
});

describe("useCookieState demo", () => {
  it("saves the choice in a cookie and still shows it after a remount", async () => {
    const screen = await render(<Demo />);
    await expect.element(screen.getByRole("region", { name: "Cookie consent" })).toBeVisible();
    expect(consentCookie()).toBeUndefined();

    await userEvent.click(screen.getByRole("button", { name: "Accept" }));
    await expect
      .element(screen.getByRole("region", { name: "Cookie consent" }))
      .not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("status", { name: "Cookies" }))
      .toHaveTextContent("Accepted");
    expect(consentCookie()).toBe("accepted");

    await screen.unmount();
    const again = await render(<Demo />);
    await expect
      .element(again.getByRole("status", { name: "Cookies" }))
      .toHaveTextContent("Accepted");
  });

  it("saves a refusal too, and deletes the cookie to ask again", async () => {
    const screen = await render(<Demo />);

    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    await expect
      .element(screen.getByRole("status", { name: "Cookies" }))
      .toHaveTextContent("Declined");
    expect(consentCookie()).toBe("declined");

    await userEvent.click(screen.getByRole("button", { name: "Forget my choice" }));
    await expect.element(screen.getByRole("region", { name: "Cookie consent" })).toBeVisible();
    expect(consentCookie()).toBeUndefined();
  });
});
