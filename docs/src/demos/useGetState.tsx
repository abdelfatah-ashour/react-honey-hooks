import { useEffect, useState } from "react";
import { useGetState } from "react-honey-hooks";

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
    <div>
      <p>
        {count} {count === 1 ? "item" : "items"} in the cart
      </p>
      <button
        type="button"
        className="button button--primary button--sm"
        onClick={() => {
          setCount((previous) => previous + 1);
        }}
      >
        Add item
      </button>
      <p role="status" className="margin-top--sm">
        {saved === null
          ? "Press S to save the cart."
          : `Saved a cart of ${String(saved)} ${saved === 1 ? "item" : "items"}`}
      </p>
    </div>
  );
}
