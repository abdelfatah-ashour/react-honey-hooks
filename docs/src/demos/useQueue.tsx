import { useState } from "react";
import { useQueue } from "react-honey-hooks";

/** A print queue: jobs wait in line and print in the order they were sent. */
export default function UseQueueDemo() {
  const { items, first, enqueue, dequeue, clear } = useQueue(["Report.pdf"]);
  const [printed, setPrinted] = useState<string | null>(null);
  const [count, setCount] = useState(1);

  return (
    <div>
      <div className="button-group">
        <button
          type="button"
          className="button button--sm button--primary"
          onClick={() => {
            enqueue(`Photo-${String(count)}.jpg`);
            setCount(count + 1);
          }}
        >
          Send photo
        </button>
        <button
          type="button"
          className="button button--sm button--secondary"
          disabled={first === undefined}
          onClick={() => {
            setPrinted(dequeue() ?? null);
          }}
        >
          Print next
        </button>
        <button
          type="button"
          className="button button--sm button--outline button--secondary"
          onClick={clear}
        >
          Cancel all
        </button>
      </div>
      <p role="status" className="margin-top--sm">
        {printed === null ? "Nothing printed yet" : `Printed ${printed}`}
      </p>
      <ol aria-label="Waiting">
        {items.map((job, index) => (
          <li key={`${job}-${String(index)}`}>{job}</li>
        ))}
      </ol>
      {items.length === 0 && <p>The queue is empty.</p>}
    </div>
  );
}
