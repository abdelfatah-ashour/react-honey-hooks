import { useEffect, useRef } from "react";

/** What `attach` returns: how to undo it, if anything needs undoing. */
type Detach = (() => void) | undefined;

interface Attached<T> {
  target: T;
  key: readonly unknown[];
  detach: Detach;
}

/**
 * Keeps `attach` applied to whatever `getTarget` returns, usually a ref's element, for hooks that
 * observe or listen to an element. Internal: not exported from the package.
 *
 * It checks after every render, because a ref's element can change without anything else
 * changing. When the target or any value in `key` (compared with `Object.is`) has changed, it
 * detaches from the old target and attaches to the new one; a `null` target means nothing is
 * attached. It detaches when the component unmounts. `attach` and `getTarget` are read from the
 * render being committed, so they don't need to be memoised. `getTarget` is only called in
 * effects, never during rendering.
 */
export function useRefTarget<T>(
  getTarget: () => T | null | undefined,
  key: readonly unknown[],
  attach: (target: T) => Detach,
): void {
  const attached = useRef<Attached<T> | null>(null);

  useEffect(() => {
    const target = getTarget() ?? null;
    const current = attached.current;
    if (current === null ? target === null : current.target === target && sameKey(current, key)) {
      return;
    }
    detach(attached);
    if (target === null) return;
    attached.current = { target, key, detach: attach(target) };
  });

  useEffect(
    () => () => {
      detach(attached);
    },
    [],
  );
}

function sameKey(attached: Attached<unknown>, key: readonly unknown[]): boolean {
  return (
    attached.key.length === key.length && attached.key.every((value, i) => Object.is(value, key[i]))
  );
}

function detach<T>(attached: { current: Attached<T> | null }): void {
  const current = attached.current;
  attached.current = null;
  current?.detach?.();
}
