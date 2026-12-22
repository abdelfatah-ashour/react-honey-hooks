import { useState } from "react";
import { usePrevious } from "@luffyts/react-honey-hooks";
import { Button, Pill, Readout } from "../components/demo";

/** A price tag that also shows what the price was before its last change. */
export default function UsePreviousDemo() {
  const [price, setPrice] = useState(20);
  const previous = usePrevious(price);

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Price">${price}</Readout>
        <Pill tone={previous === undefined ? "neutral" : "info"}>
          {previous === undefined ? "No change yet" : `Was $${String(previous)}`}
        </Pill>
      </div>
      <div className="demo-row">
        <Button
          onClick={() => {
            setPrice(price - 1);
          }}
        >
          Lower price
        </Button>
        <Button
          onClick={() => {
            setPrice(price + 1);
          }}
        >
          Raise price
        </Button>
      </div>
    </div>
  );
}
