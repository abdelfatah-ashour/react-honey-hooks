import { renderHook } from "@testing-library/react";
import { createElement, type RefObject } from "react";
import { installIntersectionObserver } from "./testing/installIntersectionObserver";
import { renderOnServer } from "./testing/renderOnServer";
import { useInView } from "./useInView";

function refTo(element: Element | null): RefObject<Element | null> {
  return { current: element };
}

let observers: ReturnType<typeof installIntersectionObserver>;

beforeEach(() => {
  observers = installIntersectionObserver();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useInView", () => {
  it("is false until the element scrolls into view, then follows it in and out", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() => useInView(refTo(element)));
    expect(result.current).toBe(false);

    observers.setVisible(element, true);
    expect(result.current).toBe(true);

    observers.setVisible(element, false);
    expect(result.current).toBe(false);
  });

  it("with once, stays true after the first time in view and stops observing", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() => useInView(refTo(element), { once: true }));

    observers.setVisible(element, true);
    observers.setVisible(element, false);

    expect(result.current).toBe(true);
    expect(observers.instances.every((o) => o.elements.size === 0)).toBe(true);
  });

  it("observes nothing while the ref holds no element", () => {
    const { result } = renderHook(() => useInView(refTo(null)));

    expect(result.current).toBe(false);
    expect(observers.instances).toHaveLength(0);
  });

  it("moves to the ref's new element after a re-render", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    const ref = refTo(first);
    const { result, rerender } = renderHook(() => useInView(ref));

    ref.current = second;
    rerender();
    observers.setVisible(first, true);
    expect(result.current).toBe(false);

    observers.setVisible(second, true);
    expect(result.current).toBe(true);
  });

  it("creates a new observer when the options change, but not for an equal inline threshold", () => {
    const element = document.createElement("div");
    const { rerender } = renderHook(
      ({ margin }) => useInView(refTo(element), { rootMargin: margin, threshold: [0, 0.5] }),
      { initialProps: { margin: "0px" } },
    );
    expect(observers.instances).toHaveLength(1);

    rerender({ margin: "0px" });
    expect(observers.instances).toHaveLength(1);

    rerender({ margin: "200px" });
    expect(observers.instances).toHaveLength(2);
    expect(observers.instances[0]?.disconnected).toBe(true);
    expect(observers.instances[1]?.options).toEqual(
      expect.objectContaining({ rootMargin: "200px", threshold: [0, 0.5] }),
    );
  });

  it("disconnects when it unmounts", () => {
    const element = document.createElement("div");
    const { unmount } = renderHook(() => useInView(refTo(element)));

    unmount();

    expect(observers.instances[0]?.disconnected).toBe(true);
  });

  it("renders on the server as not in view", () => {
    function Probe() {
      return String(useInView(refTo(null)));
    }

    expect(renderOnServer(createElement(Probe))).toBe("false");
  });

  it("reports the element as in view where IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const element = document.createElement("div");

    const { result } = renderHook(() => useInView(refTo(element)));

    expect(result.current).toBe(true);
  });
});
