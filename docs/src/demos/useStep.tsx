import { useStep } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

const steps = ["Cart", "Shipping", "Payment"];

/** A checkout wizard whose Back and Next buttons stop at the first and last step. */
export default function UseStepDemo() {
  const { step, next, prev, isFirst, isLast } = useStep(steps.length);

  return (
    <div className="demo-stack">
      <ol aria-label="Checkout steps" className="demo-steps">
        {steps.map((name, index) => (
          <li
            key={name}
            aria-current={index === step ? "step" : undefined}
            className={index < step ? "demo-steps__done" : undefined}
          >
            {name}
          </li>
        ))}
      </ol>
      <Readout label="Checkout">
        Step {step + 1} of {steps.length}: {steps[step]}
      </Readout>
      <div className="demo-row">
        <Button onClick={prev} disabled={isFirst}>
          Back
        </Button>
        <Button variant="primary" onClick={next} disabled={isLast}>
          Next
        </Button>
      </div>
    </div>
  );
}
