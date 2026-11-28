import { act } from "@testing-library/react";
import { vi } from "vitest";

/** A stand-in IntersectionObserver, as recorded by `installIntersectionObserver`. */
export interface FakeIntersectionObserver {
  readonly callback: IntersectionObserverCallback;
  readonly options: IntersectionObserverInit;
  readonly elements: ReadonlySet<Element>;
  readonly disconnected: boolean;
}

/**
 * jsdom has no IntersectionObserver, so this stands in for the browser API, until
 * `vi.unstubAllGlobals()`. Like the real one, each observer reports an element's visibility
 * soon after `observe` (a microtask later) and again when it changes. `setVisible` changes an
 * element's visibility as scrolling or layout would; with `notify: false` the observers haven't
 * reported it yet, as just after a render. Elements start out of view.
 */
export function installIntersectionObserver() {
  const instances: Observer[] = [];
  const visible = new Map<Element, boolean>();

  class Observer implements FakeIntersectionObserver {
    readonly elements = new Set<Element>();
    disconnected = false;

    constructor(
      readonly callback: IntersectionObserverCallback,
      readonly options: IntersectionObserverInit = {},
    ) {
      instances.push(this);
    }

    observe(element: Element) {
      this.elements.add(element);
      queueMicrotask(() => {
        if (this.elements.has(element)) this.report(element);
      });
    }
    unobserve(element: Element) {
      this.elements.delete(element);
    }
    disconnect() {
      this.elements.clear();
      this.disconnected = true;
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }

    report(element: Element) {
      const isIntersecting = visible.get(element) ?? false;
      const entry = { target: element, isIntersecting } as IntersectionObserverEntry;
      this.callback([entry], this as unknown as IntersectionObserver);
    }
  }

  vi.stubGlobal("IntersectionObserver", Observer);

  return {
    /** Every observer created, oldest first. */
    instances: instances as readonly FakeIntersectionObserver[],
    setVisible(element: Element, isVisible: boolean, { notify = true } = {}) {
      act(() => {
        visible.set(element, isVisible);
        if (!notify) return;
        for (const observer of instances) {
          if (observer.elements.has(element)) observer.report(element);
        }
      });
    },
  };
}
