import { useEventTarget } from "@luffyts/react-honey-hooks";
import { Button, Field, Readout } from "../components/demo";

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
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Field label="Name">
          <input value={name} onChange={nameField.onChange} />
        </Field>
        <Field label="Jars">
          <input
            type="number"
            min={1}
            className="demo-short-input"
            value={jars}
            onChange={jarsField.onChange}
          />
        </Field>
        <label className="demo-check">
          <input type="checkbox" checked={giftWrap} onChange={giftWrapField.onChange} />
          Gift wrap
        </label>
      </div>
      <Readout label="Order">
        {jars} × jar of honey for {name.trim() || "nobody yet"}
        {giftWrap ? ", gift-wrapped" : ""}
      </Readout>
      <Button variant="outline" onClick={reset}>
        Reset
      </Button>
    </div>
  );
}
