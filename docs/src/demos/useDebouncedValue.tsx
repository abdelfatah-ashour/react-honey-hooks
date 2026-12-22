import { useState } from "react";
import { useDebouncedValue } from "@luffyts/react-honey-hooks";
import { Field, Hint, Readout } from "../components/demo";

const quoted = (text: string) => (text ? `“${text}”` : "Nothing yet");

/** A search box that only searches once typing pauses for half a second. */
export default function UseDebouncedValueDemo() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 500);

  return (
    <div className="demo-stack">
      <Field label="Search hooks">
        <input
          type="search"
          placeholder="Search hooks…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      </Field>
      <div className="demo-row">
        <Readout label="You typed">{quoted(query)}</Readout>
        <Readout label="Searching for">{quoted(debouncedQuery)}</Readout>
      </div>
      <Hint>Type, then pause: the search waits for half a second without typing.</Hint>
    </div>
  );
}
