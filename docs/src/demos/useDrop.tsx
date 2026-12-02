import { useRef, useState } from "react";
import { useDrop } from "react-honey-hooks";

/** A drop zone that bookmarks dropped links and keeps dropped text as notes. */
export default function UseDropDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const { isOver } = useDrop(zone, {
    onUri: (uri) => {
      setBookmarks((current) => [...current, uri]);
    },
    onText: (text) => {
      setNotes((current) => [...current, text]);
    },
  });

  return (
    <div>
      <p>
        Try dragging <a href="https://react.dev/">this link</a> or{" "}
        <span
          draggable
          onDragStart={(event) => {
            event.dataTransfer.setData("text/plain", "Buy honey");
          }}
        >
          <strong>this text</strong>
        </span>{" "}
        into the box.
      </p>
      <div
        ref={zone}
        role="region"
        aria-label="Drop zone"
        className={`alert ${isOver ? "alert--success" : "alert--secondary"}`}
        style={{ borderStyle: "dashed", textAlign: "center" }}
      >
        {isOver ? "Drop it to save it" : "Drag a link or some text here"}
      </div>
      <strong>Bookmarks</strong>
      <ul aria-label="Bookmarks">
        {bookmarks.map((uri, index) => (
          <li key={index}>
            <a href={uri}>{uri}</a>
          </li>
        ))}
      </ul>
      <strong>Notes</strong>
      <ul aria-label="Notes">
        {notes.map((note, index) => (
          <li key={index}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
