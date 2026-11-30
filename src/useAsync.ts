import { useCallback, useEffect, useRef, useState } from "react";
import { repeatDelay } from "./delay";
import { isOnline, onlineStore } from "./onlineStore";
import { isPageVisible, visibilityStore } from "./visibilityStore";
import { createRuns, toError } from "./run";
import { useLatest } from "./useLatest";

export type AsyncStatus = "idle" | "pending" | "success" | "error";

export interface AsyncState<R> {
  readonly status: AsyncStatus;
  /** The result of the last call that succeeded, kept while a newer call is pending. */
  readonly data: R | undefined;
  /** Why the last call failed, until a call succeeds. */
  readonly error: Error | undefined;
}

export interface AsyncResult<A extends unknown[], R> extends AsyncState<R> {
  /** Starts a call, aborting any call in progress. Resolves to its result, or `undefined`. */
  readonly run: (...args: A) => Promise<R | undefined>;
  /** Aborts the call in progress, if any, and goes back to the status before it. */
  readonly cancel: () => void;
}

export interface RetryOptions {
  /** How many times to retry a failed call. Defaults to 3. */
  count?: number;
  /**
   * The wait before the first retry, in milliseconds; each later one waits twice as long.
   * Defaults to 1000.
   */
  delayMs?: number;
  /** Whether to retry after `error`; `attempt` counts retries from 0. Defaults to always. */
  shouldRetry?: (error: Error, attempt: number) => boolean;
}

export interface AsyncOptions {
  /** Retry a failed call before reporting it as an error. */
  retry?: RetryOptions;
  /** Run again, with the same arguments, this many milliseconds after each call settles. */
  pollMs?: number;
  /** Keep polling while the tab is hidden, instead of waiting for it to be shown. */
  pollWhenHidden?: boolean;
  /**
   * Keep polling while the browser is offline. Defaults to `true`; pass `false` to wait until
   * it is back online.
   */
  pollWhenOffline?: boolean;
}

interface State<R> extends AsyncState<R> {
  /** The status to go back to if the pending call is cancelled. */
  settled: AsyncStatus;
}

/** Waits `ms`, or rejects as soon as `signal` aborts. */
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(new Error("Aborted"));
      },
      { once: true },
    );
  });
}

/**
 * Runs an async function on demand and tracks it: returns `{ status, data, error, run,
 * cancel }`. `run(...args)` calls `fn` with an `AbortSignal` and the arguments; starting a
 * new call aborts the one in progress, and only the newest call's result counts. `data` keeps
 * the last successful result while a new call is pending. `run` resolves to the result, or to
 * `undefined` when the call failed, was superseded or was cancelled, and never rejects. Errors
 * are wrapped in `Error` if needed, and an aborted call is not an error. `cancel` and unmounting
 * abort the call in progress. The latest `fn` is always called, and `run` and `cancel` keep
 * their identity.
 *
 * With `retry`, a failed call is retried up to `retry.count` times, waiting `retry.delayMs` and
 * then twice as long before each next try, while `status` stays `"pending"`; `shouldRetry` can
 * stop early, and aborting stops the retries. With `pollMs`, each call that settles (succeeding
 * or failing) is followed `pollMs` later by another with the same arguments; while the tab is
 * hidden it waits for it to be shown, unless `pollWhenHidden`, and with `pollWhenOffline: false`
 * it waits while the browser is offline too. A new `run` or a new `pollMs` restarts the wait,
 * and `cancel` and unmounting stop polling. Without options it neither retries nor polls.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useAsync
 */
export function useAsync<A extends unknown[], R>(
  fn: (signal: AbortSignal, ...args: A) => Promise<R>,
  options: AsyncOptions = {},
): AsyncResult<A, R> {
  const [state, setState] = useState<State<R>>({
    status: "idle",
    settled: "idle",
    data: undefined,
    error: undefined,
  });
  /** The calls so far; only the latest one's result counts. */
  const [runs] = useState(createRuns);
  const latest = useLatest(fn);
  const latestOptions = useLatest(options);

  /** Calls `fn`, retrying failures as `retry` says, until it succeeds or gives up. */
  const attempt = useCallback(
    async (signal: AbortSignal, args: A): Promise<R> => {
      for (let retries = 0; ; retries++) {
        try {
          // Inside the try, so a function that throws instead of rejecting is caught too.
          return await latest.current(signal, ...args);
        } catch (thrown) {
          const { retry } = latestOptions.current;
          if (!retry || signal.aborted) throw thrown;
          const { count = 3, delayMs = 1000, shouldRetry } = retry;
          if (retries >= count || (shouldRetry && !shouldRetry(toError(thrown), retries))) {
            throw thrown;
          }
          await wait(delayMs * 2 ** retries, signal);
        }
      }
    },
    [latest, latestOptions],
  );

  /** Cancels the poll that is waiting (for its timer, the tab or the connection), if any. */
  const cancelPoll = useRef<(() => void) | undefined>(undefined);
  const stopPolling = () => {
    cancelPoll.current?.();
    cancelPoll.current = undefined;
  };
  /** The arguments to poll with: the latest call's, until `cancel` or unmount. */
  const pollArgs = useRef<A | undefined>(undefined);

  /**
   * Schedules the next poll, if polling: `start(...args)` after `pollMs`, once the tab and the
   * connection allow it, as the options say. `start` stops the wait before it calls `fn`.
   */
  const schedulePoll = useCallback(
    (args: A, start: (...args: A) => Promise<R | undefined>) => {
      const delay = repeatDelay(latestOptions.current.pollMs);
      if (delay === null) return;
      const canPoll = () => {
        const { pollWhenHidden = false, pollWhenOffline = true } = latestOptions.current;
        return (pollWhenHidden || isPageVisible()) && (pollWhenOffline || isOnline());
      };
      const id = setTimeout(() => {
        if (canPoll()) {
          void start(...args);
          return;
        }
        // Hidden or offline: poll as soon as both allow it again.
        const onChange = () => {
          if (canPoll()) void start(...args);
        };
        const stopWatchingVisibility = visibilityStore.subscribe(onChange);
        const stopWatchingOnline = onlineStore.subscribe(onChange);
        cancelPoll.current = () => {
          stopWatchingVisibility();
          stopWatchingOnline();
        };
      }, delay);
      cancelPoll.current = () => {
        clearTimeout(id);
      };
    },
    [latestOptions],
  );

  const run = useCallback(
    async function start(...args: A): Promise<R | undefined> {
      stopPolling();
      pollArgs.current = args;
      const call = runs.start();
      setState((previous) => ({ ...previous, status: "pending" }));
      try {
        const data = await attempt(call.signal, args);
        if (!call.isLatest()) return undefined;
        setState({ status: "success", settled: "success", data, error: undefined });
        schedulePoll(args, start);
        return data;
      } catch (thrown) {
        if (!call.isLatest()) return undefined;
        const error = toError(thrown);
        setState((previous) => ({ ...previous, status: "error", settled: "error", error }));
        schedulePoll(args, start);
        return undefined;
      } finally {
        call.finish();
      }
    },
    [attempt, runs, schedulePoll],
  );

  const cancel = useCallback(() => {
    stopPolling();
    pollArgs.current = undefined;
    if (!runs.abort()) return;
    setState((previous) => ({ ...previous, status: previous.settled }));
  }, [runs]);

  // A new `pollMs` restarts the wait, or starts or stops polling, once a call has settled; a
  // call in progress reads it when it settles.
  const { pollMs } = options;
  useEffect(() => {
    const args = pollArgs.current;
    if (!args || runs.busy()) return;
    stopPolling();
    schedulePoll(args, run);
  }, [pollMs, run, runs, schedulePoll]);

  useEffect(
    () => () => {
      stopPolling();
      pollArgs.current = undefined;
      runs.abort();
    },
    [runs],
  );

  return { status: state.status, data: state.data, error: state.error, run, cancel };
}
