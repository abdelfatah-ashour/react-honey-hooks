import { useRef, useState } from "react";
import { useClickOutside } from "@luffyts/react-honey-hooks";
import { Button, Hint } from "../components/demo";

/** A dropdown menu that closes when you click or tap anywhere outside it. */
export default function UseClickOutsideDemo() {
  const [open, setOpen] = useState(false);
  // The button is inside too, so clicking it toggles the menu rather than counting as outside.
  const menuRef = useRef<HTMLDivElement>(null);
  useClickOutside(
    menuRef,
    () => {
      setOpen(false);
    },
    { enabled: open },
  );

  return (
    <div className="demo-stack">
      <div ref={menuRef} className="demo-stack demo-stack--tight">
        <Button
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
          }}
        >
          Menu
        </Button>
        {open && (
          <ul aria-label="Menu items" className="demo-menu">
            <li>Profile</li>
            <li>Settings</li>
            <li>Sign out</li>
          </ul>
        )}
      </div>
      <Hint>Click outside the menu to close it.</Hint>
    </div>
  );
}
