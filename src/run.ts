/**
 * What the async hooks share about running a call: turning what it threw into an `Error`, and
 * keeping only the latest of a series of calls. Internal: not exported from the package.
 */

/**
 * `thrown` as an `Error`: an `Error` or a `DOMException` (which browsers reject with, such as
 * `NotAllowedError`, and which isn't an `Error` in every environment) as it is, anything else
 * wrapped in one.
 */
export function toError(thrown: unknown): Error {
  if (thrown instanceof Error || thrown instanceof DOMException) return thrown;
  return new Error(String(thrown));
}

/** Calls `fn` now, as a promise, so a function that throws instead of rejecting is the same. */
export function attempt<T>(fn: () => T | PromiseLike<T>): Promise<T> {
  return new Promise<T>((resolve) => {
    resolve(fn());
  });
}

/** One call in a series; see `createRuns`. */
export interface Run {
  /** Aborted when a newer call starts, or when the series is aborted. */
  readonly signal: AbortSignal;
  /** Whether this is still the latest call, so its result counts. */
  readonly isLatest: () => boolean;
  /** Marks this call as done, if it is still the latest; returns whether it was. */
  readonly finish: () => boolean;
}

/** A series of calls where only the latest counts. */
export interface Runs {
  /** Starts a call, aborting the one in progress, if any. */
  readonly start: () => Run;
  /** Aborts the call in progress, if any; returns whether there was one. */
  readonly abort: () => boolean;
  /** Whether a call is in progress. */
  readonly busy: () => boolean;
}

/**
 * Tracks a series of calls, such as fetches for the latest input, so a slow early result can't
 * overwrite a newer one: starting a call aborts the one before, and only the latest may settle.
 */
export function createRuns(): Runs {
  let current: AbortController | null = null;
  return {
    start() {
      current?.abort();
      const controller = new AbortController();
      current = controller;
      const isLatest = () => current === controller;
      return {
        signal: controller.signal,
        isLatest,
        finish() {
          if (!isLatest()) return false;
          current = null;
          return true;
        },
      };
    },
    abort() {
      if (!current) return false;
      current.abort();
      current = null;
      return true;
    },
    busy: () => current !== null,
  };
}
