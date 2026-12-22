import { useRef, useState } from "react";
import { useFocusWithin, useHotkey } from "@luffyts/react-honey-hooks";
import { Hint, List, Pill, Surface } from "../components/demo";

/** Press ? for a list of shortcuts, Escape to close it; only while this box has focus. */
export default function UseHotkeyDemo() {
  const [open, setOpen] = useState(false);
  // Listen only while the box has focus, so ? and Escape keep working on the rest of the page.
  const boxRef = useRef<HTMLDivElement>(null);
  const focused = useFocusWithin(boxRef);
  useHotkey(
    "?",
    () => {
      setOpen(true);
    },
    { enabled: focused },
  );
  useHotkey(
    "Escape",
    () => {
      setOpen(false);
    },
    { enabled: focused && open },
  );

  return (
    <div className="demo-stack">
      <Surface
        ref={boxRef}
        label="Shortcut demo"
        tabIndex={0}
        active={focused}
        className="demo-stack"
      >
        <Pill tone={focused ? "success" : "neutral"}>
          {focused ? "Listening" : "Not listening"}
        </Pill>
        <List label="Keyboard shortcuts" empty="Press ? to see the shortcuts.">
          {open && [
            <li key="move">
              <span>
                <kbd>J</kbd> / <kbd>K</kbd>
              </span>
              Next / previous message
            </li>,
            <li key="archive">
              <kbd>E</kbd>
              Archive
            </li>,
          ]}
        </List>
      </Surface>
      <Hint>Click the box first: the keys only work while it has focus.</Hint>
    </div>
  );
}
