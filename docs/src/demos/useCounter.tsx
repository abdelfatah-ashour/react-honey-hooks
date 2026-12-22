import { useCounter } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

/** A cart quantity picker that stays between 1 and 5. */
export default function UseCounterDemo() {
  const [quantity, { inc, dec, reset }] = useCounter(1, { min: 1, max: 5 });

  return (
    <div className="demo-stack">
      <Readout label="Quantity">{quantity}</Readout>
      <div className="demo-row">
        <Button
          aria-label="Remove one"
          disabled={quantity <= 1}
          onClick={() => {
            dec();
          }}
        >
          −
        </Button>
        <Button
          aria-label="Add one"
          disabled={quantity >= 5}
          onClick={() => {
            inc();
          }}
        >
          +
        </Button>
        <Button variant="outline" onClick={reset}>
          Reset
        </Button>
      </div>
      <Hint>The quantity stays between 1 and 5.</Hint>
    </div>
  );
}
