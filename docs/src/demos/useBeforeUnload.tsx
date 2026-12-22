import { useState } from "react";
import { useBeforeUnload } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Pill, Readout } from "../components/demo";

/** A comment box that asks before the page is left while the comment has unsaved changes. */
export default function UseBeforeUnloadDemo() {
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState("");
  const unsaved = draft.trim() !== saved.trim();
  useBeforeUnload(unsaved);

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Comment">
          <textarea
            placeholder="Write a comment"
            rows={3}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
        </Field>
      </div>
      <div className="demo-row demo-row--end">
        <Button
          variant="primary"
          disabled={!unsaved}
          onClick={() => {
            setSaved(draft);
          }}
        >
          Save
        </Button>
        <Readout label="Draft">
          <Pill tone={unsaved ? "warning" : "success"}>
            {unsaved ? "Unsaved changes" : "No unsaved changes"}
          </Pill>
        </Readout>
      </div>
      <Hint>Write a comment, then try to reload the page: the browser asks you to confirm.</Hint>
    </div>
  );
}
