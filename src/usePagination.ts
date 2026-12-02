import { useState } from "react";
import { useLatest } from "./useLatest";

export interface PaginationOptions {
  /** How many items there are in all. */
  total: number;
  /** How many items fit on a page. Defaults to 10, and follows the value when it changes. */
  pageSize?: number;
  /** The page to start on, counted from 1. Defaults to 1; later values are ignored. */
  initialPage?: number;
}

export interface Pagination {
  /** The current page, counted from 1. */
  readonly page: number;
  /** How many items fit on a page. */
  readonly pageSize: number;
  /** How many pages there are: at least 1, even with no items. */
  readonly pageCount: number;
  /** The index of the current page's first item, to slice the items from. */
  readonly offset: number;
  /** Moves to the next page; does nothing on the last. */
  readonly next: () => void;
  /** Moves to the previous page; does nothing on the first. */
  readonly prev: () => void;
  /** Moves to `page`, kept within the first and last pages; NaN is ignored. */
  readonly goTo: (page: number) => void;
  /** Changes the page size, staying on the page that shows the current first item. */
  readonly setPageSize: (pageSize: number) => void;
  readonly isFirst: boolean;
  readonly isLast: boolean;
}

interface Stored {
  /** The page, counted from 1. Kept in range when read, so it may be past the last page. */
  page: number;
  pageSize: number;
  /** The `pageSize` option `pageSize` last came from, to notice when the option changes. */
  option: number;
}

/** `size` truncated, or `undefined` when that leaves fewer than 1 item (or NaN). */
function toPageSize(size: number): number | undefined {
  const items = Math.trunc(size);
  return items >= 1 ? items : undefined;
}

/** How many pages `total` items fill: at least 1, even with no items or a NaN total. */
function countPages(total: number, pageSize: number): number {
  const pages = Math.ceil(Math.trunc(total) / pageSize);
  return pages >= 1 ? pages : 1;
}

/** The index of the first item on `page`: 0 on page 1, even when `pageSize` is `Infinity`. */
function offsetOf(page: number, pageSize: number): number {
  return page > 1 ? (page - 1) * pageSize : 0;
}

function clamp(page: number, pageCount: number): number {
  return Math.min(Math.max(page, 1), pageCount);
}

/**
 * Splits `total` items into pages: returns `{ page, pageSize, pageCount, offset, next, prev,
 * goTo, setPageSize, isFirst, isLast }`, with `page` counted from 1 and `offset` the index to
 * slice the items from. The page always stays within range: `next` on the last page and `prev`
 * on the first do nothing, `goTo` keeps its target in range, and if `total` or `pageSize`
 * leaves fewer pages the page moves to the new last page. `setPageSize` keeps the current
 * first item on screen. `NaN`, negative and fractional input is ignored or truncated. `next`,
 * `prev`, `goTo` and `setPageSize` keep their identity.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePagination
 */
export function usePagination({
  total,
  pageSize = 10,
  initialPage = 1,
}: PaginationOptions): Pagination {
  const option = toPageSize(pageSize) ?? 10;
  const [state, setStored] = useState<Stored>(() => ({
    page: Number.isNaN(initialPage) ? 1 : Math.trunc(initialPage),
    pageSize: option,
    option,
  }));
  let stored = state;
  if (stored.option !== option) {
    // A new `pageSize` option replaces the current size, even one from `setPageSize`.
    stored = { ...stored, pageSize: option, option };
    setStored(stored);
  }
  const latestTotal = useLatest(total);

  const [actions] = useState(() => {
    /** Moves to the page `to` returns for the current page and size, kept in range. */
    const update = (to: (page: number, pageSize: number) => number, newPageSize?: number) => {
      setStored((current) => {
        const from = clamp(current.page, countPages(latestTotal.current, current.pageSize));
        const target = Math.trunc(to(from, current.pageSize));
        if (Number.isNaN(target)) return current;
        const size = newPageSize ?? current.pageSize;
        const page = clamp(target, countPages(latestTotal.current, size));
        // The same state object lets React skip the re-render.
        return page === current.page && size === current.pageSize
          ? current
          : { ...current, page, pageSize: size };
      });
    };
    return {
      next: () => {
        update((page) => page + 1);
      },
      prev: () => {
        update((page) => page - 1);
      },
      goTo: (page: number) => {
        update(() => page);
      },
      setPageSize: (size: number) => {
        const items = toPageSize(size);
        if (items === undefined) return;
        update((page, current) => Math.floor(offsetOf(page, current) / items) + 1, items);
      },
    };
  });

  const pageCount = countPages(total, stored.pageSize);
  const page = clamp(stored.page, pageCount);
  return {
    page,
    pageSize: stored.pageSize,
    pageCount,
    offset: offsetOf(page, stored.pageSize),
    ...actions,
    isFirst: page === 1,
    isLast: page === pageCount,
  };
}
