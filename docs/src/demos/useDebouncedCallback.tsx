import { useState } from "react";
import { useDebouncedCallback } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Pill, Readout } from "../components/demo";

/** A note that autosaves once typing pauses for a second, or at once with Save now. */
export default function UseDebouncedCallbackDemo() {
  const [note, setNote] = useState("");
  const [savedNote, setSavedNote] = useState("");
  // Stands in for a request to your server.
  const saveSoon = useDebouncedCallback((text: string) => {
    setSavedNote(text);
  }, 1000);
  const saved = note === savedNote;

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Note">
          <textarea
            rows={3}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              saveSoon(event.target.value);
            }}
          />
        </Field>
      </div>
      <div className="demo-row">
        <Button onClick={saveSoon.flush}>Save now</Button>
        <Pill tone={saved ? "success" : "warning"}>
          {saved ? "All changes saved" : "Unsaved changes"}
        </Pill>
      </div>
      <Readout label="Last saved">{savedNote || "Nothing yet"}</Readout>
      <Hint>The note saves itself once you stop typing for a second.</Hint>
    </div>
  );
}
