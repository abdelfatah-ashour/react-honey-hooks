import { renderHook } from "@testing-library/react";
import { createElement, type RefObject } from "react";
import { installResizeObserver } from "./testing/installResizeObserver";
import { renderOnServer } from "./testing/renderOnServer";
import { useElementSize } from "./useElementSize";

function refTo(element: Element | null): RefObject<Element | null> {
  return { current: element };
}

let observers: ReturnType<typeof installResizeObserver>;

beforeEach(() => {
  observers = installResizeObserver();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useElementSize", () => {
  it("is 0 × 0 until measured, then follows the element's content size", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() => useElementSize(refTo(element)));
    expect(result.current).toEqual({ width: 0, height: 0 });

    observers.resize(element, { width: 120.5, height: 40 });
    expect(result.current).toEqual({ width: 120.5, height: 40 });

    observers.resize(element, { width: 80, height: 40 });
    expect(result.current).toEqual({ width: 80, height: 40 });
  });

  it("keeps the same object while the size is unchanged", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() => useElementSize(refTo(element)));
    observers.resize(element, { width: 100, height: 50 });
    const measured = result.current;

    observers.resize(element, { width: 100, height: 50 });

    expect(result.current).toBe(measured);
  });

  it("with box: border-box, reports the size including padding and border", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() => useElementSize(refTo(element), { box: "border-box" }));

    observers.resize(element, { width: 100, height: 50 }, { width: 122, height: 72 });

    expect(result.current).toEqual({ width: 122, height: 72 });
  });

  it("with box: border-box, reports width and height for vertical text too", () => {
    const element = document.createElement("div");
    element.style.writingMode = "vertical-rl";
    document.body.append(element);
    const { result } = renderHook(() => useElementSize(refTo(element), { box: "border-box" }));

    // In vertical text the inline direction is vertical, so inlineSize is the height.
    observers.resize(element, { width: 100, height: 50 }, { width: 72, height: 122 });

    expect(result.current).toEqual({ width: 122, height: 72 });
    element.remove();
  });

  it("measures the new element after a render that moves the ref to it", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    const ref = refTo(first);
    const { result, rerender } = renderHook(() => useElementSize(ref));

    ref.current = second;
    rerender();
    observers.resize(second, { width: 30, height: 20 });
    expect(result.current).toEqual({ width: 30, height: 20 });

    observers.resize(first, { width: 999, height: 999 });
    expect(result.current).toEqual({ width: 30, height: 20 });
  });

  it("keeps the last size and stops observing while the ref holds no element", () => {
    const element = document.createElement("div");
    const ref = refTo(element);
    const { result, rerender } = renderHook(() => useElementSize(ref));
    observers.resize(element, { width: 64, height: 32 });

    ref.current = null;
    rerender();
    observers.resize(element, { width: 1, height: 1 });

    expect(result.current).toEqual({ width: 64, height: 32 });
  });

  it("switches box when the option changes between renders", () => {
    const element = document.createElement("div");
    const { result, rerender } = renderHook(
      ({ box }: { box: "content-box" | "border-box" }) => useElementSize(refTo(element), { box }),
      { initialProps: { box: "content-box" } },
    );
    observers.resize(element, { width: 100, height: 50 }, { width: 122, height: 72 });
    expect(result.current).toEqual({ width: 100, height: 50 });

    rerender({ box: "border-box" });
    observers.resize(element, { width: 100, height: 50 }, { width: 122, height: 72 });

    expect(result.current).toEqual({ width: 122, height: 72 });
  });

  it("stops observing when it unmounts", () => {
    const element = document.createElement("div");
    const { unmount } = renderHook(() => useElementSize(refTo(element)));

    unmount();

    expect(observers.instances.every((observer) => observer.disconnected)).toBe(true);
  });

  it("renders on the server as 0 × 0", () => {
    function Probe() {
      const { width, height } = useElementSize(refTo(null));
      return `${String(width)}x${String(height)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("0x0");
  });

  it("stays 0 × 0 without throwing where ResizeObserver is missing", () => {
    vi.stubGlobal("ResizeObserver", undefined);

    const { result } = renderHook(() => useElementSize(refTo(document.createElement("div"))));

    expect(result.current).toEqual({ width: 0, height: 0 });
  });
});
