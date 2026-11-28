import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { changeOnline, changeVisibility, setOnline, setVisibility } from "./testing/pageState";
import { renderOnServer } from "./testing/renderOnServer";
import { useOnReconnect } from "./useOnReconnect";

afterEach(() => {
  vi.useRealTimers();
});

function renderOnReconnect(
  callback: (offlineMs: number) => void,
  options?: Parameters<typeof useOnReconnect>[1],
) {
  return renderHook(
    ({ callback: latest, options: latestOptions }) => {
      useOnReconnect(latest, latestOptions);
    },
    { initialProps: { callback, options } },
  );
}

describe("useOnReconnect", () => {
  it("calls the callback once when the connection comes back after going offline", () => {
    setOnline(true);
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect);

    changeOnline(false);
    expect(onReconnect).not.toHaveBeenCalled();

    changeOnline(true);
    expect(onReconnect).toHaveBeenCalledTimes(1);
  });

  it("tells the callback how long the browser was offline, in milliseconds", () => {
    vi.useFakeTimers();
    setOnline(true);
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect);

    changeOnline(false);
    vi.advanceTimersByTime(5000);
    changeOnline(true);

    expect(onReconnect).toHaveBeenCalledWith(5000);
  });

  it("does not call the callback for an online event when the browser never went offline", () => {
    setOnline(true);
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect);

    changeOnline(true);

    expect(onReconnect).not.toHaveBeenCalled();
  });

  it("counts from the first offline event when several arrive before the connection returns", () => {
    vi.useFakeTimers();
    setOnline(true);
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect);

    changeOnline(false);
    vi.advanceTimersByTime(1000);
    changeOnline(false);
    vi.advanceTimersByTime(2000);
    changeOnline(true);

    expect(onReconnect).toHaveBeenCalledTimes(1);
    expect(onReconnect).toHaveBeenCalledWith(3000);
  });

  it("calls the callback when it mounted offline and the connection comes back", () => {
    setOnline(false);
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect);

    changeOnline(true);

    expect(onReconnect).toHaveBeenCalledTimes(1);
  });

  it("calls the latest callback after a re-render", () => {
    setOnline(true);
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderOnReconnect(first);
    rerender({ callback: second, options: undefined });

    changeOnline(false);
    changeOnline(true);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("stops calling the callback after it unmounts", () => {
    setOnline(true);
    const onReconnect = vi.fn();
    const { unmount } = renderOnReconnect(onReconnect);

    unmount();
    changeOnline(false);
    changeOnline(true);

    expect(onReconnect).not.toHaveBeenCalled();
  });

  it("keeps calling the other instance's callback when one of two unmounts", () => {
    setOnline(true);
    const kept = vi.fn();
    const removed = vi.fn();
    renderOnReconnect(kept);
    const { unmount } = renderOnReconnect(removed);

    unmount();
    changeOnline(false);
    changeOnline(true);

    expect(removed).not.toHaveBeenCalled();
    expect(kept).toHaveBeenCalledTimes(1);
  });

  it("with whenVisible, waits until a hidden tab is shown before calling the callback", () => {
    setOnline(true);
    setVisibility("hidden");
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect, { whenVisible: true });

    changeOnline(false);
    changeOnline(true);
    expect(onReconnect).not.toHaveBeenCalled();

    changeVisibility("visible");
    expect(onReconnect).toHaveBeenCalledTimes(1);

    changeVisibility("hidden");
    changeVisibility("visible");
    expect(onReconnect).toHaveBeenCalledTimes(1);
  });

  it("with whenVisible, drops a waiting call when the connection goes again before the tab is shown", () => {
    setOnline(true);
    setVisibility("hidden");
    const onReconnect = vi.fn();
    renderOnReconnect(onReconnect, { whenVisible: true });

    changeOnline(false);
    changeOnline(true);
    changeOnline(false);
    changeVisibility("visible");
    expect(onReconnect).not.toHaveBeenCalled();

    changeOnline(true);
    expect(onReconnect).toHaveBeenCalledTimes(1);
  });

  it("renders on the server without calling the callback", () => {
    const onReconnect = vi.fn();
    function Probe() {
      useOnReconnect(onReconnect);
      return "ok";
    }

    expect(renderOnServer(createElement(Probe))).toBe("ok");
    expect(onReconnect).not.toHaveBeenCalled();
  });
});
