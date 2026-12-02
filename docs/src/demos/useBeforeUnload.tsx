import { useState } from "react";
import { useBeforeUnload } from "react-honey-hooks";

/** A comment box that asks before the page is left while the comment has unsaved changes. */
export default function UseBeforeUnloadDemo() {
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState("");
  const unsaved = draft.trim() !== saved.trim();
  useBeforeUnload(unsaved);

  return (
    <div>
      <textarea
        aria-label="Comment"
        placeholder="Write a comment, then try to reload the page"
        rows={3}
        style={{ width: "100%" }}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
      />
      <button
        type="button"
        className="button button--secondary button--sm"
        disabled={!unsaved}
        onClick={() => {
          setSaved(draft);
        }}
      >
        Save
      </button>
      <p role="status" className="margin-top--sm">
        {unsaved
          ? "Unsaved changes: leaving the page will ask you to confirm."
          : "No unsaved changes."}
      </p>
    </div>
  );
}
