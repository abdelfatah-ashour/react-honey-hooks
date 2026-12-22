import { useId, useRef, useState } from "react";
import { useScroll } from "@luffyts/react-honey-hooks";
import { Hint, Readout } from "../components/demo";

const paragraphs = [
  "Forager bees fly up to three miles from the hive to drink nectar from flowers.",
  "Back at the hive, they pass the nectar to house bees, who add enzymes that break its sugars down.",
  "The house bees spread the nectar thinly over the honeycomb, where it starts to thicken.",
  "They fan it with their wings, day and night, until most of its water has gone.",
  "When it is thick enough to keep, they seal each cell with a cap of wax.",
  "A strong colony stores far more than it needs for winter, which is the honey we eat.",
];

/** An article with a reading-progress readout that follows how far it is scrolled. */
export default function UseScrollDemo() {
  const titleId = useId();
  const article = useRef<HTMLElement>(null);
  const { y } = useScroll(article);
  // How far the article can scroll, measured after each render: it depends on the screen's width.
  const [scrollable, setScrollable] = useState(0);
  const read = scrollable > 0 ? Math.min(100, Math.round((y / scrollable) * 100)) : 0;

  return (
    <div className="demo-stack">
      <Readout label="Read">{read}%</Readout>
      <article
        ref={(element) => {
          article.current = element;
          if (element) setScrollable(element.scrollHeight - element.clientHeight);
        }}
        aria-labelledby={titleId}
        tabIndex={0}
        className="demo-scroll"
      >
        <h3 id={titleId}>How bees make honey</h3>
        {paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </article>
      <Hint>Scroll the article: the readout shows how much of it you have read.</Hint>
    </div>
  );
}
