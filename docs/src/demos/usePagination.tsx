import { usePagination } from "@luffyts/react-honey-hooks";
import { Button, Field, List, Readout } from "../components/demo";

const books = Array.from({ length: 42 }, (_, index) => `Book ${String(index + 1)}`);

/** A list of 42 books, shown a page at a time, with a page-size picker. */
export default function UsePaginationDemo() {
  const { page, pageCount, offset, pageSize, next, prev, setPageSize, isFirst, isLast } =
    usePagination({ total: books.length, pageSize: 5 });
  const shown = books.slice(offset, offset + pageSize);

  return (
    <div className="demo-stack">
      <List label="Books" empty="No books" ordered start={offset + 1}>
        {shown.map((book) => (
          <li key={book}>{book}</li>
        ))}
      </List>
      <div className="demo-row demo-row--end">
        <Button onClick={prev} disabled={isFirst}>
          Previous
        </Button>
        <Button variant="primary" onClick={next} disabled={isLast}>
          Next
        </Button>
        <Field label="Per page">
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
        </Field>
      </div>
      <Readout label="Showing">
        {offset + 1}–{offset + shown.length} of {books.length} · page {page} of {pageCount}
      </Readout>
    </div>
  );
}
