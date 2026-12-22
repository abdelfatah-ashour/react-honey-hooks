import { type ThemeMode, useTheme } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

const modes: { mode: ThemeMode; name: string }[] = [
  { mode: "light", name: "Light" },
  { mode: "dark", name: "Dark" },
  { mode: "system", name: "System" },
];

const themes = {
  light: { name: "Light", icon: "☀️" },
  dark: { name: "Dark", icon: "🌙" },
};

/** A Light, Dark or System switch that themes a card and remembers your pick. */
export default function UseThemeDemo() {
  // Its own key, so the demo's pick doesn't change the docs site's theme.
  const { theme, mode, setMode } = useTheme({ storageKey: "react-honey-hooks-docs:theme" });
  const { name, icon } = themes[theme];

  return (
    <div className="demo-stack">
      <div role="group" aria-label="Theme" className="demo-row">
        {modes.map((option) => (
          <Button
            key={option.mode}
            variant={option.mode === mode ? "primary" : "outline"}
            aria-pressed={option.mode === mode}
            onClick={() => {
              setMode(option.mode);
            }}
          >
            {option.name}
          </Button>
        ))}
      </div>
      <div className={`demo-scheme demo-scheme--${theme}`}>
        <span aria-hidden="true" className="demo-scheme__icon">
          {icon}
        </span>
        <Readout label="Card theme">{name}</Readout>
      </div>
      <Hint>Pick System, then switch your operating system between light and dark mode.</Hint>
    </div>
  );
}
