import { useStack } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

const pages = ["Products", "Shoes", "Running"];

/** In-app navigation: each page opened goes on a stack, and Back pops the top one. */
export default function UseStackDemo() {
  const { items, top, push, pop, reset } = useStack(["Home"]);

  return (
    <div className="demo-stack">
      <nav aria-label="Breadcrumb" className="demo-breadcrumb">
        {items.join(" › ")}
      </nav>
      <Readout label="Current page">{top}</Readout>
      <div className="demo-row">
        {pages.map((page) => (
          <Button
            key={page}
            onClick={() => {
              push(page);
            }}
          >
            Open {page}
          </Button>
        ))}
      </div>
      <div className="demo-row">
        <Button
          variant="primary"
          disabled={items.length <= 1}
          onClick={() => {
            pop();
          }}
        >
          Back
        </Button>
        <Button variant="outline" onClick={reset}>
          Home
        </Button>
      </div>
    </div>
  );
}
