import { usePagination } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

const items = Array.from({ length: 23 }, (_, index) => `Item ${String(index + 1)}`);

function ItemList() {
  const { page, pageCount, offset, pageSize, next, prev, setPageSize, isFirst, isLast } =
    usePagination({ total: items.length, pageSize: 5 });
  return (
    <>
      <ul>
        {items.slice(offset, offset + pageSize).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p role="status">
        Page {page} of {pageCount}
      </p>
      <button type="button" onClick={prev} disabled={isFirst}>
        Previous
      </button>
      <button type="button" onClick={next} disabled={isLast}>
        Next
      </button>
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
        </select>
      </label>
    </>
  );
}

describe("usePagination in a real browser", () => {
  it("pages through the list, with Previous and Next disabled at the ends", async () => {
    const screen = await render(<ItemList />);
    const status = screen.getByRole("status");
    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    await expect.element(status).toHaveTextContent("Page 1 of 5");
    await expect.element(screen.getByRole("listitem").first()).toHaveTextContent("Item 1");
    await expect.element(previous).toBeDisabled();

    for (let page = 2; page <= 5; page += 1) await userEvent.click(next);
    await expect.element(status).toHaveTextContent("Page 5 of 5");
    await expect.element(next).toBeDisabled();
    // The last page holds the 3 items left over.
    expect(screen.getByRole("listitem").elements()).toHaveLength(3);
    await expect.element(screen.getByRole("listitem").first()).toHaveTextContent("Item 21");

    await userEvent.click(previous);
    await expect.element(status).toHaveTextContent("Page 4 of 5");
  });

  it("keeps the first item on screen when the page size changes", async () => {
    const screen = await render(<ItemList />);
    const next = screen.getByRole("button", { name: "Next" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect.element(screen.getByRole("listitem").first()).toHaveTextContent("Item 11");

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Per page" }), "10");

    await expect.element(screen.getByRole("status")).toHaveTextContent("Page 2 of 3");
    await expect.element(screen.getByText("Item 11")).toBeVisible();
    await expect.element(screen.getByRole("listitem").first()).toHaveTextContent("Item 11");
  });
});
