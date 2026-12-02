import { useState } from "react";
import { useBroadcastChannel } from "react-honey-hooks";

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

  let source = "";
  if (updatedBy === name) source = ", updated here";
  else if (updatedBy) source = `, updated by ${updatedBy}`;

  return (
    <fieldset className="card padding--sm" style={{ flex: 1 }}>
      <legend>{name}</legend>
      <p role="status">
        Cart: {count}
        {source}
      </p>
      <button type="button" className="button button--secondary button--sm" onClick={add}>
        Add to cart
      </button>
    </fieldset>
  );
}

/**
 * Two carts on the same channel, standing in for two tabs. Open this page in another tab too:
 * every tab of the site is on the channel.
 */
export default function UseBroadcastChannelDemo() {
  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      <Tab name="Tab A" />
      <Tab name="Tab B" />
    </div>
  );
}
