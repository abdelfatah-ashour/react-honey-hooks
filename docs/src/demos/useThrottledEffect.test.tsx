import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useThrottledEffect";

describe("useThrottledEffect demo", () => {
  it("saves the first change at once and only the latest of a burst when the wait ends", async () => {
    const screen = await render(<Demo />);
    const volume = screen.getByRole("slider", { name: "Volume" });
    const saved = screen.getByRole("status", { name: "Last saved" });
    const saves = screen.getByRole("status", { name: "Saves" });
    await expect.element(volume).toHaveValue("50");
    await expect.element(saved).toHaveTextContent("Nothing yet");
    await expect.element(saves).toHaveTextContent("0");

    (volume.element() as HTMLInputElement).focus();
    await userEvent.keyboard("{ArrowRight}");
    // Well inside the one-second wait, so this save can't be the one at the wait's end.
    await expect.element(saved, { timeout: 500 }).toHaveTextContent("51");
    await expect.element(saves).toHaveTextContent("1");

    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    await expect.element(volume).toHaveValue("54");
    expect(saved.element().textContent).toBe("51");

    await expect.element(saved, { timeout: 3000 }).toHaveTextContent("54");
    await expect.element(saves).toHaveTextContent("2");
  });
});
