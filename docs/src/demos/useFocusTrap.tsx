import { useRef, useState } from "react";
import { useFocusTrap, useHotkey } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Readout } from "../components/demo";

/** A rename dialog that keeps Tab inside it while open, then hands focus back to its opener. */
export default function UseFocusTrapDemo() {
  const [fileName, setFileName] = useState("notes.txt");
  const [draft, setDraft] = useState<string | null>(null);
  const open = draft !== null;
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);
  const close = () => {
    setDraft(null);
  };
  useHotkey("Escape", close, { enabled: open, ignoreInputs: false });

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="File">{fileName}</Readout>
        <Button
          onClick={() => {
            setDraft(fileName);
          }}
        >
          Rename file
        </Button>
      </div>
      {open && (
        <div ref={dialogRef} role="dialog" aria-label="Rename" className="demo-dialog">
          <Field label="File name">
            <input
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
              }}
            />
          </Field>
          <div className="demo-row">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setFileName(draft.trim() || fileName);
                close();
              }}
            >
              Save
            </Button>
          </div>
        </div>
      )}
      <Hint>Open the dialog and press Tab: focus stays inside it until you close it.</Hint>
    </div>
  );
}
