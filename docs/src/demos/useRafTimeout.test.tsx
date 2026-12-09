import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useRafTimeout";

const HINT = "Tip: press / to jump to search.";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("useRafTimeout demo", () => {
  it("shows the hint about a second after it is asked for, not straight away", async () => {
    const screen = await render(<Demo />);
    const hint = screen.getByText(HINT);
    await expect.element(hint).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show hint" }));
    expect(hint.query()).toBeNull();

    await expect.element(hint, { timeout: 3000 }).toBeVisible();
  });

  it("starts the wait again when asked again before the hint shows", async () => {
    const screen = await render(<Demo />);
    const showHint = screen.getByRole("button", { name: "Show hint" });
    const hint = screen.getByText(HINT);

    await userEvent.click(showHint);
    await wait(800);
    await userEvent.click(showHint);
    // Past the first wait's end, but well inside the new one.
    await wait(400);
    expect(hint.query()).toBeNull();

    await expect.element(hint, { timeout: 3000 }).toBeVisible();
  });
});
