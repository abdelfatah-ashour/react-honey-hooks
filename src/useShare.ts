import { useCallback, useState } from "react";
import { attempt, toError } from "./run";
import { useSupported } from "./useSupported";

export interface Share {
  /**
   * Opens the browser's share sheet with `data`; resolves `true` once shared, and `false` if the
   * user cancels (leaving `error` as `null`) or the share fails (setting `error`).
   */
  readonly share: (data: ShareData) => Promise<boolean>;
  /** Whether the browser can share `data`, such as these files; `false` where it can't tell. */
  readonly canShare: (data: ShareData) => boolean;
  /** Whether the browser has the Web Share API; `true` on the server and while hydrating. */
  readonly isSupported: boolean;
  /** Why the last share failed, or `null` if it succeeded, was cancelled or none was made. */
  readonly error: Error | null;
}

function hasShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

function canShare(data: ShareData): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare(data)
  );
}

/**
 * Shares text, a link or files through the device's share sheet, with the Web Share API.
 * `share(data)` resolves `true` once shared. If the user closes the sheet it resolves `false`
 * with no `error`; if the browser refuses (such as a call made outside a user action) or has no
 * Web Share API, it resolves `false` and sets `error`. It never throws. `canShare(data)` asks
 * whether the browser can share `data`, and is `false` where the browser can't say.
 * `isSupported` is `true` on the server and while hydrating, then the browser's answer, so show
 * a fallback such as copying the link where it is `false`. `share` and `canShare` keep their
 * identity.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useShare
 */
export function useShare(): Share {
  const isSupported = useSupported(hasShare);
  const [error, setError] = useState<Error | null>(null);

  const share = useCallback(async (data: ShareData) => {
    try {
      await attempt(() => {
        if (!hasShare()) throw new Error("The Web Share API is not available in this browser.");
        return navigator.share(data);
      });
      setError(null);
      return true;
    } catch (thrown) {
      const failure = toError(thrown);
      // Closing the share sheet rejects with an AbortError: the user's choice, not a failure.
      setError(failure.name === "AbortError" ? null : failure);
      return false;
    }
  }, []);

  return { share, canShare, isSupported, error };
}
