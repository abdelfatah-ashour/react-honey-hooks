import { useMediaQuery } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

/** A navigation bar that shows its links on wide windows and a menu button on narrow ones. */
export default function UseMediaQueryDemo() {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <div className="demo-stack">
      <Readout label="Layout">{isDesktop ? "Desktop" : "Mobile"}</Readout>
      <nav aria-label="Demo" className="demo-navbar">
        <span className="demo-navbar__brand">Honey Shop</span>
        {isDesktop ? (
          <div className="demo-row">
            {["Home", "Pricing", "Blog"].map((page) => (
              <Button key={page} variant="outline">
                {page}
              </Button>
            ))}
          </div>
        ) : (
          <Button variant="outline" aria-label="Open menu">
            ☰
          </Button>
        )}
      </nav>
      <Hint>Resize the window across 768 px to switch layouts.</Hint>
    </div>
  );
}
