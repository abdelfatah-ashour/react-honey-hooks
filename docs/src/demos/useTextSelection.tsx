import { useRef, useState } from "react";
import { useTextSelection } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel } from "../components/demo";

/** A "Quote" button that pops up under text you select in the article. */
export default function UseTextSelectionDemo() {
  const articleRef = useRef<HTMLElement>(null);
  const { text, rect } = useTextSelection(articleRef);
  const [quote, setQuote] = useState("");

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Panel ref={articleRef} title="Did you know?">
          <p>A bee visits about two million flowers to make one jar of honey.</p>
        </Panel>
      </div>
      {rect && text.trim() && (
        <Button
          variant="primary"
          className="demo-popover"
          style={{
            "--float-top": `${String(rect.bottom + 4)}px`,
            "--float-left": `${String(rect.left)}px`,
          }}
          // Keep the selection when the button is pressed.
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          onClick={() => {
            setQuote(text.trim());
            document.getSelection()?.removeAllRanges();
          }}
        >
          Quote
        </Button>
      )}
      <blockquote role="status" aria-label="Quote" className="demo-callout demo-quote">
        {quote ? `“${quote}”` : "Nothing quoted yet"}
      </blockquote>
      <Hint>Select text in the article to quote it.</Hint>
    </div>
  );
}
