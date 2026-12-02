import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderOnServer } from "./testing/renderOnServer";
import { useNow } from "./useNow";

interface IntervalProps {
  intervalMs: number | null;
}

/** Widens the initial props so later renders can switch between an interval and `null`. */
function intervalProps(intervalMs: number | null): IntervalProps {
  return { intervalMs };
}

/** Moves the clock on by `ms`, running the timers that come due on the way. */
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T10:00:00.400Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useNow", () => {
  it("returns the current time from the first render in an app without server rendering", () => {
    const { result } = renderHook(() => useNow());

    expect(result.current).toEqual(new Date("2026-01-01T10:00:00.400Z"));
  });

  it("renders once on mount, without catching up to a time it already has", () => {
    const rendered: (Date | null)[] = [];
    renderHook(() => {
      rendered.push(useNow());
    });

    expect(rendered).toEqual([new Date("2026-01-01T10:00:00.400Z")]);
  });

  it("renders null on the server, where window and document don't exist, without a timer", () => {
    function Clock() {
      return String(useNow());
    }

    expect(renderOnServer(createElement(Clock))).toBe("null");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is null while hydrating, so it matches the server, then the current time", async () => {
    function Clock() {
      return useNow()?.toISOString() ?? "no time yet";
    }
    const container = document.createElement("div");
    container.innerHTML = renderOnServer(createElement(Clock));
    const errors = vi.spyOn(console, "error");
    const rendered: string[] = [];
    function Recorder() {
      const text = Clock();
      rendered.push(text);
      return text;
    }

    const root = await act(() => hydrateRoot(container, createElement(Recorder)));

    expect(rendered[0]).toBe("no time yet");
    expect(container.textContent).toBe("2026-01-01T10:00:00.400Z");
    expect(errors).not.toHaveBeenCalled();
    act(() => {
      root.unmount();
    });
  });

  it("ticks on the next multiple of intervalMs, then on every one after it", () => {
    const { result } = renderHook(() => useNow(1000));

    advance(599);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:00.400Z"));

    advance(1);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:01.000Z"));

    advance(1000);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:02.000Z"));
  });

  it("ticks together with another instance mounted later in the same second", () => {
    const first = renderHook(() => useNow(1000));
    advance(300);
    const second = renderHook(() => useNow(1000));

    advance(300);

    expect(first.result.current).toEqual(new Date("2026-01-01T10:00:01.000Z"));
    expect(second.result.current).toEqual(new Date("2026-01-01T10:00:01.000Z"));
  });

  it("lines up with the boundary again after a tick that comes late", () => {
    const { result } = renderHook(() => useNow(1000));
    // The wall clock moves on 300 ms without the timer, so the first tick comes 300 ms late,
    // as it does in a background tab or after the computer sleeps.
    vi.setSystemTime(new Date("2026-01-01T10:00:00.700Z"));

    advance(600);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:01.300Z"));

    advance(699);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:01.300Z"));
    advance(1);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:02.000Z"));
  });

  it("doesn't tick before the boundary when a timer fires a few ms early", () => {
    const rendered: (Date | null)[] = [];
    renderHook(() => {
      rendered.push(useNow(1000));
    });
    // Setting the wall clock back makes the next timer fire 5 ms before the second it aims
    // at, as Firefox's timers sometimes do.
    vi.setSystemTime(new Date("2026-01-01T10:00:00.395Z"));
    advance(600);
    advance(5);
    // And the next one 3 ms before 10:00:02.
    vi.setSystemTime(new Date("2026-01-01T10:00:00.997Z"));
    advance(1000);
    advance(3);
    advance(1000);

    // Each second once, in order: no early tick showing the old second, and none skipped.
    expect(rendered).toEqual([
      new Date("2026-01-01T10:00:00.400Z"),
      new Date("2026-01-01T10:00:01.000Z"),
      new Date("2026-01-01T10:00:02.000Z"),
      new Date("2026-01-01T10:00:03.000Z"),
    ]);
  });

  it("ticks on the first boundary after the wall clock is set back an hour", () => {
    const { result } = renderHook(() => useNow(1000));
    vi.setSystemTime(new Date("2026-01-01T09:00:00.400Z"));

    advance(600);
    expect(result.current).toEqual(new Date("2026-01-01T09:00:01.000Z"));
    advance(1000);
    expect(result.current).toEqual(new Date("2026-01-01T09:00:02.000Z"));
  });

  it("keeps the date and ticks on the new interval's boundary when intervalMs changes", () => {
    const { result, rerender } = renderHook(({ intervalMs }) => useNow(intervalMs), {
      initialProps: intervalProps(1000),
    });
    advance(600);

    rerender({ intervalMs: 5000 });
    expect(result.current).toEqual(new Date("2026-01-01T10:00:01.000Z"));

    advance(3999);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:01.000Z"));
    advance(1);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:05.000Z"));
    advance(5000);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:10.000Z"));
  });

  it("leaves no timer running after it unmounts", () => {
    const { unmount } = renderHook(() => useNow(1000));
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it.each([null, 0, -1000, Number.NaN, Number.POSITIVE_INFINITY])(
    "stops ticking but keeps the last date when intervalMs is %s",
    (stopped) => {
      const { result, rerender } = renderHook(({ intervalMs }) => useNow(intervalMs), {
        initialProps: intervalProps(1000),
      });
      advance(600);

      rerender({ intervalMs: stopped });

      expect(vi.getTimerCount()).toBe(0);
      advance(10_000);
      expect(result.current).toEqual(new Date("2026-01-01T10:00:01.000Z"));
    },
  );

  it("returns the current time without a timer when it mounts stopped", () => {
    const { result } = renderHook(() => useNow(null));

    expect(result.current).toEqual(new Date("2026-01-01T10:00:00.400Z"));
    expect(vi.getTimerCount()).toBe(0);
  });

  it("catches up at once when it resumes after a boundary has passed, then ticks on them", () => {
    const { result, rerender } = renderHook(({ intervalMs }) => useNow(intervalMs), {
      initialProps: intervalProps(null),
    });
    advance(5000);

    rerender({ intervalMs: 1000 });
    expect(result.current).toEqual(new Date("2026-01-01T10:00:05.400Z"));

    advance(599);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:05.400Z"));
    advance(1);
    expect(result.current).toEqual(new Date("2026-01-01T10:00:06.000Z"));
  });
});
