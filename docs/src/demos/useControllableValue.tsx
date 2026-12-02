import { useState } from "react";
import { type ControllableValueProps, useControllableValue } from "react-honey-hooks";

/** A star rating that its parent can control, or that keeps its own value. */
function Rating({ label, ...props }: ControllableValueProps<number> & { label: string }) {
  const [stars = 0, setStars] = useControllableValue(props);

  return (
    <div role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          className="button button--link button--sm"
          style={{ fontSize: "1.5rem", padding: "0 0.1rem" }}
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
    <div>
      <p className="margin-bottom--xs">
        <strong>Uncontrolled</strong>, starting at <code>defaultValue={"{3}"}</code>
      </p>
      <Rating label="Uncontrolled rating" defaultValue={3} />
      <p className="margin-top--md margin-bottom--xs">
        <strong>Controlled</strong> by its parent
      </p>
      <Rating
        label="Controlled rating"
        value={stars}
        onChange={(value) => {
          if (!locked) setStars(value);
        }}
      />
      <p role="status">Parent&apos;s value: {stars}</p>
      <label>
        <input
          type="checkbox"
          checked={locked}
          onChange={(event) => {
            setLocked(event.target.checked);
          }}
        />{" "}
        Lock the rating
      </label>{" "}
      <button
        type="button"
        className="button button--secondary button--sm"
        onClick={() => {
          setStars(0);
        }}
      >
        Reset
      </button>
    </div>
  );
}
