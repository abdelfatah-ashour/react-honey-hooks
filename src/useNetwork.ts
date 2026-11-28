import { useMemo, useState, useSyncExternalStore } from "react";
import { isOnline, onlineChanges, onlineStore } from "./onlineStore";

/** What `navigator.connection` reports, in the browsers that have it (Chromium-based ones). */
interface NetworkInformation extends EventTarget {
  readonly effectiveType?: string;
  readonly downlink?: number;
  readonly rtt?: number;
  readonly saveData?: boolean;
  readonly type?: string;
}

/** The browser's connection; the details are `undefined` where the browser doesn't report them. */
export interface NetworkState {
  /** Whether the browser has a network connection (`navigator.onLine`). */
  readonly online: boolean;
  /** When `online` last changed while the component was mounted, or `null` if it hasn't. */
  readonly since: Date | null;
  /** How fast the connection behaves: `"slow-2g"`, `"2g"`, `"3g"` or `"4g"`. */
  readonly effectiveType: string | undefined;
  /** Estimated bandwidth, in megabits per second. */
  readonly downlink: number | undefined;
  /** Estimated round-trip time, in milliseconds. */
  readonly rtt: number | undefined;
  /** Whether the user asked for reduced data use. */
  readonly saveData: boolean | undefined;
  /** The kind of connection, such as `"wifi"` or `"cellular"`. */
  readonly type: string | undefined;
}

type Status = Omit<NetworkState, "since">;

/** The status, plus how many online changes the store has seen and when the last one was. */
interface Snapshot extends Status {
  readonly changes: number;
  readonly changedAt: Date | null;
}

function connection(): NetworkInformation | undefined {
  return (navigator as Navigator & { connection?: NetworkInformation }).connection;
}

function subscribe(onChange: () => void): () => void {
  const details = connection();
  const stop = onlineStore.subscribe(onChange);
  details?.addEventListener("change", onChange);
  return () => {
    stop();
    details?.removeEventListener("change", onChange);
  };
}

let last: Snapshot | undefined;

/** The current status, as the same object while nothing in it has changed. */
function getSnapshot(): Snapshot {
  const details = connection();
  const { count, at } = onlineChanges();
  const next: Snapshot = {
    online: isOnline(),
    effectiveType: details?.effectiveType,
    downlink: details?.downlink,
    rtt: details?.rtt,
    saveData: details?.saveData,
    type: details?.type,
    changes: count,
    changedAt: at,
  };
  const keys = Object.keys(next) as (keyof Snapshot)[];
  if (!last || keys.some((key) => last?.[key] !== next[key])) last = next;
  return last;
}

/** The server can't see the user's connection, so it assumes the common case. */
const SERVER_STATUS: Snapshot = {
  online: true,
  effectiveType: undefined,
  downlink: undefined,
  rtt: undefined,
  saveData: undefined,
  type: undefined,
  changes: 0,
  changedAt: null,
};

/**
 * Describes the browser's network connection: whether it is online, when that last changed,
 * and, in browsers that report them (Chromium-based ones), how fast it is and whether the user
 * asked to save data. It re-renders on the `online` and `offline` events and when the connection
 * changes, and returns the same object while nothing has. The details are `undefined` where the
 * browser doesn't report them. On the server and while hydrating it reports online, with no
 * details.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useNetwork
 */
export function useNetwork(): NetworkState {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATUS);
  // Changes before this component mounted don't count, so `since` starts `null`.
  const [mountedAt] = useState(() => onlineChanges().count);
  return useMemo(() => {
    const { changes, changedAt, ...status } = snapshot;
    return { ...status, since: changes > mountedAt ? changedAt : null };
  }, [snapshot, mountedAt]);
}
