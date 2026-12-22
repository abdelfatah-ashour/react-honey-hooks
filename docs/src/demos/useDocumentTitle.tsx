import { useState } from "react";
import { useDocumentTitle } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

/** Puts the unread count in the tab title, putting the old title back when it unmounts. */
function UnreadTitle({ unread }: { unread: number }) {
  useDocumentTitle(unread > 0 ? `(${String(unread)}) Inbox` : "Inbox", { restoreOnUnmount: true });
  return null;
}

/** An inbox that can show its unread count in the browser tab's title. */
export default function UseDocumentTitleDemo() {
  const [unread, setUnread] = useState(2);
  const [inTitle, setInTitle] = useState(false);

  return (
    <div className="demo-stack">
      {inTitle && <UnreadTitle unread={unread} />}
      <Readout label="Inbox">{unread} unread</Readout>
      <div className="demo-row">
        <Button
          onClick={() => {
            setUnread(unread + 1);
          }}
        >
          New message
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setUnread(0);
          }}
        >
          Mark all read
        </Button>
      </div>
      <label className="demo-check">
        <input
          type="checkbox"
          checked={inTitle}
          onChange={(event) => {
            setInTitle(event.target.checked);
          }}
        />
        Show in tab title
      </label>
      <Hint>Switch it on, then look at this tab&apos;s title.</Hint>
    </div>
  );
}
