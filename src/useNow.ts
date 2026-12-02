import { useEffect, useState } from "react";
import { repeatDelay } from "./delay";
import { useIsClient } from "./useIsClient";

/** How many whole intervals have passed since the Unix epoch at `time`. */
function period(time: number, interval: number): number {
  return Math.floor(time / interval);
}

/** Whether a boundary of `interval` has passed since `date`, so it is out of date. */
function isBehind(date: Date, interval: number | null): boolean {
  return interval !== null && period(date.getTime(), interval) < period(Date.now(), interval);
}

/**
 * Returns the current time as a `Date`, updated every `intervalMs` milliseconds (every second by
 * default). Returns `null` during server rendering and on the first render while hydrating, as
 * the server's clock never matches the browser's, then the time from the next render on.
 *
 * Ticks land on multiples of `intervalMs` since the Unix epoch, so every `useNow(1000)` on the
 * page ticks together on the second. Pass `null` to stop ticking; any interval that is not a
 * positive, finite number also stops it. A stopped clock keeps its last date, and catches up
 * at once when it starts again after a tick was missed.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useNow
 */
export function useNow(intervalMs: number | null = 1000): Date | null {
  const isClient = useIsClient();
  const interval = repeatDelay(intervalMs);
  const [state, setState] = useState(() => ({ now: new Date(), interval }));

  // A new interval catches up during this render, so a clock that starts again after a pause
  // never shows the old time.
  if (state.interval !== interval) {
    setState({ now: isBehind(state.now, interval) ? new Date() : state.now, interval });
  }

  useEffect(() => {
    if (interval === null) return;
    // A chain of timeouts rather than an interval, so each tick lines up with the next boundary
    // again even when the last one came late.
    let id: ReturnType<typeof setTimeout>;
    const scheduleTick = () => {
      const scheduledAt = Date.now();
      id = setTimeout(
        () => {
          // A timer can fire a few ms early (Firefox's do), before the boundary it aimed at.
          // Ticking then would show the old second again, so it waits out the rest instead. A
          // boundary crossed either way counts, so a wall clock set back ticks on time too.
          if (period(Date.now(), interval) !== period(scheduledAt, interval)) {
            setState({ now: new Date(), interval });
          }
          scheduleTick();
        },
        interval - (scheduledAt % interval),
      );
    };
    scheduleTick();
    return () => {
      clearTimeout(id);
    };
  }, [interval]);

  return isClient ? state.now : null;
}
