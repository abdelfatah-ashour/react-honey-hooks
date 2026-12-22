import { usePrefersColorScheme } from "@luffyts/react-honey-hooks";
import { Hint, Readout } from "../components/demo";

const themes = {
  light: { name: "Light", icon: "☀️" },
  dark: { name: "Dark", icon: "🌙" },
};

/** A card that follows your system's light or dark setting; change it to see the card switch. */
export default function UsePrefersColorSchemeDemo() {
  const scheme = usePrefersColorScheme();
  const { name, icon } = themes[scheme];

  return (
    <div className="demo-stack">
      <div className={`demo-scheme demo-scheme--${scheme}`}>
        <span aria-hidden="true" className="demo-scheme__icon">
          {icon}
        </span>
        <Readout label="System theme">{name}</Readout>
      </div>
      <Hint>Switch your operating system between light and dark mode.</Hint>
    </div>
  );
}
