import { useRef, useState } from "react";
import { useFileDrop } from "react-honey-hooks";

/** A drop zone that takes photos and turns away other files, with a file picker as well. */
export default function UseFileDropDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const { isOver } = useFileDrop(
    zone,
    (accepted, refused) => {
      setAdded((current) => [...current, ...accepted.map((file) => file.name)]);
      setRejected((current) => [...current, ...refused.map((file) => file.name)]);
    },
    { accept: "image/*" },
  );

  return (
    <div>
      <div
        ref={zone}
        role="region"
        aria-label="Photo drop zone"
        className={`alert ${isOver ? "alert--success" : "alert--secondary"}`}
        style={{ borderStyle: "dashed", textAlign: "center" }}
      >
        {isOver ? "Let go to add them" : "Drop photos here"}
      </div>
      <label>
        Or choose photos{" "}
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            setAdded((current) => [...current, ...files.map((file) => file.name)]);
            event.target.value = "";
          }}
        />
      </label>
      <div className="margin-top--sm" style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        <div>
          <strong>Added</strong>
          <ul aria-label="Added">
            {added.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
        </div>
        <div>
          <strong>Not photos</strong>
          <ul aria-label="Not photos">
            {rejected.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
