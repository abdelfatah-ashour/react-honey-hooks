import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { installVisualViewport } from "./testing/installVisualViewport";
import { renderOnServer } from "./testing/renderOnServer";
import { useVisualViewport, type VisualViewportState } from "./useVisualViewport";

/** The state as text, such as `390x844 offset 0,0 page 0,0 scale 1`. */
function describeState(state: VisualViewportState): string {
  const { width, height, offsetTop, offsetLeft, pageTop, pageLeft, scale } = state;
  return `${String(width)}x${String(height)} offset ${String(offsetTop)},${String(offsetLeft)} page ${String(pageTop)},${String(pageLeft)} scale ${String(scale)}`;
}

function Probe({ serverViewport }: { serverViewport?: VisualViewportState }) {
  return describeState(useVisualViewport(serverViewport));
}

const original = { width: window.innerWidth, height: window.innerHeight };

/** jsdom has no real layout, so set the window's size and fire `resize` like a browser would. */
function resizeWindow(width: number, height: number) {
  act(() => {
    Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: height, configurable: true });
    window.dispatchEvent(new Event("resize"));
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  resizeWindow(original.width, original.height);
});

describe("useVisualViewport", () => {
  it("returns the visual viewport's measurements", () => {
    installVisualViewport({
      width: 390,
      height: 500,
      offsetTop: 12,
      offsetLeft: 4,
      pageTop: 812,
      pageLeft: 4,
      scale: 2,
    });

    const { result } = renderHook(() => useVisualViewport());

    expect(result.current).toEqual({
      width: 390,
      height: 500,
      offsetTop: 12,
      offsetLeft: 4,
      pageTop: 812,
      pageLeft: 4,
      scale: 2,
    });
  });

  it("updates when the visual viewport is resized, as when the keyboard opens", () => {
    const viewport = installVisualViewport({ width: 390, height: 844 });
    const { result } = renderHook(() => useVisualViewport());

    viewport.resize({ height: 500 });

    expect(result.current).toMatchObject({ width: 390, height: 500 });
  });

  it("updates when the visual viewport scrolls, as when panning a zoomed-in page", () => {
    const viewport = installVisualViewport({ scale: 2 });
    const { result } = renderHook(() => useVisualViewport());

    viewport.scroll({ offsetTop: 40, offsetLeft: 25, pageTop: 340, pageLeft: 25 });

    expect(result.current).toMatchObject({
      offsetTop: 40,
      offsetLeft: 25,
      pageTop: 340,
      pageLeft: 25,
      scale: 2,
    });
  });

  it("keeps the same object until a measurement changes", () => {
    const viewport = installVisualViewport({ width: 390, height: 844 });
    const { result, rerender } = renderHook(() => useVisualViewport());
    const first = result.current;

    rerender();
    viewport.resize();
    viewport.scroll();
    expect(result.current).toBe(first);

    viewport.resize({ scale: 1.5 });
    expect(result.current).not.toBe(first);
    expect(result.current.scale).toBe(1.5);
  });

  it("shares one set of listeners, and keeps updating one hook after another unmounts", () => {
    const viewport = installVisualViewport({ width: 390, height: 844 });
    const first = renderHook(() => useVisualViewport());
    const second = renderHook(() => useVisualViewport());
    expect(viewport.listenerCount("resize")).toBe(1);
    expect(viewport.listenerCount("scroll")).toBe(1);

    first.unmount();
    viewport.resize({ height: 500 });
    viewport.scroll({ offsetTop: 30 });

    expect(second.result.current).toMatchObject({ height: 500, offsetTop: 30 });
    expect(viewport.listenerCount("resize")).toBe(1);
    expect(viewport.listenerCount("scroll")).toBe(1);
  });

  it("falls back to the window's inner size, offsets of 0 and a scale of 1 without visualViewport", () => {
    vi.stubGlobal("visualViewport", undefined);
    resizeWindow(800, 600);

    const { result } = renderHook(() => useVisualViewport());

    expect(result.current).toEqual({
      width: 800,
      height: 600,
      offsetTop: 0,
      offsetLeft: 0,
      pageTop: 0,
      pageLeft: 0,
      scale: 1,
    });
  });

  it("follows window resizes without visualViewport, and stops listening on unmount", () => {
    vi.stubGlobal("visualViewport", undefined);
    resizeWindow(800, 600);
    const { result, unmount } = renderHook(() => useVisualViewport());

    resizeWindow(375, 812);
    expect(result.current).toMatchObject({ width: 375, height: 812 });

    const removeListener = vi.spyOn(window, "removeEventListener");
    unmount();
    expect(removeListener.mock.calls.map(([type]) => type)).toContain("resize");
  });

  it("removes its listeners after the last hook unmounts", () => {
    const viewport = installVisualViewport();
    const first = renderHook(() => useVisualViewport());
    const second = renderHook(() => useVisualViewport());

    first.unmount();
    second.unmount();

    expect(viewport.listenerCount("resize")).toBe(0);
    expect(viewport.listenerCount("scroll")).toBe(0);
  });

  it("renders on the server as serverViewport, or sizes and offsets of 0 and a scale of 1", () => {
    const serverViewport = {
      width: 390,
      height: 844,
      offsetTop: 10,
      offsetLeft: 5,
      pageTop: 110,
      pageLeft: 5,
      scale: 2,
    };

    expect(renderOnServer(createElement(Probe))).toBe("0x0 offset 0,0 page 0,0 scale 1");
    expect(renderOnServer(createElement(Probe, { serverViewport }))).toBe(
      "390x844 offset 10,5 page 110,5 scale 2",
    );
  });

  it("hydrates with serverViewport, then switches to the real viewport without a mismatch", async () => {
    installVisualViewport({ width: 375, height: 500, scale: 1.5 });
    const container = document.createElement("div");
    container.innerHTML = renderOnServer(createElement(Probe));
    const errors = vi.spyOn(console, "error");
    const rendered: string[] = [];
    function Recorder() {
      const text = describeState(useVisualViewport());
      rendered.push(text);
      return text;
    }

    const root = await act(() => hydrateRoot(container, createElement(Recorder)));

    expect(rendered[0]).toBe("0x0 offset 0,0 page 0,0 scale 1");
    expect(container.textContent).toBe("375x500 offset 0,0 page 0,0 scale 1.5");
    expect(errors).not.toHaveBeenCalled();
    act(() => {
      root.unmount();
    });
  });
});
