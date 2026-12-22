import { useDynamicList } from "@luffyts/react-honey-hooks";
import { Button, List, Readout } from "../components/demo";

/** A guest list whose rows can be added and removed, each keeping a stable key. */
export default function UseDynamicListDemo() {
  const { list, getKey, push, remove, replace } = useDynamicList(["Ada"]);

  return (
    <div className="demo-stack">
      <List label="Guest list" empty="No guests yet" ordered>
        {list.map((name, index) => (
          <li key={getKey(index)}>
            <input
              aria-label={`Guest ${String(index + 1)}`}
              placeholder="Name"
              value={name}
              onChange={(event) => {
                replace(index, event.target.value);
              }}
            />
            <span className="demo-list__actions">
              <Button
                variant="danger"
                aria-label={`Remove guest ${String(index + 1)}`}
                onClick={() => {
                  remove(index);
                }}
              >
                ✕
              </Button>
            </span>
          </li>
        ))}
      </List>
      <div className="demo-row">
        <Button
          variant="primary"
          onClick={() => {
            push("");
          }}
        >
          Add guest
        </Button>
        <Readout label="Guests">{list.length}</Readout>
      </div>
    </div>
  );
}
