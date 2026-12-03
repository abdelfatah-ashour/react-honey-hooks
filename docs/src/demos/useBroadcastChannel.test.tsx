import { describe, expect, it } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useBroadcastChannel";

/** Checks one tab's cart count, and which tab last changed it. */
async function expectCart(tab: Locator, count: string, updatedBy: string) {
  await expect.element(tab.getByRole("status", { name: "Cart" })).toHaveTextContent(count);
  await expect
    .element(tab.getByRole("status", { name: "Updated by" }))
    .toHaveTextContent(updatedBy);
}

describe("useBroadcastChannel demo", () => {
  it("updates the other tab's cart when one tab adds to it, in both directions", async () => {
    const screen = await render(<Demo />);
    const tabA = screen.getByRole("region", { name: "Tab A" });
    const tabB = screen.getByRole("region", { name: "Tab B" });
    await expectCart(tabA, "0", "No one yet");
    await expectCart(tabB, "0", "No one yet");

    await userEvent.click(tabA.getByRole("button", { name: "Add to cart" }));
    await expectCart(tabA, "1", "This tab");
    await expectCart(tabB, "1", "Tab A");

    await userEvent.click(tabB.getByRole("button", { name: "Add to cart" }));
    await expectCart(tabB, "2", "This tab");
    await expectCart(tabA, "2", "Tab B");
  });

  it("doesn't hear its own messages", async () => {
    const screen = await render(<Demo />);
    const tabA = screen.getByRole("region", { name: "Tab A" });
    const tabB = screen.getByRole("region", { name: "Tab B" });

    await userEvent.click(tabA.getByRole("button", { name: "Add to cart" }));
    await userEvent.click(tabA.getByRole("button", { name: "Add to cart" }));
    await expectCart(tabB, "2", "Tab A");
    await expectCart(tabA, "2", "This tab");
  });
});
