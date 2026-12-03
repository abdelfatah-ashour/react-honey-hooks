import { useStack } from "react-honey-hooks";

const pages = ["Products", "Shoes", "Running"];

/** In-app navigation: each page opened goes on a stack, and Back pops the top one. */
export default function UseStackDemo() {
  const { items, top, push, pop, reset } = useStack(["Home"]);

  return (
    <div>
      <nav aria-label="Breadcrumb">{items.join(" › ")}</nav>
      <p className="margin-top--sm">
        You are on <strong>{top}</strong>
      </p>
      <div className="button-group">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className="button button--sm button--secondary"
            onClick={() => {
              push(page);
            }}
          >
            Open {page}
          </button>
        ))}
      </div>
      <div className="button-group margin-top--sm">
        <button
          type="button"
          className="button button--sm button--primary"
          disabled={items.length <= 1}
          onClick={() => {
            pop();
          }}
        >
          Back
        </button>
        <button
          type="button"
          className="button button--sm button--outline button--secondary"
          onClick={reset}
        >
          Home
        </button>
      </div>
    </div>
  );
}
