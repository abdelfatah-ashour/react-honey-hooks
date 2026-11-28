import { type RefObject } from "react";
import { useDrop } from "./useDrop";

export interface FileDropOptions {
  /**
   * The files to accept, as in `<input type="file" accept>`: MIME types (`"image/png"`),
   * wildcards (`"image/*"`) and extensions (`".pdf"`), comma-separated. Defaults to any file.
   */
  accept?: string;
  /** Set to `false` to stop handling drags and drops. Defaults to `true`. */
  enabled?: boolean;
  /** Accept several files at once. When false, only the first accepted file is. Defaults to `true`. */
  multiple?: boolean;
}

export interface FileDrop {
  /** Whether files are being dragged over the element. */
  readonly isOver: boolean;
}

/** Whether `file` matches one of the `accept` patterns; extensions ignore case. */
function matches(file: File, patterns: string[]): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return patterns.some((pattern) => {
    if (pattern.startsWith(".")) return name.endsWith(pattern);
    if (pattern.endsWith("/*")) return type.startsWith(pattern.slice(0, -1));
    return type === pattern;
  });
}

/** Splits dropped files into accepted and rejected. */
function sort(files: File[], { accept, multiple = true }: FileDropOptions) {
  const patterns = (accept ?? "")
    .split(",")
    .map((pattern) => pattern.trim().toLowerCase())
    .filter(Boolean);
  const accepted: File[] = [];
  const rejected: File[] = [];
  for (const file of files) {
    const fits = patterns.length === 0 || matches(file, patterns);
    if (fits && (multiple || accepted.length === 0)) accepted.push(file);
    else rejected.push(file);
  }
  return { accepted, rejected };
}

/**
 * Turns the element held by `ref` into a drop zone for files: returns `{ isOver }`, whether files
 * are being dragged over it, and calls `onDrop(accepted, rejected)` with the dropped files, split
 * by `accept` (as in `<input type="file">`) and `multiple`. Moving across the element's children
 * doesn't make `isOver` flicker. Drags without files, such as text or links, are ignored, and a
 * dropped file isn't opened by the browser. The latest `onDrop` is always called; listeners
 * follow the ref to a new element and are removed on unmount or while `enabled` is false.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useFileDrop
 */
export function useFileDrop(
  ref: RefObject<HTMLElement | null>,
  onDrop: (accepted: File[], rejected: File[]) => void,
  options: FileDropOptions = {},
): FileDrop {
  // `useDrop` with only `onFiles` handles drags that carry files and ignores the rest.
  return useDrop(ref, {
    enabled: options.enabled,
    onFiles(files) {
      const { accepted, rejected } = sort(files, options);
      onDrop(accepted, rejected);
    },
  });
}
