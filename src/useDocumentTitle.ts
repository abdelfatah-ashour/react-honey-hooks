import { useEffect } from "react";
import { useLatest } from "./useLatest";

export interface DocumentTitleOptions {
  /** Put back the title from before the component mounted when it unmounts. Defaults to `false`. */
  restoreOnUnmount?: boolean;
}

/**
 * Sets the document's title (the browser tab's text) to `title`, and again whenever it
 * changes. With `restoreOnUnmount`, the title from before the component mounted is put back
 * when it unmounts; otherwise the title stays. It does nothing during server rendering. In
 * React 19 you can also render a `<title>` element; this hook works in React 18 too, and adds
 * the restore option.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDocumentTitle
 */
export function useDocumentTitle(
  title: string,
  { restoreOnUnmount = false }: DocumentTitleOptions = {},
): void {
  const restore = useLatest(restoreOnUnmount);

  // Declared before the effect that sets the title, so it records the title from before.
  useEffect(() => {
    const previous = document.title;
    return () => {
      // The latest `restoreOnUnmount` at unmount decides, so this reads the ref here on purpose.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      if (restore.current) document.title = previous;
    };
  }, [restore]);

  useEffect(() => {
    document.title = title;
  }, [title]);
}
