import { useState } from "react";
import { useDeepCompareEffect } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Readout } from "../components/demo";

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
    <div className="demo-stack">
      <div className="demo-row">
        <Field label="Color">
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
        </Field>
        <Field label="Size">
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
        </Field>
      </div>
      <div className="demo-row">
        <Readout label="Searches run">{searches.count}</Readout>
        <Readout label="Last search">{searches.last}</Readout>
        <Readout label="Extra renders">{clicks}</Readout>
      </div>
      <Button
        onClick={() => {
          setClicks(clicks + 1);
        }}
      >
        Re-render
      </Button>
      <Hint>Re-render builds a new filters object with the same values, so no search runs.</Hint>
    </div>
  );
}
