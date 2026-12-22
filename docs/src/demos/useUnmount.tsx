import { useState } from "react";
import { useUnmount } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, List, Panel } from "../components/demo";

/** A comment box that saves its draft as it closes, whatever was typed last. */
function CommentPanel({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (draft: string) => void;
}) {
  const [draft, setDraft] = useState("");
  useUnmount(() => {
    onSave(draft);
  });

  return (
    <Panel title="Comment">
      <Field label="Your comment">
        <textarea
          rows={2}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
        />
      </Field>
      <div className="demo-row">
        <Button onClick={onClose}>Close</Button>
      </div>
    </Panel>
  );
}

/** Open the comment box, type, then close it: the draft is saved only as it closes. */
export default function UseUnmountDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  return (
    <div className="demo-stack">
      <Button
        variant="primary"
        disabled={open}
        onClick={() => {
          setOpen(true);
        }}
      >
        Write a comment
      </Button>
      {open && (
        <div className="demo-wide">
          <CommentPanel
            onClose={() => {
              setOpen(false);
            }}
            onSave={(draft) => {
              setSaved((drafts) => [...drafts, draft]);
            }}
          />
        </div>
      )}
      <List label="Saved drafts" empty="No drafts saved yet.">
        {saved.map((draft, index) => (
          <li key={index}>Draft saved: {draft}</li>
        ))}
      </List>
      <Hint>Typing re-renders the comment box; only closing it saves the draft.</Hint>
    </div>
  );
}
