import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useDebouncedValue";

describe("useDebouncedValue demo", () => {
  it("searches for the typed text only once typing pauses", async () => {
    const screen = await render(<Demo />);
    const typed = screen.getByRole("status", { name: "You typed" });
    const search = screen.getByRole("status", { name: "Searching for" });
    await expect.element(search).toHaveTextContent("Nothing yet");

    await userEvent.type(screen.getByRole("searchbox", { name: "Search hooks" }), "timer");
    // Straight after typing, the search hasn't caught up yet.
    expect(typed.element().textContent).toBe("“timer”");
    expect(search.element().textContent).toBe("Nothing yet");

    await expect.element(search).toHaveTextContent("“timer”");
  });
});
