import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { usePagination } from "./usePagination";

describe("usePagination", () => {
  it("starts on the first page of 10 items", () => {
    const { result } = renderHook(() => usePagination({ total: 45 }));

    expect(result.current).toMatchObject({
      page: 1,
      pageSize: 10,
      pageCount: 5,
      offset: 0,
      isFirst: true,
      isLast: false,
    });
  });

  it("next and prev move between pages, and stay put at both ends", () => {
    const { result } = renderHook(() => usePagination({ total: 25 }));

    act(() => {
      result.current.prev();
    });
    expect(result.current.page).toBe(1);

    act(() => {
      result.current.next();
    });
    expect(result.current).toMatchObject({ page: 2, offset: 10, isFirst: false, isLast: false });

    act(() => {
      result.current.next();
      result.current.next();
    });
    expect(result.current).toMatchObject({ page: 3, offset: 20, isLast: true });

    act(() => {
      result.current.prev();
    });
    expect(result.current.page).toBe(2);
  });

  it("doesn't re-render when a move leaves the page and size as they are", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return usePagination({ total: 30, initialPage: 3 });
    });
    const before = renders;

    act(() => {
      result.current.next();
      result.current.goTo(3);
      result.current.setPageSize(10);
    });

    expect(renders).toBe(before);
  });

  it("goTo jumps to a page, keeping it in range, truncating fractions and ignoring NaN", () => {
    const { result } = renderHook(() => usePagination({ total: 50 }));

    act(() => {
      result.current.goTo(3);
    });
    expect(result.current).toMatchObject({ page: 3, offset: 20 });

    act(() => {
      result.current.goTo(99);
    });
    expect(result.current).toMatchObject({ page: 5, isLast: true });

    act(() => {
      result.current.goTo(-4);
    });
    expect(result.current).toMatchObject({ page: 1, isFirst: true });

    act(() => {
      result.current.goTo(2.9);
    });
    expect(result.current).toMatchObject({ page: 2, offset: 10 });

    act(() => {
      result.current.goTo(Number.NaN);
    });
    expect(result.current.page).toBe(2);
  });

  it.each([0, -5, Number.NaN])("with a total of %s, has a single empty page", (total) => {
    const { result } = renderHook(() => usePagination({ total }));

    act(() => {
      result.current.next();
    });

    expect(result.current).toMatchObject({
      page: 1,
      pageCount: 1,
      offset: 0,
      isFirst: true,
      isLast: true,
    });
  });

  it("truncates a fractional total", () => {
    const { result } = renderHook(() => usePagination({ total: 20.9 }));
    expect(result.current.pageCount).toBe(2);
  });

  it("uses the pageSize given, truncating a fraction", () => {
    expect(
      renderHook(() => usePagination({ total: 50, pageSize: 25 })).result.current,
    ).toMatchObject({ pageSize: 25, pageCount: 2 });
    expect(
      renderHook(() => usePagination({ total: 50, pageSize: 12.8 })).result.current,
    ).toMatchObject({ pageSize: 12, pageCount: 5 });
  });

  it.each([0, -3, 0.5, Number.NaN])("with a pageSize of %s, uses 10", (pageSize) => {
    const { result } = renderHook(() => usePagination({ total: 45, pageSize }));

    act(() => {
      result.current.next();
    });

    expect(result.current).toMatchObject({ page: 2, pageSize: 10, pageCount: 5, offset: 10 });
  });

  it.each([
    [3, 3],
    [3.7, 3],
    [99, 5],
    [0, 1],
    [-2, 1],
    [Number.NaN, 1],
  ])("with an initialPage of %s, starts on page %s", (initialPage, page) => {
    const { result } = renderHook(() => usePagination({ total: 45, initialPage }));
    expect(result.current.page).toBe(page);
  });

  it("moves to the new last page when total shrinks, and steps back from there", () => {
    const { result, rerender } = renderHook(({ total }) => usePagination({ total }), {
      initialProps: { total: 50 },
    });
    act(() => {
      result.current.goTo(5);
    });

    rerender({ total: 25 });
    expect(result.current).toMatchObject({ page: 3, pageCount: 3, offset: 20, isLast: true });

    act(() => {
      result.current.prev();
    });
    expect(result.current.page).toBe(2);
  });

  it("keeps an initialPage past the end until total grows to reach it", () => {
    const { result, rerender } = renderHook(
      ({ total }) => usePagination({ total, initialPage: 3 }),
      { initialProps: { total: 0 } },
    );
    expect(result.current.page).toBe(1);

    rerender({ total: 45 });
    expect(result.current).toMatchObject({ page: 3, offset: 20 });
  });

  it("ignores a new initialPage after the first render", () => {
    const { result, rerender } = renderHook(
      ({ initialPage }) => usePagination({ total: 100, initialPage }),
      { initialProps: { initialPage: 2 } },
    );

    rerender({ initialPage: 7 });

    expect(result.current.page).toBe(2);
  });

  it("setPageSize keeps the first item of the current page on screen", () => {
    const { result } = renderHook(() => usePagination({ total: 100 }));
    act(() => {
      result.current.goTo(5); // items 40 to 49
    });

    act(() => {
      result.current.setPageSize(25);
    });
    // Items 25 to 49, so item 40 is still shown.
    expect(result.current).toMatchObject({ page: 2, pageSize: 25, pageCount: 4, offset: 25 });

    act(() => {
      result.current.setPageSize(5);
    });
    expect(result.current).toMatchObject({ page: 6, pageSize: 5, pageCount: 20, offset: 25 });
  });

  it("setPageSize truncates a fraction", () => {
    const { result } = renderHook(() => usePagination({ total: 100 }));

    act(() => {
      result.current.setPageSize(20.6);
    });

    expect(result.current).toMatchObject({ pageSize: 20, pageCount: 5 });
  });

  it.each([0, -5, 0.4, Number.NaN])("setPageSize(%s) is ignored", (size) => {
    const { result } = renderHook(() => usePagination({ total: 100, pageSize: 20 }));
    act(() => {
      result.current.goTo(3);
    });

    act(() => {
      result.current.setPageSize(size);
    });

    expect(result.current).toMatchObject({ page: 3, pageSize: 20, pageCount: 5, offset: 40 });
  });

  it("follows a new pageSize, moving to the new last page when there are fewer pages", () => {
    const { result, rerender } = renderHook(
      ({ pageSize }) => usePagination({ total: 100, pageSize }),
      { initialProps: { pageSize: 10 } },
    );
    act(() => {
      result.current.goTo(10);
    });

    rerender({ pageSize: 25 });
    expect(result.current).toMatchObject({ page: 4, pageSize: 25, pageCount: 4, isLast: true });

    act(() => {
      result.current.prev();
    });
    expect(result.current).toMatchObject({ page: 3, offset: 50 });
  });

  it("keeps the size from setPageSize until the pageSize option changes", () => {
    const { result, rerender } = renderHook(
      ({ pageSize }) => usePagination({ total: 100, pageSize }),
      { initialProps: { pageSize: 10 } },
    );
    act(() => {
      result.current.setPageSize(25);
    });

    rerender({ pageSize: 10 });
    expect(result.current.pageSize).toBe(25);

    rerender({ pageSize: 50 });
    expect(result.current).toMatchObject({ pageSize: 50, pageCount: 2 });
  });

  it("keeps next, prev, goTo and setPageSize the same across renders", () => {
    const { result, rerender } = renderHook(
      ({ total, pageSize }) => usePagination({ total, pageSize }),
      { initialProps: { total: 100, pageSize: 10 } },
    );
    const { next, prev, goTo, setPageSize } = result.current;

    act(() => {
      next();
      setPageSize(20);
    });
    rerender({ total: 40, pageSize: 5 });

    expect(result.current.next).toBe(next);
    expect(result.current.prev).toBe(prev);
    expect(result.current.goTo).toBe(goTo);
    expect(result.current.setPageSize).toBe(setPageSize);
  });

  it("renders on the server, where window and document don't exist, on initialPage", () => {
    function Probe() {
      const { page, pageCount, offset } = usePagination({ total: 45, initialPage: 3 });
      return `${String(page)}/${String(pageCount)} from ${String(offset)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("3/5 from 20");
  });

  it("shows every item on one page with a pageSize of Infinity, and leaves it with setPageSize", () => {
    const { result } = renderHook(() => usePagination({ total: 45, pageSize: Infinity }));
    expect(result.current).toMatchObject({ page: 1, pageCount: 1, offset: 0, isLast: true });

    act(() => {
      result.current.setPageSize(10);
    });
    expect(result.current).toMatchObject({ page: 1, pageSize: 10, pageCount: 5, offset: 0 });

    act(() => {
      result.current.goTo(4);
      result.current.setPageSize(Infinity);
    });
    expect(result.current).toMatchObject({ page: 1, pageCount: 1, offset: 0 });
  });
});
