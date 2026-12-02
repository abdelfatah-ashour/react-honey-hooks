import { usePagination } from "react-honey-hooks";

const books = Array.from({ length: 42 }, (_, index) => `Book ${String(index + 1)}`);

/** A list of 42 books, shown a page at a time, with a page-size picker. */
export default function UsePaginationDemo() {
  const { page, pageCount, offset, pageSize, next, prev, setPageSize, isFirst, isLast } =
    usePagination({ total: books.length, pageSize: 5 });
  const shown = books.slice(offset, offset + pageSize);

  return (
    <div>
      <ol start={offset + 1}>
        {shown.map((book) => (
          <li key={book}>{book}</li>
        ))}
      </ol>
      <p role="status">
        Page {page} of {pageCount}, showing {offset + 1} to {offset + shown.length} of{" "}
        {books.length}
      </p>
      <div className="button-group margin-bottom--sm">
        <button
          type="button"
          className="button button--secondary"
          onClick={prev}
          disabled={isFirst}
        >
          Previous
        </button>
        <button type="button" className="button button--primary" onClick={next} disabled={isLast}>
          Next
        </button>
      </div>
      <label>
        Per page{" "}
        <select
          value={pageSize}
          onChange={(event) => {
            setPageSize(Number(event.target.value));
          }}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </label>
    </div>
  );
}
