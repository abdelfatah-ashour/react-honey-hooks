import { useState } from "react";
import { useDeepCompareEffect } from "react-honey-hooks";

/**
 * Product filters rebuilt as a new object on every render. The search runs only when their
 * values change. With `useEffect`, setting state in it would re-run it forever.
 */
export default function UseDeepCompareEffectDemo() {
  const [color, setColor] = useState("red");
  const [size, setSize] = useState("M");
  const [clicks, setClicks] = useState(0);
  const [searches, setSearches] = useState({ count: 0, last: "" });

  const filters = { color, size }; // a new object on every render

  useDeepCompareEffect(() => {
    setSearches((current) => ({
      count: current.count + 1,
      last: `${filters.color}, size ${filters.size}`,
    }));
  }, [filters]);

  return (
    <div>
      <label className="margin-right--md">
        Color{" "}
        <select
          value={color}
          onChange={(event) => {
            setColor(event.target.value);
          }}
        >
          <option>red</option>
          <option>blue</option>
          <option>green</option>
        </select>
      </label>
      <label>
        Size{" "}
        <select
          value={size}
          onChange={(event) => {
            setSize(event.target.value);
          }}
        >
          <option>S</option>
          <option>M</option>
          <option>L</option>
        </select>
      </label>
      <p role="status" className="margin-top--sm">
        Searches run: {searches.count} ({searches.last})
      </p>
      <button
        type="button"
        className="button button--secondary button--sm"
        onClick={() => {
          setClicks(clicks + 1);
        }}
      >
        Re-render ({clicks} so far)
      </button>
    </div>
  );
}
