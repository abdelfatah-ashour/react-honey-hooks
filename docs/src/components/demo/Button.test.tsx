import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from ".";

describe("Button", () => {
  it("doesn't submit the form it is in", async () => {
    let submits = 0;
    const screen = await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submits++;
        }}
      >
        <Button>Clear</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(submits).toBe(0);
  });

  it("submits the form when it is a submit button", async () => {
    let submits = 0;
    const screen = await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submits++;
        }}
      >
        <Button type="submit">Save</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(submits).toBe(1);
  });
});
