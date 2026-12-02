import { useEventTarget } from "react-honey-hooks";

/** An order form whose text, number and checkbox fields each keep their own state. */
export default function UseEventTargetDemo() {
  const [name, nameField] = useEventTarget({ initialValue: "" });
  const [jars, jarsField] = useEventTarget({
    initialValue: 1,
    transform: (value) => Math.max(1, Math.floor(Number(value)) || 1),
  });
  const [giftWrap, giftWrapField] = useEventTarget({ initialValue: false });

  function reset() {
    nameField.reset();
    jarsField.reset();
    giftWrapField.reset();
  }

  return (
    <div>
      <label className="margin-right--md">
        Name <input value={name} onChange={nameField.onChange} />
      </label>
      <label className="margin-right--md">
        Jars{" "}
        <input
          type="number"
          min={1}
          style={{ width: "4rem" }}
          value={jars}
          onChange={jarsField.onChange}
        />
      </label>
      <label>
        <input type="checkbox" checked={giftWrap} onChange={giftWrapField.onChange} /> Gift wrap
      </label>
      <p role="status" className="margin-top--sm">
        {jars} × jar of honey for {name.trim() || "nobody yet"}
        {giftWrap ? ", gift-wrapped" : ""}
      </p>
      <button type="button" className="button button--secondary button--sm" onClick={reset}>
        Reset
      </button>
    </div>
  );
}
