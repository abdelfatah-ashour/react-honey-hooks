import { useState } from "react";
import { useQueue } from "@luffyts/react-honey-hooks";
import { Button, List, Readout } from "../components/demo";

/** A print queue: jobs wait in line and print in the order they were sent. */
export default function UseQueueDemo() {
  const { items, first, enqueue, dequeue, clear } = useQueue(["Report.pdf"]);
  const [printed, setPrinted] = useState<string | null>(null);
  const [count, setCount] = useState(1);

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Readout label="Next up">{first ?? "Nothing"}</Readout>
        <Readout label="Last printed">{printed ?? "Nothing yet"}</Readout>
      </div>
      <List label="Waiting" empty="The queue is empty." ordered>
        {items.map((job, index) => (
          <li key={`${job}-${String(index)}`}>{job}</li>
        ))}
      </List>
      <div className="demo-row">
        <Button
          variant="primary"
          disabled={first === undefined}
          onClick={() => {
            setPrinted(dequeue() ?? null);
          }}
        >
          Print next
        </Button>
        <Button
          onClick={() => {
            enqueue(`Photo-${String(count)}.jpg`);
            setCount(count + 1);
          }}
        >
          Send photo
        </Button>
        <Button variant="outline" onClick={clear}>
          Cancel all
        </Button>
      </div>
    </div>
  );
}
