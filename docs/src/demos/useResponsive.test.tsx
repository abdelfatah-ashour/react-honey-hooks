import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useResponsive";

afterEach(async () => {
  await page.viewport(414, 896);
});

describe("useResponsive demo", () => {
  it("reads out the breakpoints reached as the window crosses each one exactly, and back down", async () => {
    await page.viewport(575, 896);
    const screen = await render(<Demo />);
    const breakpoint = screen.getByRole("status", { name: "Breakpoint" });
    const columns = screen.getByRole("status", { name: "Columns" });
    const reached = (name: string) =>
      screen.getByRole("list", { name: "Breakpoints" }).getByRole("listitem").filter({
        hasText: name,
      });
    await expect.element(breakpoint).toHaveTextContent("xs");
    await expect.element(columns).toHaveTextContent("1");
    await expect.element(reached("xs")).toMatchTextContent("Reached");
    await expect.element(reached("sm")).toMatchTextContent("Not yet");

    await page.viewport(576, 896);
    await expect.element(breakpoint).toHaveTextContent("sm");
    await expect.element(reached("sm")).toMatchTextContent("Reached");
    await expect.element(reached("md")).toMatchTextContent("Not yet");
    await expect.element(columns).toHaveTextContent("1");

    await page.viewport(767, 896);
    await expect.element(breakpoint).toHaveTextContent("sm");
    await expect.element(reached("md")).toMatchTextContent("Not yet");

    await page.viewport(768, 896);
    await expect.element(breakpoint).toHaveTextContent("md");
    await expect.element(reached("md")).toMatchTextContent("Reached");
    await expect.element(columns).toHaveTextContent("2");

    await page.viewport(1199, 896);
    await expect.element(breakpoint).toHaveTextContent("lg");
    await expect.element(reached("xl")).toMatchTextContent("Not yet");
    await expect.element(columns).toHaveTextContent("3");

    await page.viewport(1200, 896);
    await expect.element(breakpoint).toHaveTextContent("xl");
    await expect.element(reached("xl")).toMatchTextContent("Reached");
    await expect.element(columns).toHaveTextContent("4");

    await page.viewport(575, 896);
    await expect.element(breakpoint).toHaveTextContent("xs");
    await expect.element(columns).toHaveTextContent("1");
    for (const name of ["sm", "md", "lg", "xl"]) {
      await expect.element(reached(name)).toMatchTextContent("Not yet");
    }
    await expect.element(reached("xs")).toMatchTextContent("Reached");
  });
});
