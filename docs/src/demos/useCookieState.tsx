import { useCookieState } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Readout } from "../components/demo";

/** A cookie banner that remembers the choice in a cookie for a day, so it survives a reload. */
export default function UseCookieStateDemo() {
  const [consent, setConsent] = useCookieState("honey-demo-consent", {
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });

  if (consent) {
    return (
      <div className="demo-stack">
        <div className="demo-row demo-row--end">
          <Readout label="Cookies">{consent === "accepted" ? "Accepted" : "Declined"}</Readout>
          <Button
            variant="outline"
            onClick={() => {
              setConsent(undefined);
            }}
          >
            Forget my choice
          </Button>
        </div>
        <Hint>Reload the page: the choice stays for a day.</Hint>
      </div>
    );
  }

  return (
    <div className="demo-stack">
      <div className="demo-row demo-wide">
        <Panel title="Cookie consent">
          <p>This demo would like to remember your choice in a cookie.</p>
          <div className="demo-row">
            <Button
              variant="primary"
              onClick={() => {
                setConsent("accepted");
              }}
            >
              Accept
            </Button>
            <Button
              onClick={() => {
                setConsent("declined");
              }}
            >
              Decline
            </Button>
          </div>
        </Panel>
      </div>
      <Hint>Make a choice, then reload the page.</Hint>
    </div>
  );
}
