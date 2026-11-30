import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { changeOnline, changeVisibility } from "./testing/pageState";
import { usePolling } from "./usePolling";

/** A promise the test settles when it chooses. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("usePolling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls fn once on mount, pending until it resolves, then holds the result", async () => {
    const request = deferred<string>();
    const fn = vi.fn(() => request.promise);
    const { result } = renderHook(() => usePolling(fn, 1000));

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(expect.any(AbortSignal));
    expect(result.current.status).toBe("pending");

    await act(async () => {
      request.resolve("Ada");
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(result.current).toMatchObject({ status: "success", data: "Ada", error: undefined });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("polls again intervalMs after each call settles, not after it starts", async () => {
    let calls = 0;
    const fn = vi.fn(async () => {
      calls++;
      // Each call takes 300 ms.
      await new Promise((resolve) => setTimeout(resolve, 300));
      return calls;
    });
    const { result } = renderHook(() => usePolling(fn, 1000));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1299);
    });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(result.current.data).toBe(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(fn).toHaveBeenCalledTimes(2);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1300);
    });
    expect(fn).toHaveBeenCalledTimes(3);
    expect(result.current.data).toBe(2);
  });

  it("keeps polling after a call fails, showing the error and keeping the last data", async () => {
    let calls = 0;
    const fn = vi.fn(() => {
      calls++;
      return calls === 2 ? Promise.reject(new Error("blip")) : Promise.resolve(calls);
    });
    const { result } = renderHook(() => usePolling(fn, 1000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(fn).toHaveBeenCalledTimes(2);
    expect(result.current).toMatchObject({ status: "error", data: 1, error: new Error("blip") });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(fn).toHaveBeenCalledTimes(3);
    expect(result.current).toMatchObject({ status: "success", data: 3, error: undefined });
  });

  it.each([null, 0, -1000, Number.NaN, Infinity])(
    "with an interval of %s, calls fn once on mount and never again",
    async (intervalMs) => {
      const fn = vi.fn(() => Promise.resolve("once"));
      const { result } = renderHook(() => usePolling(fn, intervalMs));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(60_000);
      });

      expect(fn).toHaveBeenCalledTimes(1);
      expect(result.current).toMatchObject({ status: "success", data: "once" });
      expect(vi.getTimerCount()).toBe(0);
    },
  );

  it("waits while the tab is hidden, and polls as soon as it is shown again", async () => {
    const fn = vi.fn(() => Promise.resolve("fresh"));
    renderHook(() => usePolling(fn, 1000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    changeVisibility("hidden");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(fn).toHaveBeenCalledTimes(1);

    changeVisibility("visible");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("keeps polling while hidden with pollWhenHidden", async () => {
    const fn = vi.fn(() => Promise.resolve("fresh"));
    changeVisibility("hidden");
    renderHook(() => usePolling(fn, 1000, { pollWhenHidden: true }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(fn).toHaveBeenCalledTimes(4);
  });

  it("waits while offline, and polls as soon as the connection is back", async () => {
    const fn = vi.fn(() => Promise.resolve("fresh"));
    renderHook(() => usePolling(fn, 1000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    changeOnline(false);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(fn).toHaveBeenCalledTimes(1);

    changeOnline(true);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("restarts the wait when intervalMs changes", async () => {
    const fn = vi.fn(() => Promise.resolve("fresh"));
    const { rerender } = renderHook(({ ms }) => usePolling(fn, ms), {
      initialProps: { ms: 10_000 },
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    rerender({ ms: 500 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(499);
    });
    expect(fn).toHaveBeenCalledTimes(1);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("starts polling when intervalMs changes from null, and stops when it goes back", async () => {
    const fn = vi.fn(() => Promise.resolve("fresh"));
    const { rerender } = renderHook(({ ms }: { ms: number | null }) => usePolling(fn, ms), {
      initialProps: { ms: null as number | null },
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(fn).toHaveBeenCalledTimes(1);

    rerender({ ms: 1000 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(fn).toHaveBeenCalledTimes(2);

    rerender({ ms: null });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(fn).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("refresh polls now, resolves to the result and restarts the wait", async () => {
    let calls = 0;
    const fn = vi.fn(() => Promise.resolve(++calls));
    const { result } = renderHook(() => usePolling(fn, 1000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    let refreshed: number | undefined;
    await act(async () => {
      refreshed = await result.current.refresh();
    });
    expect(refreshed).toBe(2);
    expect(result.current.data).toBe(2);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(999);
    });
    expect(fn).toHaveBeenCalledTimes(2);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("calls fn with only the signal when refresh is used as an event handler", async () => {
    const fn = vi.fn<(signal: AbortSignal) => Promise<number>>(() => Promise.resolve(1));
    const { result } = renderHook(() => usePolling(fn, 1000));
    const handler: (event: Event) => unknown = result.current.refresh;

    await act(async () => {
      await handler(new Event("click"));
    });
    expect(fn).toHaveBeenLastCalledWith(expect.any(AbortSignal));
  });

  it("keeps refresh's identity across renders", async () => {
    const { result, rerender } = renderHook(() => usePolling(() => Promise.resolve(1), 1000));
    const first = result.current.refresh;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    rerender();
    expect(result.current.refresh).toBe(first);
  });

  it("polls with the latest fn, without restarting the wait or calling it on re-render", async () => {
    const first = vi.fn(() => Promise.resolve("first"));
    const second = vi.fn(() => Promise.resolve("second"));
    const { result, rerender } = renderHook(({ fn }) => usePolling(fn, 1000), {
      initialProps: { fn: first },
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    rerender({ fn: second });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(499);
    });
    expect(second).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    expect(result.current.data).toBe("second");
  });

  it("aborts the call in progress on unmount, leaving no timers", () => {
    let signal: AbortSignal | undefined;
    const fn = vi.fn((received: AbortSignal) => {
      signal = received;
      return new Promise<string>(() => {});
    });
    const { unmount } = renderHook(() => usePolling(fn, 1000));
    expect(signal?.aborted).toBe(false);

    unmount();
    expect(signal?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops waiting on unmount, removing the visibility and online listeners", async () => {
    const fn = vi.fn(() => Promise.resolve("fresh"));
    const { unmount } = renderHook(() => usePolling(fn, 1000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    changeVisibility("hidden");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    const removedFromDocument = vi.spyOn(document, "removeEventListener");
    const removedFromWindow = vi.spyOn(window, "removeEventListener");

    unmount();
    expect(removedFromDocument).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
    expect(removedFromWindow).toHaveBeenCalledWith("online", expect.any(Function));
    expect(removedFromWindow).toHaveBeenCalledWith("offline", expect.any(Function));
    expect(vi.getTimerCount()).toBe(0);

    changeVisibility("visible");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("keeps another instance pausing and resuming after one unmounts", async () => {
    const a = vi.fn(() => Promise.resolve("a"));
    const b = vi.fn(() => Promise.resolve("b"));
    const first = renderHook(() => usePolling(a, 1000));
    renderHook(() => usePolling(b, 1000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    changeVisibility("hidden");
    changeOnline(false);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    first.unmount();
    changeVisibility("visible");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(b).toHaveBeenCalledTimes(1);

    changeOnline(true);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(2);
  });

  it("renders on the server as idle, without calling fn", () => {
    const fn = vi.fn(() => Promise.resolve(1));
    function Probe() {
      return usePolling(fn, 1000, { pollWhenHidden: false, pollWhenOffline: false }).status;
    }

    expect(renderOnServer(createElement(Probe))).toBe("idle");
    expect(fn).not.toHaveBeenCalled();
  });

  it("keeps polling while offline with pollWhenOffline", async () => {
    const fn = vi.fn(() => Promise.reject(new Error("offline")));
    changeOnline(false);
    renderHook(() => usePolling(fn, 1000, { pollWhenOffline: true }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(fn).toHaveBeenCalledTimes(4);
  });
});
