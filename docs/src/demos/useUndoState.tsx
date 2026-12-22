import { useUndoState } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint } from "../components/demo";

/** A title field with undo and redo, one step per keystroke. */
export default function UseUndoStateDemo() {
  const [title, setTitle, { undo, redo, canUndo, canRedo }] = useUndoState("Draft");

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Field label="Title">
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
            }}
          />
        </Field>
        <Button onClick={undo} disabled={!canUndo}>
          Undo
        </Button>
        <Button onClick={redo} disabled={!canRedo}>
          Redo
        </Button>
      </div>
      <Hint>Each keystroke is one step of history.</Hint>
    </div>
  );
}
