import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { usePageVisibility } from "./usePageVisibility";
import { changeVisibility, setVisibility } from "./testing/pageState";

describe("usePageVisibility", () => {
  it("returns false when the page is hidden as it mounts", () => {
    setVisibility("hidden");

    const { result } = renderHook(() => usePageVisibility());

    expect(result.current).toBe(false);
  });

  it("updates when the page is hidden and shown again", () => {
    setVisibility("visible");
    const { result } = renderHook(() => usePageVisibility());
    expect(result.current).toBe(true);

    changeVisibility("hidden");
    expect(result.current).toBe(false);

    changeVisibility("visible");
    expect(result.current).toBe(true);
  });

  it("stops listening when it unmounts", () => {
    const removeListener = vi.spyOn(document, "removeEventListener");
    const { unmount } = renderHook(() => usePageVisibility());

    unmount();

    expect(removeListener.mock.calls.map(([type]) => type)).toContain("visibilitychange");
  });

  it("renders on the server as visible", () => {
    function Probe() {
      return String(usePageVisibility());
    }

    expect(renderOnServer(createElement(Probe))).toBe("true");
  });
});
