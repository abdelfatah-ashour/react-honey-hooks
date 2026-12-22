import { useRef, useState } from "react";
import { useDrop } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { drag } from "./testing/drag";

function Board({ enabled = true }: { enabled?: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState("Drop something here");
  const { isOver } = useDrop(zone, {
    enabled,
    onUri: (uri) => {
      setNote(`Link: ${uri}`);
    },
    onText: (text) => {
      setNote(`Text: ${text}`);
    },
  });
  return (
    <div ref={zone} data-testid="zone" data-over={isOver} style={{ width: 200, height: 100 }}>
      {note}
    </div>
  );
}

describe("useDrop in a real browser", () => {
  it("highlights while text or a link is dragged over, and shows what was dropped", async () => {
    const screen = await render(<Board />);
    const zone = screen.getByTestId("zone");
    const text = { data: { "text/plain": "Buy honey" } };

    drag("dragenter", zone.element(), text);
    await expect.element(zone).toHaveAttribute("data-over", "true");
    expect(drag("dragover", zone.element(), text).defaultPrevented).toBe(true);
    expect(drag("drop", zone.element(), text).defaultPrevented).toBe(true);
    await expect.element(zone).toHaveTextContent("Text: Buy honey");
    await expect.element(zone).toHaveAttribute("data-over", "false");

    const link = {
      data: { "text/uri-list": "https://example.com/", "text/plain": "https://example.com/" },
    };
    drag("drop", zone.element(), link);
    await expect.element(zone).toHaveTextContent("Link: https://example.com/");
  });

  it("leaves drags to the browser while disabled, and handles them again once enabled", async () => {
    const screen = await render(<Board enabled={false} />);
    const zone = screen.getByTestId("zone");
    const text = { data: { "text/plain": "Buy honey" } };

    drag("dragenter", zone.element(), text);
    expect(drag("dragover", zone.element(), text).defaultPrevented).toBe(false);
    expect(drag("drop", zone.element(), text).defaultPrevented).toBe(false);
    await expect.element(zone).toHaveAttribute("data-over", "false");
    await expect.element(zone).toHaveTextContent("Drop something here");

    await screen.rerender(<Board enabled />);
    drag("dragenter", zone.element(), text);
    await expect.element(zone).toHaveAttribute("data-over", "true");
    drag("drop", zone.element(), text);
    await expect.element(zone).toHaveTextContent("Text: Buy honey");
  });
});
