import { useState } from "react";
import { useDebouncedEffect } from "@luffyts/react-honey-hooks";
import { Field, Hint, Pill, Readout } from "../components/demo";

const TAKEN = ["admin", "root", "support"];

/** A sign-up field that checks the username once typing pauses for half a second. */
export default function UseDebouncedEffectDemo() {
  const [username, setUsername] = useState("");
  // Whether the checked username is taken, or `null` until it has been checked.
  const [taken, setTaken] = useState<boolean | null>(null);

  useDebouncedEffect(
    () => {
      if (!username) return;
      // Stands in for a request to your server.
      setTaken(TAKEN.includes(username.toLowerCase()));
    },
    [username],
    500,
  );

  let status = <Pill tone="info">Waiting for you to stop typing…</Pill>;
  if (!username) status = <Pill>Pick a username</Pill>;
  else if (taken !== null) {
    status = (
      <Pill tone={taken ? "danger" : "success"}>
        @{username} is {taken ? "taken" : "available"}
      </Pill>
    );
  }

  return (
    <div className="demo-stack">
      <Field label="Username">
        <input
          placeholder="Username"
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            setTaken(null);
          }}
        />
      </Field>
      <Readout label="Availability">{status}</Readout>
      <Hint>Try admin, root or support, which are taken.</Hint>
    </div>
  );
}
