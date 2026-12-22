import { useEffect, useState } from "react";
import { useGetState } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

const items = (count: number) => `${String(count)} ${count === 1 ? "item" : "items"}`;

/** A cart whose "S" shortcut, added once on mount, always saves the latest count. */
export default function UseGetStateDemo() {
  const [count, setCount, getCount] = useGetState(0);
  const [saved, setSaved] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "s" || event.target instanceof HTMLInputElement) return;
      setSaved(getCount());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [getCount]);

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Readout label="In the cart">{items(count)}</Readout>
        <Readout label="Last saved">{saved === null ? "Nothing yet" : items(saved)}</Readout>
      </div>
      <Button
        variant="primary"
        onClick={() => {
          setCount((previous) => previous + 1);
        }}
      >
        Add item
      </Button>
      <Hint>
        Press <kbd>S</kbd> to save the cart. The key listener is added once, yet saves the latest
        count.
      </Hint>
    </div>
  );
}
