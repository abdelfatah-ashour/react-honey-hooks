import { onTestFinished, vi } from "vitest";

export interface StorageManagerSetup {
  /** Whether storage is already persistent. Defaults to `false`. */
  persisted?: boolean;
  /** Whether `persist()` is granted. Defaults to `true`. */
  grant?: boolean;
  /** Bytes used. Defaults to 0. */
  usage?: number;
  /** Bytes available. Defaults to 0. */
  quota?: number;
}

/**
 * jsdom has no `navigator.storage`, so this stands in for the Storage API's `persisted`,
 * `persist` and `estimate` until the test finishes. Change what they report with the returned
 * setters; each method is a spy.
 */
export function installStorageManager(setup: StorageManagerSetup = {}) {
  const state = {
    persisted: setup.persisted ?? false,
    grant: setup.grant ?? true,
    usage: setup.usage ?? 0,
    quota: setup.quota ?? 0,
  };
  const storage = {
    persisted: vi.fn(() => Promise.resolve(state.persisted)),
    persist: vi.fn(() => {
      if (state.grant) state.persisted = true;
      return Promise.resolve(state.persisted);
    }),
    estimate: vi.fn((): Promise<StorageEstimate> =>
      Promise.resolve({ usage: state.usage, quota: state.quota }),
    ),
  };
  Object.defineProperty(navigator, "storage", { value: storage, configurable: true });
  onTestFinished(() => {
    Reflect.deleteProperty(navigator, "storage");
  });

  return {
    storage,
    /** Sets whether a later `persist()` is granted. */
    setGrant(grant: boolean) {
      state.grant = grant;
    },
    /** Sets what a later `estimate()` reports. */
    setEstimate(usage: number, quota: number) {
      state.usage = usage;
      state.quota = quota;
    },
  };
}
