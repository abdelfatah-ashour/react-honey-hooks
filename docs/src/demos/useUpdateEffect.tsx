import { useState } from "react";
import { useUpdateEffect } from "react-honey-hooks";

/** A profile greeting that updates only after the user edits their name. */
export default function UseUpdateEffectDemo() {
  const [name, setName] = useState("Alex");
  const [previewName, setPreviewName] = useState("Alex");
  const [hasUpdated, setHasUpdated] = useState(false);

  useUpdateEffect(() => {
    setPreviewName(name.trim() || "stranger");
    setHasUpdated(true);
  }, [name]);

  return (
    <div>
      <div className="form-group">
        <label htmlFor="update-effect-name">Your name</label>
        <input
          id="update-effect-name"
          className="form-control"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
          placeholder="Enter your name"
        />
      </div>

      <div className="alert alert--secondary">
        <strong>Live preview</strong>
        <p className="margin-bottom--none" role="status">
          Hello, {previewName}!
        </p>
      </div>

      <p className="text--secondary" aria-live="polite">
        {hasUpdated
          ? "Preview updated after your edit."
          : "No edits yet. The effect was skipped on the first render."}
      </p>
    </div>
  );
}
