import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useMount";

describe("useMount demo", () => {
  it("runs once per mount, not on later renders", async () => {
    const screen = await render(<Demo />);
    const mounts = screen.getByRole("status", { name: "Times mounted" });
    const toggle = screen.getByRole("button", { name: "Show widget" });
    await expect.element(mounts).toHaveTextContent("0");
    await expect.element(screen.getByRole("region", { name: /^Tip/ })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    await expect.element(mounts).toHaveTextContent("1");

    await userEvent.click(screen.getByRole("button", { name: "Next tip" }));
    await userEvent.click(screen.getByRole("button", { name: "Next tip" }));
    await expect.element(screen.getByRole("region", { name: "Tip 3 of 3" })).toBeVisible();
    await expect.element(mounts).toHaveTextContent("1");

    await userEvent.click(screen.getByRole("button", { name: "Hide widget" }));
    await expect.element(screen.getByRole("region", { name: /^Tip/ })).not.toBeInTheDocument();
    await userEvent.click(toggle);
    await expect.element(mounts).toHaveTextContent("2");
  });
});
