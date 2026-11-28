import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createDebounced } from "./delay";
import { localStorageStore } from "./localStorageStore";
import { useLatest } from "./useLatest";
import { isPageVisible, visibilityStore } from "./visibilityStore";

export interface DraftOptions {
  /** How long typing must pause before the draft is saved, in milliseconds. Defaults to 500. */
  saveDelayMs?: number;
}

export interface DraftState {
  /** Whether the draft shown was saved earlier, such as before a reload, and not edited since. */
  readonly restored: boolean;
  /** When the draft was last saved, in milliseconds since the epoch, or `null` if it isn't. */
  readonly savedAt: number | null;
  /** Drops the draft and any pending save, going back to `initialValue`, as after submitting. */
  readonly clear: () => void;
}

/** Sets the draft to a value, or to the result of calling it with the current draft. */
export type SetDraft<T> = (value: T | ((previous: T) => T)) => void;

interface Saved<T> {
  value: T;
  savedAt: number;
}

/** The draft saved as `raw`, or `undefined` when there is none or it isn't a saved draft. */
function parseSaved<T>(raw: string | null): Saved<T> | undefined {
  if (raw === null) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return undefined;
  const saved = parsed as Partial<Saved<T>>;
  return "value" in saved && typeof saved.savedAt === "number" ? (saved as Saved<T>) : undefined;
}

function save(key: string, value: unknown): void {
  localStorageStore.write(key, JSON.stringify({ value, savedAt: Date.now() }));
}

function getServerRaw(): null {
  return null;
}

/**
 * Autosaves a form draft so a reload, a crash or a closed tab doesn't lose it: like `useState`,
 * returns `[draft, setDraft, { restored, savedAt, clear }]`, and saves the draft as JSON in
 * `localStorage` under `key` once changes pause for `saveDelayMs` (default 500). A pending save
 * happens straight away when the page is left or hidden, when `key` changes (under the key it
 * was typed for) and when the component unmounts.
 *
 * On mount, a draft saved earlier comes back, with `restored` true until it is edited; `savedAt`
 * says when the draft was last saved. Call `clear()` after submitting to drop the draft and any
 * pending save and go back to `initialValue`. `saveDelayMs` follows the rate-limit delay rule:
 * 0 or less (or `NaN`) saves once the current task ends, and `Infinity` saves only when the page
 * is left or hidden, `key` changes or the component unmounts. Invalid saved text counts as no
 * draft. `setDraft` and `clear` keep their identity. During server rendering the draft is
 * `initialValue` and not restored.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDraft
 */
export function useDraft<T>(
  key: string,
  initialValue: T,
  options: DraftOptions = {},
): readonly [T, SetDraft<T>, DraftState] {
  const saveDelayMs = options.saveDelayMs ?? 500;
  const raw = useSyncExternalStore(
    localStorageStore.subscribe,
    () => localStorageStore.read(key),
    getServerRaw,
  );
  const saved = useMemo(() => parseSaved<T>(raw), [raw]);
  /** Edits not yet confirmed by a save, for the key they were made under. */
  const [edit, setEdit] = useState<{ key: string; value: T } | null>(null);
  const draft = edit?.key === key ? edit.value : (saved?.value ?? initialValue);

  const [{ debounced, update }] = useState(() => createDebounced(save, saveDelayMs));
  useEffect(() => {
    update(save, saveDelayMs);
  });

  const draftRef = useLatest(draft);
  const keyRef = useLatest(key);

  const setDraft = useCallback<SetDraft<T>>(
    (next) => {
      const value = next instanceof Function ? next(draftRef.current) : next;
      // So a second update before the next render builds on this one.
      draftRef.current = value;
      setEdit({ key: keyRef.current, value });
      debounced(keyRef.current, value);
    },
    [debounced, draftRef, keyRef],
  );

  const clear = useCallback(() => {
    debounced.cancel();
    localStorageStore.write(keyRef.current, null);
    setEdit(null);
  }, [debounced, keyRef]);

  // Save what is pending rather than lose it when the page is left or hidden (mobile browsers
  // may discard a hidden page without a `pagehide`).
  useEffect(() => {
    window.addEventListener("pagehide", debounced.flush);
    const stopVisibility = visibilityStore.subscribe(() => {
      if (!isPageVisible()) debounced.flush();
    });
    return () => {
      window.removeEventListener("pagehide", debounced.flush);
      stopVisibility();
    };
  }, [debounced]);

  // And when the key changes or the component unmounts, saving under the key it was typed for.
  useEffect(() => debounced.flush, [debounced, key]);

  const restored = edit?.key !== key && saved !== undefined;

  return [draft, setDraft, { restored, savedAt: saved?.savedAt ?? null, clear }];
}
