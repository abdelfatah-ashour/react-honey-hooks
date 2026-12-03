import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { drag } from "../../../e2e/testing/drag";
import Demo from "./useDrop";

const link = {
  data: { "text/uri-list": "https://react.dev/", "text/plain": "https://react.dev/" },
};
const text = { data: { "text/plain": "Buy honey" } };

describe("useDrop demo", () => {
  it("highlights while a link is dragged over, and bookmarks the dropped link", async () => {
    const screen = await render(<Demo />);
    const zone = screen.getByRole("group", { name: "Drop zone" });
    await expect.element(zone).toHaveTextContent("Drag a link or some text here");

    drag("dragenter", zone.element(), link);
    await expect.element(zone).toHaveTextContent("Drop it to save it");

    expect(drag("drop", zone.element(), link).defaultPrevented).toBe(true);
    await expect.element(zone).toHaveTextContent("Drag a link or some text here");
    await expect
      .element(
        screen
          .getByRole("list", { name: "Bookmarks" })
          .getByRole("link", { name: "https://react.dev/" }),
      )
      .toHaveAttribute("href", "https://react.dev/");
  });

  it("saves dropped text as a note", async () => {
    const screen = await render(<Demo />);
    const zone = screen.getByRole("group", { name: "Drop zone" });

    drag("drop", zone.element(), text);
    await expect
      .element(screen.getByRole("list", { name: "Notes" }).getByText("Buy honey"))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole("list", { name: "Bookmarks" }).getByRole("listitem"))
      .not.toBeInTheDocument();
    await expect.element(screen.getByText("No bookmarks yet")).toBeVisible();
  });

  it("leaves file drags to the browser, since it doesn't handle files", async () => {
    const screen = await render(<Demo />);
    const zone = screen.getByRole("group", { name: "Drop zone" });
    const file = { files: [new File(["hi"], "notes.txt", { type: "text/plain" })] };

    drag("dragenter", zone.element(), file);
    expect(drag("dragover", zone.element(), file).defaultPrevented).toBe(false);
    await expect.element(zone).toHaveTextContent("Drag a link or some text here");
  });
});
