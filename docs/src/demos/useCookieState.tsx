import { useCookieState } from "react-honey-hooks";

/** A cookie banner that remembers the choice in a cookie for a day, so it survives a reload. */
export default function UseCookieStateDemo() {
  const [consent, setConsent] = useCookieState("honey-demo-consent", {
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });

  if (consent) {
    return (
      <div>
        <p>
          <span role="status">You {consent} cookies.</span> Reload the page: the choice stays.
        </p>
        <button
          type="button"
          className="button button--secondary button--sm"
          onClick={() => {
            setConsent(undefined);
          }}
        >
          Forget my choice
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Cookie consent" className="alert alert--secondary">
      <p>This demo would like to remember your choice in a cookie.</p>
      <button
        type="button"
        className="button button--primary button--sm margin-right--sm"
        onClick={() => {
          setConsent("accepted");
        }}
      >
        Accept
      </button>
      <button
        type="button"
        className="button button--secondary button--sm"
        onClick={() => {
          setConsent("declined");
        }}
      >
        Decline
      </button>
    </section>
  );
}
