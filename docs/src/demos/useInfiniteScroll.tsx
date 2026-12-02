import { useRef } from "react";
import { useInfiniteScroll } from "react-honey-hooks";

const PAGE_SIZE = 10;
const LAST_PAGE = 4;

/** A pretend API: five pages of ten posts, each arriving after a short delay. */
function loadPosts(cursor: number | undefined, signal: AbortSignal) {
  const page = cursor ?? 0;
  return new Promise<{ items: string[]; next: number | undefined }>((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve({
        items: Array.from(
          { length: PAGE_SIZE },
          (_, index) => `Post ${String(page * PAGE_SIZE + index + 1)}`,
        ),
        next: page < LAST_PAGE ? page + 1 : undefined,
      });
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason as Error);
    });
  });
}

/** A feed that loads the next page as you scroll near its end. */
export default function UseInfiniteScrollDemo() {
  const sentinel = useRef<HTMLLIElement>(null);
  const { items, status, hasMore, reload } = useInfiniteScroll(loadPosts, { sentinel });

  return (
    <div>
      <ul
        aria-label="Feed"
        style={{
          height: 240,
          overflow: "auto",
          margin: 0,
          padding: "0 1rem",
          border: "1px solid var(--ifm-color-emphasis-300)",
          borderRadius: "var(--ifm-global-radius)",
        }}
      >
        {items.map((post) => (
          <li key={post} style={{ padding: "0.5rem 0" }}>
            {post}
          </li>
        ))}
        <li ref={sentinel} style={{ listStyle: "none", padding: "0.5rem 0" }}>
          <em>{hasMore || status !== "idle" ? "Loading…" : "You're all caught up"}</em>
        </li>
      </ul>
      <button
        type="button"
        className="button button--secondary button--sm margin-top--sm"
        onClick={reload}
      >
        Start over
      </button>
    </div>
  );
}
