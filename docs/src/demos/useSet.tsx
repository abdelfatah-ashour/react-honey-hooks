import { useSet } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

const toppings = ["Cheese", "Mushrooms", "Olives"];

/** A pizza order that keeps the chosen toppings in a set. */
export default function UseSetDemo() {
  const [chosen, { toggle, clear }] = useSet(["Cheese"]);

  return (
    <div className="demo-stack">
      <div className="demo-row">
        {toppings.map((topping) => (
          <label key={topping} className="demo-check">
            <input
              type="checkbox"
              checked={chosen.has(topping)}
              onChange={() => {
                toggle(topping);
              }}
            />
            {topping}
          </label>
        ))}
      </div>
      <Readout label="Toppings">
        {chosen.size === 0 ? "Plain pizza" : [...chosen].join(", ")}
      </Readout>
      <Button variant="outline" onClick={clear}>
        Clear
      </Button>
    </div>
  );
}
