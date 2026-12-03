import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useAsyncEffect";

describe("useAsyncEffect demo", () => {
  it("shows loading, then the profile of the chosen user", async () => {
    const screen = await render(<Demo />);
    const profile = screen.getByRole("status", { name: "Profile" });

    await expect.element(profile).toHaveTextContent("Loading Ada…");
    await expect.element(screen.getByText("No requests yet")).toBeVisible();
    await expect.element(profile).toHaveTextContent("Ada Lovelace wrote the first program.");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "User" }), "Grace");
    await expect.element(profile).toHaveTextContent("Loading Grace…");
    await expect.element(profile).toHaveTextContent("Grace Hopper built the first compiler.");
  });

  it("cancels the request for a user it moved away from, and shows only the last one", async () => {
    const screen = await render(<Demo />);
    const user = screen.getByRole("combobox", { name: "User" });

    await userEvent.selectOptions(user, "Grace");
    await userEvent.selectOptions(user, "Linus");

    const log = screen.getByRole("list", { name: "Requests" });
    await expect
      .element(screen.getByRole("status", { name: "Profile" }))
      .toHaveTextContent("Linus Torvalds started Linux.");
    await expect.element(log.getByText("Cancelled Ada")).toBeInTheDocument();
    await expect.element(log.getByText("Cancelled Grace")).toBeInTheDocument();
    await expect.element(log.getByText("Loaded Linus")).toBeInTheDocument();
    await expect.element(log.getByText("Loaded Ada")).not.toBeInTheDocument();
    await expect.element(log.getByText("Loaded Grace")).not.toBeInTheDocument();
  });
});
