import { act } from "@testing-library/react";
import { vi } from "vitest";

/** A stand-in ResizeObserver, as recorded by `installResizeObserver`. */
export interface FakeResizeObserver {
  readonly elements: ReadonlyMap<Element, ResizeObserverOptions | undefined>;
  readonly disconnected: boolean;
}

/** A box's size in CSS pixels. */
export interface Box {
  width: number;
  height: number;
}

/**
 * jsdom has no ResizeObserver, so this stands in for the browser API, until
 * `vi.unstubAllGlobals()`. Each observer is recorded, and `resize` reports a new size for an
 * element like layout would.
 */
export function installResizeObserver() {
  const instances: Observer[] = [];

  class Observer implements FakeResizeObserver {
    readonly elements = new Map<Element, ResizeObserverOptions | undefined>();
    disconnected = false;

    constructor(readonly callback: ResizeObserverCallback) {
      instances.push(this);
    }

    observe(element: Element, options?: ResizeObserverOptions) {
      this.elements.set(element, options);
    }
    unobserve(element: Element) {
      this.elements.delete(element);
    }
    disconnect() {
      this.elements.clear();
      this.disconnected = true;
    }
  }

  vi.stubGlobal("ResizeObserver", Observer);

  return {
    /** Every observer created, oldest first. */
    instances: instances as readonly FakeResizeObserver[],
    /** Reports `element`'s new content box, and border box (the content box by default). */
    resize(element: Element, content: Box, border: Box = content) {
      act(() => {
        for (const observer of instances) {
          if (!observer.elements.has(element)) continue;
          const entry = {
            target: element,
            contentRect: { width: content.width, height: content.height },
            contentBoxSize: [{ inlineSize: content.width, blockSize: content.height }],
            borderBoxSize: [{ inlineSize: border.width, blockSize: border.height }],
          } as unknown as ResizeObserverEntry;
          observer.callback([entry], observer);
        }
      });
    },
  };
}
