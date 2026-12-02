import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { installScreenOrientation } from "./testing/installScreenOrientation";
import { renderOnServer } from "./testing/renderOnServer";
import { useScreenOrientation } from "./useScreenOrientation";

describe("useScreenOrientation", () => {
  it("returns the screen's orientation when it mounts", () => {
    installScreenOrientation("landscape-primary", 90);

    const { result } = renderHook(() => useScreenOrientation());

    expect(result.current).toEqual({ type: "landscape-primary", angle: 90 });
  });

  it("returns serverOrientation where the browser has no screen.orientation", () => {
    expect(screen.orientation as ScreenOrientation | undefined).toBeUndefined();

    const { result } = renderHook(() =>
      useScreenOrientation({ type: "landscape-secondary", angle: 270 }),
    );

    expect(result.current).toEqual({ type: "landscape-secondary", angle: 270 });
  });

  it("keeps the same object for an equal serverOrientation, and follows a new one", () => {
    const { result, rerender } = renderHook(
      ({ type, angle }) => useScreenOrientation({ type, angle }),
      { initialProps: { type: "portrait-primary" as OrientationType, angle: 0 } },
    );
    const before = result.current;

    rerender({ type: "portrait-primary", angle: 0 });
    expect(result.current).toBe(before);

    rerender({ type: "landscape-primary", angle: 90 });
    expect(result.current).toEqual({ type: "landscape-primary", angle: 90 });
  });

  it("keeps the same object while the orientation is unchanged", () => {
    const orientation = installScreenOrientation("portrait-primary", 0);
    const { result, rerender } = renderHook(() => useScreenOrientation());
    const before = result.current;

    rerender();
    orientation.rotate("portrait-primary", 0);

    expect(result.current).toBe(before);
  });

  it("updates when the screen turns", () => {
    const orientation = installScreenOrientation("portrait-primary", 0);
    const { result } = renderHook(() => useScreenOrientation());

    orientation.rotate("landscape-primary", 90);
    expect(result.current).toEqual({ type: "landscape-primary", angle: 90 });

    orientation.rotate("portrait-primary", 0);
    expect(result.current).toEqual({ type: "portrait-primary", angle: 0 });
  });

  it("shares one listener between instances, and keeps updating the one left mounted", () => {
    const orientation = installScreenOrientation("portrait-primary", 0);
    const first = renderHook(() => useScreenOrientation());
    const second = renderHook(() => useScreenOrientation());
    expect(orientation.listenerCount()).toBe(1);

    first.unmount();
    expect(orientation.listenerCount()).toBe(1);

    orientation.rotate("landscape-secondary", 270);
    expect(second.result.current).toEqual({ type: "landscape-secondary", angle: 270 });
  });

  it("removes its listener after the last instance unmounts", () => {
    const orientation = installScreenOrientation();
    const first = renderHook(() => useScreenOrientation());
    const second = renderHook(() => useScreenOrientation());

    first.unmount();
    second.unmount();

    expect(orientation.listenerCount()).toBe(0);
  });

  it("renders on the server as portrait-primary at 0° by default", () => {
    function Probe() {
      const { type, angle } = useScreenOrientation();
      return `${type} ${String(angle)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("portrait-primary 0");
  });
});
