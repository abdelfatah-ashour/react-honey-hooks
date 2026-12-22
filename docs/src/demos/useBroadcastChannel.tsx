import { useState } from "react";
import { useBroadcastChannel } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Readout } from "../components/demo";

interface CartMessage {
  count: number;
  from: string;
}

/** One tab's cart, which tells the other tabs when it changes and follows their changes. */
function Tab({ name }: { name: string }) {
  const [count, setCount] = useState(0);
  const [updatedBy, setUpdatedBy] = useState<string | null>(null);
  const post = useBroadcastChannel<CartMessage>("honey-demo-cart", (message) => {
    setCount(message.count);
    setUpdatedBy(message.from);
  });

  function add() {
    setCount(count + 1);
    setUpdatedBy(name);
    post({ count: count + 1, from: name });
  }

  let source = "No one yet";
  if (updatedBy === name) source = "This tab";
  else if (updatedBy) source = updatedBy;

  return (
    <Panel title={name}>
      <div className="demo-row">
        <Readout label="Cart">{count}</Readout>
        <Readout label="Updated by">{source}</Readout>
      </div>
      <div>
        <Button variant="primary" onClick={add}>
          Add to cart
        </Button>
      </div>
    </Panel>
  );
}

/**
 * Two carts on the same channel, standing in for two tabs. Open this page in another tab too:
 * every tab of the site is on the channel.
 */
export default function UseBroadcastChannelDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row demo-wide">
        <Tab name="Tab A" />
        <Tab name="Tab B" />
      </div>
      <Hint>Open this page in another tab too: every tab of the site shares the cart.</Hint>
    </div>
  );
}
