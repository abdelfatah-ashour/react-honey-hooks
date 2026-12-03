import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useMap";

describe("useMap demo", () => {
  it("counts each fruit in the basket, removes one kind and empties it", async () => {
    const screen = await render(<Demo />);
    const rows = screen.getByRole("list", { name: "Basket" }).getByRole("listitem");
    const kinds = screen.getByRole("status", { name: "Kinds" });
    await expect.element(screen.getByText("The basket is empty")).toBeVisible();
    await expect.element(kinds).toHaveTextContent("0");

    await userEvent.click(screen.getByRole("button", { name: "Add Apples" }));
    await userEvent.click(screen.getByRole("button", { name: "Add Pears" }));
    await userEvent.click(screen.getByRole("button", { name: "Add Apples" }));
    await expect.element(rows).toHaveLength(2);
    await expect.element(rows.nth(0)).toMatchTextContent(/^Apples ×2/);
    await expect.element(rows.nth(1)).toMatchTextContent(/^Pears ×1/);
    await expect.element(kinds).toHaveTextContent("2");

    await userEvent.click(screen.getByRole("button", { name: "Remove Apples" }));
    await expect.element(rows).toHaveLength(1);
    await expect.element(rows.nth(0)).toMatchTextContent(/^Pears ×1/);
    await expect.element(kinds).toHaveTextContent("1");

    await userEvent.click(screen.getByRole("button", { name: "Empty basket" }));
    await expect.element(screen.getByText("The basket is empty")).toBeVisible();
    await expect.element(kinds).toHaveTextContent("0");
  });
});
