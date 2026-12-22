import { useCopyToClipboard } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

const COUPON = "HONEY20";

/** A coupon code with a copy button that confirms the copy, then resets. */
export default function UseCopyToClipboardDemo() {
  const { copy, copied, error } = useCopyToClipboard();

  return (
    <div className="demo-stack">
      <p>20% off your first order.</p>
      <div className="demo-row demo-row--end">
        <Readout label="Coupon code">{COUPON}</Readout>
        <Button
          variant="primary"
          onClick={() => {
            void copy(COUPON);
          }}
        >
          {copied ? "Copied!" : "Copy code"}
        </Button>
      </div>
      {error && (
        <div role="alert" className="demo-callout">
          <p>Couldn&apos;t copy: {error.message}</p>
        </div>
      )}
    </div>
  );
}
