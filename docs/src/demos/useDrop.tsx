import { useRef, useState } from "react";
import { useDrop } from "@luffyts/react-honey-hooks";
import { List, Panel, Surface } from "../components/demo";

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
    <div className="demo-stack">
      <p>
        Drag <a href="https://react.dev/">this link</a> or this note: <DraggableNote /> into the
        box.
      </p>
      <Surface ref={zone} label="Drop zone" active={isOver} className="demo-dropzone">
        {isOver ? "Drop it to save it" : "Drag a link or some text here"}
      </Surface>
      <div className="demo-row demo-wide">
        <Panel title="Bookmarks">
          <List label="Bookmarks" empty="No bookmarks yet">
            {bookmarks.map((uri, index) => (
              <li key={index}>
                <a href={uri}>{uri}</a>
              </li>
            ))}
          </List>
        </Panel>
        <Panel title="Notes">
          <List label="Notes" empty="No notes yet">
            {notes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </List>
        </Panel>
      </div>
    </div>
  );
}

/** A bit of text you can drag, which carries "Buy honey" as plain text. */
function DraggableNote() {
  return (
    <span
      draggable
      className="demo-chip"
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", "Buy honey");
      }}
    >
      Buy honey
    </span>
  );
}
