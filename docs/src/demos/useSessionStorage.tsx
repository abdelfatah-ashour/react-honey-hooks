import { useSessionStorage } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

const steps = ["Cart", "Shipping", "Payment"];

/** A checkout that remembers its step after a reload, but only in this tab. */
export default function UseSessionStorageDemo() {
  const [step, setStep, startOver] = useSessionStorage("react-honey-hooks-docs:checkout-step", 1);

  return (
    <div className="demo-stack">
      <ol aria-label="Checkout steps" className="demo-steps">
        {steps.map((name, index) => (
          <li
            key={name}
            aria-current={index + 1 === step ? "step" : undefined}
            className={index + 1 < step ? "demo-steps__done" : undefined}
          >
            {name}
          </li>
        ))}
      </ol>
      <Readout label="Checkout">
        Step {step} of {steps.length}: {steps[step - 1]}
      </Readout>
      <div className="demo-row">
        <Button
          variant="primary"
          disabled={step >= steps.length}
          onClick={() => {
            setStep((current) => current + 1);
          }}
        >
          Continue
        </Button>
        <Button variant="outline" onClick={startOver}>
          Start over
        </Button>
      </div>
      <Hint>Reload the page: the step stays. Open it in a new tab: it starts again.</Hint>
    </div>
  );
}
