import { useState } from "react";
import { useThrottledCallback } from "@luffyts/react-honey-hooks";
import { Field, Hint, Readout } from "../components/demo";

/** A draft saved at most once a second while you type, without waiting for you to stop. */
export default function UseThrottledCallbackDemo() {
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState("");
  // Stands in for a request to your server.
  const save = useThrottledCallback((text: string) => {
    setSaved(text);
  }, 1000);

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Draft">
          <textarea
            rows={3}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              save(event.target.value);
            }}
          />
        </Field>
      </div>
      <Readout label="Last saved">{saved || "Nothing saved yet"}</Readout>
      <Hint>Keep typing: the draft saves at most once a second, without waiting for a pause.</Hint>
    </div>
  );
}
