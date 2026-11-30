import { useCallback, useEffect } from "react";
import { type AsyncStatus, useAsync } from "./useAsync";

export interface PollingOptions {
  /** Keep polling while the tab is hidden, instead of waiting for it to be shown. */
  pollWhenHidden?: boolean;
  /** Keep polling while the browser is offline, instead of waiting for it to be back online. */
  pollWhenOffline?: boolean;
}

export interface PollingResult<R> {
  readonly status: AsyncStatus;
  /** The result of the last call that succeeded, kept while a newer call is pending. */
  readonly data: R | undefined;
  /** Why the last call failed, until a call succeeds. */
  readonly error: Error | undefined;
  /** Polls now and restarts the wait. Resolves to the result, or `undefined`; never rejects. */
  readonly refresh: () => Promise<R | undefined>;
}

/**
 * Calls `fn` on mount, then again `intervalMs` after each call settles, succeeding or failing,
 * so calls never overlap. Returns `{ status, data, error, refresh }`, as `useAsync` does. `fn`
 * receives an `AbortSignal`, aborted when a newer call starts or the component unmounts.
 *
 * While the tab is hidden or the browser is offline it waits, then polls as soon as both allow
 * it again; `pollWhenHidden` and `pollWhenOffline` keep it polling instead. A delay that is not
 * a positive, finite number, or `null`, calls `fn` once on mount and never again. Changing
 * `intervalMs` restarts the wait. `refresh` polls now and restarts the wait. The latest `fn` is
 * always called, and `refresh` keeps its identity. On the server it renders as `"idle"`.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePolling
 */
export function usePolling<R>(
  fn: (signal: AbortSignal) => Promise<R>,
  intervalMs: number | null,
  options: PollingOptions = {},
): PollingResult<R> {
  const { pollWhenHidden = false, pollWhenOffline = false } = options;
  const { status, data, error, run } = useAsync(fn, {
    pollWhenHidden,
    pollWhenOffline,
    ...(intervalMs === null ? {} : { pollMs: intervalMs }),
  });

  useEffect(() => {
    void run();
  }, [run]);

  // Calls `run` with no arguments, so `onClick={refresh}` doesn't pass the event on to `fn`.
  const refresh = useCallback(() => run(), [run]);

  return { status, data, error, refresh };
}
