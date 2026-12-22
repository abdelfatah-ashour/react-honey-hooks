import { useState } from "react";
import { useLockFn } from "@luffyts/react-honey-hooks";
import { Button, Hint, Pill, Readout } from "../components/demo";

/** Stands in for a request that places an order: takes a second. */
function sendOrder() {
  return new Promise<void>((resolve) => setTimeout(resolve, 1000));
}

/** An order button that ignores extra clicks while the order is being placed. */
export default function UseLockFnDemo() {
  const [placing, setPlacing] = useState(false);
  const [orders, setOrders] = useState(0);
  const placeOrder = useLockFn(async () => {
    setPlacing(true);
    await sendOrder();
    setOrders((count) => count + 1);
    setPlacing(false);
  });

  return (
    <div className="demo-stack">
      <Readout label="Orders placed">{orders}</Readout>
      <div className="demo-row">
        <Button variant="primary" onClick={() => void placeOrder()}>
          Place order
        </Button>
        {placing ? <Pill tone="info">Placing order…</Pill> : <Pill tone="success">Ready</Pill>}
      </div>
      <Hint>Click as fast as you like: only one order goes through at a time.</Hint>
    </div>
  );
}
