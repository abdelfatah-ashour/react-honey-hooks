import { useMap } from "@luffyts/react-honey-hooks";
import { Button, List, Readout } from "../components/demo";

const fruits = ["Apples", "Pears"];

/** A fruit basket that maps each fruit to how many are in it. */
export default function UseMapDemo() {
  const [basket, { set, remove, clear }] = useMap<string, number>();

  return (
    <div className="demo-stack">
      <div className="demo-row">
        {fruits.map((fruit) => (
          <Button
            key={fruit}
            aria-label={`Add ${fruit}`}
            onClick={() => {
              set(fruit, (basket.get(fruit) ?? 0) + 1);
            }}
          >
            + {fruit}
          </Button>
        ))}
      </div>
      <List label="Basket" empty="The basket is empty">
        {[...basket].map(([fruit, count]) => (
          <li key={fruit}>
            {fruit} ×{count}
            <span className="demo-list__actions">
              <Button
                variant="danger"
                aria-label={`Remove ${fruit}`}
                onClick={() => {
                  remove(fruit);
                }}
              >
                ✕
              </Button>
            </span>
          </li>
        ))}
      </List>
      <div className="demo-row demo-row--end">
        <Readout label="Kinds">{basket.size}</Readout>
        <Button variant="outline" onClick={clear}>
          Empty basket
        </Button>
      </div>
    </div>
  );
}
