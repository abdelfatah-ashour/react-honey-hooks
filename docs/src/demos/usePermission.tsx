import { useState } from "react";
import { usePermission } from "react-honey-hooks";

const BADGES = {
  granted: "badge--success",
  denied: "badge--danger",
  prompt: "badge--warning",
  pending: "badge--secondary",
  unsupported: "badge--secondary",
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

  return (
    <div>
      <label htmlFor="use-permission-name">Permission</label>
      <input
        id="use-permission-name"
        list="use-permission-names"
        className="margin-left--sm"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
        }}
      />
      <datalist id="use-permission-names">
        <option value="geolocation" />
        <option value="notifications" />
        <option value="camera" />
        <option value="microphone" />
        <option value="persistent-storage" />
      </datalist>
      <p className="margin-top--sm">
        <span role="status" className={`badge ${BADGES[state]}`}>
          {state}
        </span>{" "}
        <span>{MEANINGS[state]}</span>
      </p>
    </div>
  );
}
