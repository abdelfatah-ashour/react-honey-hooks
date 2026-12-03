import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { drag } from "../../../e2e/testing/drag";
import Demo from "./useFileDrop";

const photo = new File(["png"], "honey.png", { type: "image/png" });
const report = new File(["pdf"], "report.pdf", { type: "application/pdf" });

describe("useFileDrop demo", () => {
  it("highlights while files are dragged over, and splits dropped files into photos and others", async () => {
    const screen = await render(<Demo />);
    const zone = screen.getByRole("group", { name: "Photo drop zone" });
    await expect.element(zone).toHaveTextContent("Drop photos here");
    await expect.element(screen.getByText("No photos yet")).toBeVisible();

    drag("dragenter", zone.element(), { files: [photo, report] });
    await expect.element(zone).toHaveTextContent("Let go to add them");

    expect(drag("drop", zone.element(), { files: [photo, report] }).defaultPrevented).toBe(true);
    await expect.element(zone).toHaveTextContent("Drop photos here");
    await expect
      .element(screen.getByRole("list", { name: "Added" }).getByText("honey.png"))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole("list", { name: "Not photos" }).getByText("report.pdf"))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole("list", { name: "Added" }).getByText("report.pdf"))
      .not.toBeInTheDocument();
  });

  it("ignores drags of text, leaving them to the browser", async () => {
    const screen = await render(<Demo />);
    const zone = screen.getByRole("group", { name: "Photo drop zone" });
    const text = { data: { "text/plain": "Buy honey" } };

    drag("dragenter", zone.element(), text);
    expect(drag("dragover", zone.element(), text).defaultPrevented).toBe(false);
    await expect.element(zone).toHaveTextContent("Drop photos here");
  });

  it("adds photos chosen with the file picker too, for people who can't drag", async () => {
    const screen = await render(<Demo />);

    await userEvent.upload(screen.getByLabelText("Or choose photos"), photo);

    await expect
      .element(screen.getByRole("list", { name: "Added" }).getByText("honey.png"))
      .toBeInTheDocument();
  });
});
