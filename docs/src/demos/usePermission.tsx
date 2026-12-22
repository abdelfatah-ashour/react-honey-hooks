import { useId, useState } from "react";
import { usePermission } from "@luffyts/react-honey-hooks";
import { Field, Hint, Pill, Readout } from "../components/demo";

const TONES = {
  granted: "success",
  denied: "danger",
  prompt: "warning",
  pending: "neutral",
  unsupported: "neutral",
} as const;

const MEANINGS = {
  granted: "Allowed: the page can use it without asking.",
  denied: "Blocked: change it in the browser's site settings.",
  prompt: "The browser will ask the next time the page uses it.",
  pending: "Asking the browser…",
  unsupported: "This browser doesn't know that permission.",
} as const;

/** Checks a permission's state without prompting; change it in the site settings to see it follow. */
export default function UsePermissionDemo() {
  const [name, setName] = useState("geolocation");
  const state = usePermission(name);
  const namesId = useId();

  return (
    <div className="demo-stack">
      <Field label="Permission">
        <input
          list={namesId}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
      </Field>
      <datalist id={namesId}>
        <option value="geolocation" />
        <option value="notifications" />
        <option value="camera" />
        <option value="microphone" />
        <option value="persistent-storage" />
      </datalist>
      <Readout label="State">
        <Pill tone={TONES[state]}>{state}</Pill>
      </Readout>
      <p>{MEANINGS[state]}</p>
      <Hint>Change the permission in your browser&apos;s site settings to see it follow.</Hint>
    </div>
  );
}
