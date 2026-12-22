import { useRef } from "react";
import { useInfiniteScroll } from "@luffyts/react-honey-hooks";
import { Button, Hint, List, Readout } from "../components/demo";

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
    <div className="demo-stack">
      <Readout label="Posts loaded">{items.length}</Readout>
      <div className="demo-scroll demo-scroll--flush">
        <List label="Feed" empty="No posts yet">
          {items.map((post) => (
            <li key={post}>{post}</li>
          ))}
          <li ref={sentinel} className="demo-list__note">
            {hasMore || status !== "idle" ? "Loading…" : "You're all caught up"}
          </li>
        </List>
      </div>
      <div className="demo-row">
        <Button variant="outline" onClick={reload}>
          Start over
        </Button>
      </div>
      <Hint>Scroll the feed: the next page loads as you near its end.</Hint>
    </div>
  );
}
