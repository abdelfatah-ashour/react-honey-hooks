import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { onTestFinished, vi } from "vitest";

/**
 * jsdom has no IndexedDB, so this installs `fake-indexeddb`, a full implementation of the spec,
 * as `indexedDB` and `IDBKeyRange` until the test finishes. Each call starts with no databases,
 * like a fresh browser profile. It runs on real timers: don't fake them while it works.
 */
export function installIndexedDB(): IDBFactory {
  const factory = new IDBFactory();
  vi.stubGlobal("indexedDB", factory);
  vi.stubGlobal("IDBKeyRange", IDBKeyRange);
  onTestFinished(() => {
    vi.unstubAllGlobals();
  });
  return factory;
}
