import { useState } from "react";
import { useRingBuffer } from "react-honey-hooks";

/** Recent searches: only the newest few are kept, and the limit can change. */
export default function UseRingBufferDemo() {
  const [capacity, setCapacity] = useState(3);
  const { items, isFull, push, clear } = useRingBuffer<string>(capacity, ["hooks", "react"]);
  const [query, setQuery] = useState("");

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim() !== "") push(query.trim());
          setQuery("");
        }}
      >
        <label>
          Search{" "}
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </label>{" "}
        <button type="submit" className="button button--sm button--primary">
          Go
        </button>
      </form>
      <label className="margin-top--sm" style={{ display: "block" }}>
        Keep{" "}
        <select
          value={capacity}
          onChange={(event) => {
            setCapacity(Number(event.target.value));
          }}
        >
          {[2, 3, 5].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>{" "}
        recent searches
      </label>
      <ul aria-label="Recent searches" className="margin-top--sm">
        {[...items].reverse().map((search, index) => (
          <li key={`${search}-${String(index)}`}>{search}</li>
        ))}
      </ul>
      <p role="status">{isFull ? "Full: the next search drops the oldest" : "Room for more"}</p>
      <button
        type="button"
        className="button button--sm button--outline button--secondary"
        onClick={clear}
      >
        Clear history
      </button>
    </div>
  );
}
