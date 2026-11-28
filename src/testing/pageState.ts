import { act } from "@testing-library/react";
import { vi } from "vitest";

/** Makes `document.visibilityState` report `state`, without telling the page. */
export function setVisibility(state: DocumentVisibilityState): void {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
}

/** Shows or hides the page, as switching tabs does: sets the state and fires the event. */
export function changeVisibility(state: DocumentVisibilityState): void {
  act(() => {
    setVisibility(state);
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

/** Makes `navigator.onLine` report `online`, without telling the page. */
export function setOnline(online: boolean): void {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
}

/** Goes offline or back online, as the network does: sets `navigator.onLine` and fires the event. */
export function changeOnline(online: boolean): void {
  act(() => {
    setOnline(online);
    window.dispatchEvent(new Event(online ? "online" : "offline"));
  });
}
