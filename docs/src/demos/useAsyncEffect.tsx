import { useState } from "react";
import { useAsyncEffect } from "@luffyts/react-honey-hooks";
import { Field, Hint, List, Readout } from "../components/demo";

const PROFILES: Record<string, string> = {
  Ada: "Ada Lovelace wrote the first program.",
  Grace: "Grace Hopper built the first compiler.",
  Linus: "Linus Torvalds started Linux.",
};

/** Stands in for a request to a users API: answers after 800 ms, or stops when aborted. */
function fetchProfile(name: string, signal: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(PROFILES[name] ?? "");
    }, 800);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason as Error);
    });
  });
}

/** A profile that loads for the chosen user, cancelling the request when the choice changes. */
export default function UseAsyncEffectDemo() {
  const [name, setName] = useState("Ada");
  const [profile, setProfile] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);

  useAsyncEffect(
    async (signal) => {
      setProfile(null);
      signal.addEventListener("abort", () => {
        setLog((entries) => [...entries, `Cancelled ${name}`]);
      });
      const loaded = await fetchProfile(name, signal);
      if (signal.aborted) return;
      setProfile(loaded);
      setLog((entries) => [...entries, `Loaded ${name}`]);
    },
    [name],
  );

  return (
    <div className="demo-stack">
      <Field label="User">
        <select
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        >
          {Object.keys(PROFILES).map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Readout label="Profile">{profile ?? `Loading ${name}…`}</Readout>
      <List label="Requests" empty="No requests yet">
        {log.map((entry, index) => (
          <li key={index}>{entry}</li>
        ))}
      </List>
      <Hint>Switch users quickly: the request still loading is cancelled.</Hint>
    </div>
  );
}
