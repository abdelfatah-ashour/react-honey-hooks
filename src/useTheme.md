# `useTheme`

```ts
function useTheme(options?: ThemeOptions): Theme;

interface ThemeOptions {
  storageKey?: string; // "theme" unless given
}

interface Theme {
  readonly theme: "light" | "dark";
  readonly mode: ThemeMode;
  readonly setMode: (mode: ThemeMode) => void;
}

type ThemeMode = "light" | "dark" | "system";
```

A light/dark theme switch that can follow the system. `mode` is what the user chose:
`"light"`, `"dark"` or `"system"` (the default). `theme` is the color scheme to show, following
the system's `prefers-color-scheme` in `"system"` mode. The mode is kept in `localStorage` under
`storageKey`, so it survives reloads and syncs across tabs; anything stored there that isn't a
mode counts as `"system"`. It doesn't touch the page, so apply `theme` yourself, such as with a
class on `<html>`. On the server and while hydrating it is `{ mode: "system", theme: "light" }`.
`setMode` never changes, and writes under the latest `storageKey`.

## Example

```tsx
import { useEffect } from "react";
import { useTheme } from "@luffyts/react-honey-hooks";

function ThemeSwitch() {
  const { theme, mode, setMode } = useTheme();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <select
      value={mode}
      onChange={(event) => {
        setMode(event.target.value as typeof mode);
      }}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
```
