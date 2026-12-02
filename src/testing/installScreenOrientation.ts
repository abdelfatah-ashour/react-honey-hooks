import { act } from "@testing-library/react";
import { onTestFinished } from "vitest";

/**
 * jsdom has no `screen.orientation`, so this stands in for the browser API until the test
 * finishes. It starts as `type` at `angle`, and `rotate` changes both and fires `change` like
 * turning the device would.
 */
export function installScreenOrientation(type: OrientationType = "portrait-primary", angle = 0) {
  const state = { type, angle };
  const listeners = new Set<EventListenerOrEventListenerObject>();

  const orientation = {
    get type() {
      return state.type;
    },
    get angle() {
      return state.angle;
    },
    addEventListener(_type: "change", listener: EventListenerOrEventListenerObject) {
      listeners.add(listener);
    },
    removeEventListener(_type: "change", listener: EventListenerOrEventListenerObject) {
      listeners.delete(listener);
    },
  };
  Object.defineProperty(screen, "orientation", { value: orientation, configurable: true });
  onTestFinished(() => {
    Reflect.deleteProperty(screen, "orientation");
  });

  return {
    /** Turns the screen to `type` at `angle` and fires `change`. */
    rotate(type: OrientationType, angle: number) {
      act(() => {
        state.type = type;
        state.angle = angle;
        const event = new Event("change");
        for (const listener of [...listeners]) {
          if (typeof listener === "function") listener(event);
          else listener.handleEvent(event);
        }
      });
    },
    /** How many `change` listeners are on `screen.orientation`. */
    listenerCount() {
      return listeners.size;
    },
  };
}
