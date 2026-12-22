# `usePagination`

```ts
function usePagination(options: PaginationOptions): Pagination;

interface PaginationOptions {
  total: number; // how many items there are in all
  pageSize?: number; // items per page, default 10
  initialPage?: number; // the page to start on, default 1
}

interface Pagination {
  readonly page: number; // counted from 1
  readonly pageSize: number;
  readonly pageCount: number; // at least 1
  readonly offset: number; // the index to slice the items from
  readonly next: () => void;
  readonly prev: () => void;
  readonly goTo: (page: number) => void;
  readonly setPageSize: (pageSize: number) => void;
  readonly isFirst: boolean;
  readonly isLast: boolean;
}
```

Splits `total` items into pages, for tables, search results and product lists. Show
`items.slice(offset, offset + pageSize)`, or send `offset` and `pageSize` to your API.

- `page` counts from 1, and `pageCount` is never below 1, so a `total` of 0 still has one
  (empty) page.
- The page always stays in range: `next` on the last page and `prev` on the first do nothing,
  and `goTo` moves to the nearest page. If `total` drops or `pageSize` grows so there are fewer
  pages, the page moves to the new last page.
- `setPageSize` keeps the first item of the current page on screen: going from 10 to 25 items
  a page while showing items 41 to 50 moves to page 2, which shows items 26 to 50.
- A new `pageSize` option replaces the current size, including one set with `setPageSize`. A
  `pageSize` of `Infinity` shows every item on one page.
- `NaN`, negative and fractional input is ignored or truncated: a `pageSize` below 1 means 10,
  and `setPageSize` ignores it.
- `initialPage` is read on the first render only. A page past the end shows the last page
  until `total` grows to reach it, so a page from the URL survives while the items load.
- `next`, `prev`, `goTo` and `setPageSize` keep their identity.

The hook holds the page itself. To keep it in the URL, so a link or the Back button opens the
same page, pair it with [`useQueryState`](./useQueryState.md), as in the second example.

## Example

```tsx
import { usePagination } from "@luffyts/react-honey-hooks";

function ProductList({ products }: { products: Product[] }) {
  const { page, pageCount, offset, pageSize, next, prev, setPageSize, isFirst, isLast } =
    usePagination({ total: products.length });

  return (
    <>
      <ul>
        {products.slice(offset, offset + pageSize).map((product) => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>
      <button onClick={prev} disabled={isFirst}>
        Previous
      </button>
      <span>
        Page {page} of {pageCount}
      </span>
      <button onClick={next} disabled={isLast}>
        Next
      </button>
      <select
        value={pageSize}
        onChange={(event) => {
          setPageSize(Number(event.target.value));
        }}
      >
        <option value={10}>10 per page</option>
        <option value={25}>25 per page</option>
      </select>
    </>
  );
}
```

To keep the page in the URL, let the buttons change the URL and have the hook follow it. On a
server-rendered page the query string only appears once the page hydrates, which the effect
also picks up:

```tsx
import { useEffect } from "react";
import { usePagination, useQueryState } from "@luffyts/react-honey-hooks";

// https://example.com/products?page=3
function ProductList({ products }: { products: Product[] }) {
  const [{ params }, setQuery] = useQueryState<"page">();
  const urlPage = Number(params.page ?? "1");
  const { page, pageCount, offset, pageSize, goTo, isFirst, isLast } = usePagination({
    total: products.length,
    initialPage: urlPage,
  });

  useEffect(() => {
    goTo(urlPage);
  }, [goTo, urlPage]);

  const show = (to: number) => {
    setQuery({ page: to === 1 ? null : String(to) }, { mode: "push" });
  };

  return (
    <>
      <ul>
        {products.slice(offset, offset + pageSize).map((product) => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>
      <button onClick={() => show(page - 1)} disabled={isFirst}>
        Previous
      </button>
      <span>
        Page {page} of {pageCount}
      </span>
      <button onClick={() => show(page + 1)} disabled={isLast}>
        Next
      </button>
    </>
  );
}
```
