import { onTestFinished, vi } from "vitest";

export interface ShareSetup {
  /** Whether the browser also has `navigator.canShare`. Defaults to `true`. */
  canShare?: boolean;
}

/**
 * jsdom has no Web Share API, so this stands in for `navigator.share` and `navigator.canShare`
 * until the test finishes. Both are spies: `share` resolves at once and `canShare` returns
 * `true`, unless the test changes them (`share.mockRejectedValueOnce(...)`, or `hold()` to keep
 * the next share pending, as while the share sheet is open).
 */
export function installShare(setup: ShareSetup = {}) {
  const share = vi.fn<(data?: ShareData) => Promise<void>>(() => Promise.resolve());
  const canShare = vi.fn<(data?: ShareData) => boolean>(() => true);
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  if (setup.canShare ?? true) {
    Object.defineProperty(navigator, "canShare", { value: canShare, configurable: true });
  }
  onTestFinished(() => {
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "canShare");
  });

  return {
    share,
    canShare,
    /**
     * Keeps the next share pending, as while the user looks at the share sheet; settle it with
     * the returned `resolve` or `reject`.
     */
    hold() {
      let settle!: { resolve: () => void; reject: (reason: unknown) => void };
      share.mockImplementationOnce(
        () =>
          new Promise<void>((resolve, reject) => {
            settle = { resolve, reject };
          }),
      );
      return {
        resolve: () => {
          settle.resolve();
        },
        reject: (reason: unknown) => {
          settle.reject(reason);
        },
      };
    },
  };
}
