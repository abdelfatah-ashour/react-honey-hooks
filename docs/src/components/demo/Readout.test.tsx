import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Readout } from ".";

describe("Readout", () => {
  it("shows its value as a status named by its label", async () => {
    const screen = await render(<Readout label="Quantity">3</Readout>);

    await expect.element(screen.getByRole("status", { name: "Quantity" })).toHaveTextContent("3");
  });

  it("can be a timer, named by its label", async () => {
    const screen = await render(
      <Readout label="Sale ends in" role="timer">
        5s
      </Readout>,
    );

    await expect
      .element(screen.getByRole("timer", { name: "Sale ends in" }))
      .toHaveTextContent("5s");
  });
});
