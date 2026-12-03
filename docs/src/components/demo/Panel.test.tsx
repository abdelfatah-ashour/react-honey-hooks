import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Panel } from ".";

describe("Panel", () => {
  it("is a region named by its title", async () => {
    const screen = await render(
      <Panel title="Weather">
        <p>Sunny</p>
      </Panel>,
    );

    const region = screen.getByRole("region", { name: "Weather" });
    await expect.element(region.getByText("Sunny")).toBeVisible();
  });
});
