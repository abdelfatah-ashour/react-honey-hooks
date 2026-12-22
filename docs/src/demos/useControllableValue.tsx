import { useState } from "react";
import { type ControllableValueProps, useControllableValue } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Readout } from "../components/demo";

/** A star rating that its parent can control, or that keeps its own value. */
function Rating({ label, ...props }: ControllableValueProps<number> & { label: string }) {
  const [stars = 0, setStars] = useControllableValue(props);

  return (
    <div role="group" aria-label={label} className="demo-rating">
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          className="demo-rating__star"
          aria-label={value === 1 ? "1 star" : `${String(value)} stars`}
          aria-pressed={value <= stars}
          onClick={() => {
            setStars(value);
          }}
        >
          {value <= stars ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}

/** The same rating twice: once keeping its own value, once controlled by its parent. */
export default function UseControllableValueDemo() {
  const [stars, setStars] = useState(0);
  const [locked, setLocked] = useState(false);

  return (
    <div className="demo-row">
      <Panel title="Uncontrolled">
        <Rating label="Uncontrolled rating" defaultValue={3} />
        <Hint>
          Keeps its own value, starting at <code>defaultValue={"{3}"}</code>.
        </Hint>
      </Panel>
      <Panel title="Controlled">
        <Rating
          label="Controlled rating"
          value={stars}
          onChange={(value) => {
            if (!locked) setStars(value);
          }}
        />
        <Readout label="Parent's value">{stars}</Readout>
        <div className="demo-row">
          <label className="demo-check">
            <input
              type="checkbox"
              checked={locked}
              onChange={(event) => {
                setLocked(event.target.checked);
              }}
            />
            Lock the rating
          </label>
          <Button
            onClick={() => {
              setStars(0);
            }}
          >
            Reset
          </Button>
        </div>
      </Panel>
    </div>
  );
}
