
import { Fragment, useState } from "react";
import { useUpdateEffect } from "react-honey-hooks";

/** A name change log that records updates but stays empty on the first render. */
export default function UseUpdateEffectDemo() {
  const [name, setName] = useState("Alex");
  const [changes, setChanges] = useState<string[]>([]);

  useUpdateEffect(() => {
    const updatedName = name.trim() || "stranger";
    setChanges((current) => [
      ...current,
      `Name changed to ${updatedName}`,
    ]);
  }, [name]);

  return (
    <div>
      <label>
        <span>Your name</span>
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
          placeholder="Enter your name"
        />
      </label>

      <p className="margin-top--md">Change log</p>
      <output>
        {changes.length === 0
          ? "No changes yet. The effect was skipped on the first render."
          : changes.map((change, index) => (
            <Fragment key={index}>
              {index > 0 && " · "}
              <span>{change}</span>
            </Fragment>
            ))}
      </output>
    </div>
  );
}
