import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useBroadcastChannel";

describe("useBroadcastChannel demo", () => {
  it("updates the other tab's cart when one tab adds to it, in both directions", async () => {
    const screen = await render(<Demo />);
    const tabA = screen.getByRole("group", { name: "Tab A" });
    const tabB = screen.getByRole("group", { name: "Tab B" });

    await userEvent.click(tabA.getByRole("button", { name: "Add to cart" }));
    await expect.element(tabA.getByRole("status")).toHaveTextContent("Cart: 1, updated here");
    await expect.element(tabB.getByRole("status")).toHaveTextContent("Cart: 1, updated by Tab A");

    await userEvent.click(tabB.getByRole("button", { name: "Add to cart" }));
    await expect.element(tabB.getByRole("status")).toHaveTextContent("Cart: 2, updated here");
    await expect.element(tabA.getByRole("status")).toHaveTextContent("Cart: 2, updated by Tab B");
  });

  it("doesn't hear its own messages", async () => {
    const screen = await render(<Demo />);
    const tabA = screen.getByRole("group", { name: "Tab A" });
    const tabB = screen.getByRole("group", { name: "Tab B" });

    await userEvent.click(tabA.getByRole("button", { name: "Add to cart" }));
    await userEvent.click(tabA.getByRole("button", { name: "Add to cart" }));
    await expect.element(tabB.getByRole("status")).toHaveTextContent("Cart: 2, updated by Tab A");
    await expect.element(tabA.getByRole("status")).toHaveTextContent("Cart: 2, updated here");
  });
});
