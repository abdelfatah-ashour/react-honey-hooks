import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import Demo from "./useIsClient";

describe("useIsClient demo", () => {
  it("shows the browser's time zone, not the server placeholder", async () => {
    const screen = await render(<Demo />);

    await expect.element(screen.getByRole("status")).toMatchTextContent(/^Your time zone is \S+$/);
    await expect.element(screen.getByText("Checking your time zone…")).not.toBeInTheDocument();
  });
});
