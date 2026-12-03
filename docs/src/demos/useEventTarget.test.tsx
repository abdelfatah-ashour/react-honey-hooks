import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useEventTarget";

describe("useEventTarget demo", () => {
  it("keeps the order's text, number and checkbox fields in state", async () => {
    const screen = await render(<Demo />);
    const summary = screen.getByRole("status", { name: "Order" });
    await expect.element(summary).toHaveTextContent("1 × jar of honey for nobody yet");

    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Ada");
    await userEvent.fill(screen.getByRole("spinbutton", { name: "Jars" }), "3");
    await userEvent.click(screen.getByRole("checkbox", { name: "Gift wrap" }));

    await expect.element(summary).toHaveTextContent("3 × jar of honey for Ada, gift-wrapped");
  });

  it("keeps at least one jar when the number is zero, negative or empty", async () => {
    const screen = await render(<Demo />);
    const jars = screen.getByRole("spinbutton", { name: "Jars" });
    const summary = screen.getByRole("status", { name: "Order" });

    await userEvent.fill(jars, "0");
    await expect.element(summary).toHaveTextContent("1 × jar of honey for nobody yet");
    await expect.element(jars).toHaveValue(1);

    await userEvent.fill(jars, "-5");
    await expect.element(jars).toHaveValue(1);

    await userEvent.fill(jars, "4");
    await userEvent.clear(jars);
    await expect.element(jars).toHaveValue(1);
  });

  it("puts every field back to its first value on reset", async () => {
    const screen = await render(<Demo />);
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Ada");
    await userEvent.fill(screen.getByRole("spinbutton", { name: "Jars" }), "3");
    await userEvent.click(screen.getByRole("checkbox", { name: "Gift wrap" }));

    await userEvent.click(screen.getByRole("button", { name: "Reset" }));

    await expect
      .element(screen.getByRole("status", { name: "Order" }))
      .toHaveTextContent("1 × jar of honey for nobody yet");
    await expect.element(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
    await expect.element(screen.getByRole("checkbox", { name: "Gift wrap" })).not.toBeChecked();
  });
});
