import { useResetState } from "@luffyts/react-honey-hooks";
import { Button, Field, Pill } from "../components/demo";

const saved = "Buy milk";

/** A note editor whose edits can be thrown away, back to the saved text. */
export default function UseResetStateDemo() {
  const [note, setNote, discard] = useResetState(saved);
  const edited = note !== saved;

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Note">
          <textarea
            rows={2}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
            }}
          />
        </Field>
      </div>
      <div className="demo-row">
        <Button variant="outline" onClick={discard} disabled={!edited}>
          Discard changes
        </Button>
        <Pill tone={edited ? "warning" : "success"}>{edited ? "Unsaved changes" : "Saved"}</Pill>
      </div>
    </div>
  );
}
