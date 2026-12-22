import { useWindowScroll } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

/** A back-to-top button that appears once you scroll this page down. */
export default function UseWindowScrollDemo() {
  const { y } = useWindowScroll();

  return (
    <div className="demo-stack">
      <Readout label="Scrolled">{Math.round(y)} px</Readout>
      {y > 300 && (
        <Button
          variant="primary"
          className="demo-back-to-top"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Back to top
        </Button>
      )}
      <Hint>Scroll the page down past 300 px and a back-to-top button appears.</Hint>
    </div>
  );
}
