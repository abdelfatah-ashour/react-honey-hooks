import { useRef, useState } from "react";
import { useFileDrop } from "@luffyts/react-honey-hooks";
import { Field, List, Panel, Surface } from "../components/demo";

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
    <div className="demo-stack">
      <Surface ref={zone} label="Photo drop zone" active={isOver} className="demo-dropzone">
        {isOver ? "Let go to add them" : "Drop photos here"}
      </Surface>
      <Field label="Or choose photos">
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
      </Field>
      <div className="demo-row demo-wide">
        <Panel title="Added">
          <List label="Added" empty="No photos yet">
            {added.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </List>
        </Panel>
        <Panel title="Not photos">
          <List label="Not photos" empty="Nothing turned away">
            {rejected.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </List>
        </Panel>
      </div>
    </div>
  );
}
