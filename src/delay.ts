/**
 * The delay rules and the debounce and throttle state machines that the timer hooks share, so
 * each kind of delay means the same thing in every hook. Internal: not exported from the package.
 *
 * - **One-shot** (`useTimeout`, `useRafTimeout`, `useLongPress`): 0 or more and finite; anything
 *   else turns it off.
 * - **Repeating** (`useInterval`, `useRafInterval`, `useIdle`, `useAsync`'s `pollMs`): more than 0
 *   and finite, since a 0 ms repeat would run as fast as the browser allows; anything else turns
 *   it off.
 * - **Rate-limit** (the debounce and throttle hooks): 0 or less, or `NaN`, is no delay, and
 *   `Infinity` waits until a `flush`, `cancel` or unmount ends it.
 */

/** The delay of a one-shot timer, or `null` when `ms` turns it off. */
export function oneShotDelay(ms: number | null | undefined): number | null {
  return typeof ms === "number" && ms >= 0 && Number.isFinite(ms) ? ms : null;
}

/** The delay of a repeating timer, or `null` when `ms` turns it off. */
export function repeatDelay(ms: number | null | undefined): number | null {
  return typeof ms === "number" && ms > 0 && Number.isFinite(ms) ? ms : null;
}

/** Whether a rate-limit delay of `ms` means no delay at all: 0 or less, or `NaN`. */
export function isNoDelay(ms: number): boolean {
  return !(ms > 0);
}

type Timer = ReturnType<typeof setTimeout> | undefined;

/**
 * `setTimeout` for a rate-limit wait. An infinite wait never fires (`setTimeout` would treat it
 * as 0), and a wait of 0 or less waits for the current task.
 */
function startWait(callback: () => void, ms: number): Timer {
  if (ms === Infinity) return undefined;
  return setTimeout(callback, isNoDelay(ms) ? 0 : ms);
}

/** Schedules a call; each new call replaces the pending one and restarts the wait. */
export interface DebouncedFunction<A extends unknown[]> {
  (...args: A): void;
  /** Drops the pending call, if any. */
  readonly cancel: () => void;
  /** Runs the pending call now, if any. */
  readonly flush: () => void;
}

/**
 * The debounce state lives in this closure rather than in refs, so a hook only has to create it
 * once and hand it the latest `fn` and `ms` after each render. A pending call keeps the delay it
 * was scheduled with. A delay of 0 or less still waits for the current task, so a burst of calls
 * becomes one.
 */
export function createDebounced<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let latest = { fn, ms };
  let timer: Timer;
  let pending: A | undefined;

  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    pending = undefined;
  };
  const flush = () => {
    const args = pending;
    cancel();
    if (args) latest.fn(...args);
  };
  const debounced: DebouncedFunction<A> = Object.assign(
    (...args: A) => {
      clearTimeout(timer);
      pending = args;
      timer = startWait(flush, latest.ms);
    },
    { cancel, flush },
  );
  const update = (nextFn: (...args: A) => void, nextMs: number) => {
    latest = { fn: nextFn, ms: nextMs };
  };
  return { debounced, update };
}

/** Runs at most once every `ms`; see `useThrottledCallback`. */
export interface ThrottledFunction<A extends unknown[]> {
  (...args: A): void;
  /** Drops the pending call, if any, and ends the wait, so the next call starts a new one. */
  readonly cancel: () => void;
  /** Runs the pending call now, if any, and ends the wait. */
  readonly flush: () => void;
}

export interface ThrottleOptions {
  /** Run the call that starts a wait at once. Defaults to `true`. */
  leading?: boolean;
  /** Run the last call made during a wait when it ends. Defaults to `true`. */
  trailing?: boolean;
}

export interface ThrottleSettings<A extends unknown[]> {
  fn: (...args: A) => void;
  ms: number;
  leading: boolean;
  trailing: boolean;
}

export function createThrottled<A extends unknown[]>(settings: ThrottleSettings<A>) {
  let latest = settings;
  let waiting = false;
  let timer: Timer;
  let pending: A | undefined;

  const beginWait = () => {
    waiting = true;
    timer = startWait(endWait, latest.ms);
  };
  const run = (args: A) => {
    latest.fn(...args);
    beginWait();
  };
  const endWait = () => {
    waiting = false;
    const args = pending;
    pending = undefined;
    if (args) run(args);
  };
  const cancel = () => {
    clearTimeout(timer);
    waiting = false;
    pending = undefined;
  };
  const flush = () => {
    const args = pending;
    cancel();
    if (args) latest.fn(...args);
  };
  // `pending` is the call to run when the wait ends, so it is only kept with `trailing`.
  const throttled: ThrottledFunction<A> = Object.assign(
    (...args: A) => {
      if (isNoDelay(latest.ms)) {
        latest.fn(...args);
        return;
      }
      if (!waiting && latest.leading) {
        run(args);
        return;
      }
      if (latest.trailing) pending = args;
      if (!waiting) beginWait();
    },
    { cancel, flush },
  );
  const update = (next: ThrottleSettings<A>) => {
    latest = next;
  };
  return { throttled, update };
}
