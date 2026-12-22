import { useState } from "react";
import { useRingBuffer } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, List, Pill, Readout } from "../components/demo";

/** Recent searches: only the newest few are kept, and the limit can change. */
export default function UseRingBufferDemo() {
  const [capacity, setCapacity] = useState(3);
  const { items, isFull, push, clear } = useRingBuffer<string>(capacity, ["hooks", "react"]);
  const [query, setQuery] = useState("");

  return (
    <div className="demo-stack">
      <form
        className="demo-row demo-row--end"
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim() !== "") push(query.trim());
          setQuery("");
        }}
      >
        <Field label="Search">
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </Field>
        <Button type="submit" variant="primary">
          Go
        </Button>
      </form>
      <div className="demo-row demo-row--end">
        <Field label="Keep">
          <select
            value={capacity}
            onChange={(event) => {
              setCapacity(Number(event.target.value));
            }}
          >
            {[2, 3, 5].map((size) => (
              <option key={size} value={size}>
                {size} searches
              </option>
            ))}
          </select>
        </Field>
        <Readout label="Stored">
          {items.length} of {capacity}
        </Readout>
        <Pill tone={isFull ? "warning" : "success"}>{isFull ? "Full" : "Room for more"}</Pill>
      </div>
      <List label="Recent searches" empty="No recent searches">
        {[...items].reverse().map((search, index) => (
          <li key={`${search}-${String(index)}`}>{search}</li>
        ))}
      </List>
      <Button variant="outline" onClick={clear}>
        Clear history
      </Button>
      <Hint>When the history is full, a new search drops the oldest one.</Hint>
    </div>
  );
}
