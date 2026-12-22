import { useState } from "react";
import { useScrollLock } from "@luffyts/react-honey-hooks";
import { Button, Hint, List, Readout } from "../components/demo";

/** A cart drawer that stops the page behind it scrolling while it is open. */
export default function UseScrollLockDemo() {
  const [open, setOpen] = useState(false);
  useScrollLock(open);
  const close = () => {
    setOpen(false);
  };

  return (
    <div className="demo-stack">
      <Button
        variant="primary"
        onClick={() => {
          setOpen(true);
        }}
      >
        Open cart
      </Button>
      {open && (
        <div className="demo-overlay" onClick={close}>
          <aside
            role="dialog"
            aria-label="Cart"
            className="demo-drawer"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <h3 className="demo-drawer__title">Your cart</h3>
            <List label="Cart items" empty="Your cart is empty">
              <li>
                2 jars of honey<span className="demo-list__actions">$18</span>
              </li>
            </List>
            <Readout label="Total">$18</Readout>
            <p>Try scrolling the page behind: it stays put.</p>
            <Button variant="primary" onClick={close}>
              Close
            </Button>
          </aside>
        </div>
      )}
      <Hint>Open the cart, then try scrolling the page behind it.</Hint>
    </div>
  );
}
