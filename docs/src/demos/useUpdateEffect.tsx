import { useState } from "react";
import { useUpdateEffect } from "@luffyts/react-honey-hooks";
import { Field, List, Readout } from "../components/demo";

/** How many of the latest changes the log shows, newest first. */
const SHOWN = 5;

/** A name change log that records updates but stays empty on the first render. */
export default function UseUpdateEffectDemo() {
  const [name, setName] = useState("Alex");
  const [changes, setChanges] = useState<string[]>([]);

  useUpdateEffect(() => {
    const updatedName = name.trim() || "stranger";
    setChanges((current) => [...current, `Name changed to ${updatedName}`]);
  }, [name]);

  const latest = changes
    .map((change, index) => ({ change, index }))
    .slice(-SHOWN)
    .reverse();

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Field label="Your name">
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
            placeholder="Enter your name"
          />
        </Field>
        <Readout label="Changes">{changes.length}</Readout>
      </div>
      <List label="Change log" empty="No changes yet. The effect was skipped on the first render.">
        {latest.map(({ change, index }) => (
          <li key={index}>{change}</li>
        ))}
      </List>
    </div>
  );
}
