---
title: Hydration and server rendering
---

Next.js, Remix and other server-rendered React apps render each Client Component twice: first
on the server, to send HTML, then in the browser, where React _hydrates_ that HTML by attaching
event handlers to it. The browser's first render must produce the same output as the server's.
When it doesn't, React discards the server's HTML for that part of the page, renders it again
in the browser and reports a
[hydration error](https://nextjs.org/docs/messages/react-hydration-error).

## The usual cause

Reading something only the browser knows while rendering. The server has no `localStorage`, so
this component renders "light" there, while a browser with "dark" saved renders "dark" during
hydration:

```tsx
"use client";

import { useState } from "react";

// Don't do this: the server and the browser disagree.
export function ThemeLabel() {
  const [theme] = useState(() =>
    typeof window === "undefined" ? "light" : (localStorage.getItem("theme") ?? "light"),
  );
  return <p>Theme: {theme}</p>;
}
```

React reports "Hydration failed because the server rendered text didn't match the client". The
same goes for the window's size, media queries, the current time, the user's time zone and
anything else the server can't know.

## How the hooks avoid it

Every hook that reads browser-only state returns a fixed value during server rendering, and
returns that same value on the first render in the browser, while hydrating. Once hydration is
done, it re-renders with the real value and keeps following it. The server's HTML and the
browser's first render always match, so there's no hydration error:

```tsx
"use client";

import { useLocalStorage } from "@luffyts/react-honey-hooks";

export function ThemeLabel() {
  const [theme] = useLocalStorage<"light" | "dark">("theme", "light");
  return <p>Theme: {theme}</p>;
}
```

Each hook's page says what it returns on the server. These are the ones you'll meet most:

| Hook                                                                                                   | On the server and while hydrating          |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| [`useLocalStorage`](/docs/hooks/useLocalStorage), [`useSessionStorage`](/docs/hooks/useSessionStorage) | `initialValue`                             |
| [`useCookieState`](/docs/hooks/useCookieState)                                                         | `defaultValue`, or `undefined`             |
| [`useMediaQuery`](/docs/hooks/useMediaQuery)                                                           | `defaultValue`, or `false`                 |
| [`usePrefersColorScheme`](/docs/hooks/usePrefersColorScheme)                                           | `"light"`                                  |
| [`useTheme`](/docs/hooks/useTheme)                                                                     | `{ mode: "system", theme: "light" }`       |
| [`useWindowSize`](/docs/hooks/useWindowSize)                                                           | `serverSize`, or `{ width: 0, height: 0 }` |
| [`useNow`](/docs/hooks/useNow)                                                                         | `null`                                     |
| [`useIsClient`](/docs/hooks/useIsClient)                                                               | `false`                                    |

In an app without server rendering, such as a Vite single-page app, there is nothing to
hydrate, and these hooks return the real value from the very first render.

## Avoiding a flash of the default

Hydrating with the default means that a reader with "dark" saved sees "light" for a moment,
until hydration finishes and the real value replaces it. Whether that matters depends on what
you show.

**Show a placeholder.** When the value only makes sense in the browser, render a placeholder
until the hook has it. [`useIsClient`](/docs/hooks/useIsClient) is `false` until then, and
[`useNow`](/docs/hooks/useNow) returns `null`:

```tsx
"use client";

import { useIsClient, useLocalStorage, useNow } from "@luffyts/react-honey-hooks";

export function DraftStatus() {
  const isClient = useIsClient();
  const [drafts] = useLocalStorage<string[]>("drafts", []);
  const now = useNow();

  return (
    <p>
      {isClient ? `${String(drafts.length)} saved drafts` : "Loading drafts…"}
      {" · "}
      <time>{now ? now.toLocaleTimeString() : "--:--:--"}</time>
    </p>
  );
}
```

Give the placeholder the size of the real content, so the page doesn't shift when it appears.

**Read a cookie on the server.** Unlike `localStorage`, a cookie is sent with every request, so
a Server Component can read it with
[`cookies()`](https://nextjs.org/docs/app/api-reference/functions/cookies) and pass it to
[`useCookieState`](/docs/hooks/useCookieState) as `defaultValue`. The server, the first render in
the browser and the cookie then all agree, so nothing flashes:

```tsx
// app/settings/page.tsx
import { cookies } from "next/headers";
import { ThemeSwitch } from "./ThemeSwitch";

export default async function SettingsPage() {
  const theme = (await cookies()).get("theme")?.value ?? "light";
  return <ThemeSwitch initialTheme={theme} />;
}
```

```tsx
// app/settings/ThemeSwitch.tsx
"use client";

import { useCookieState } from "@luffyts/react-honey-hooks";

export function ThemeSwitch({ initialTheme }: { initialTheme: string }) {
  const [theme, setTheme] = useCookieState("theme", {
    defaultValue: initialTheme,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return (
    <button
      onClick={() => {
        setTheme(theme === "dark" ? "light" : "dark");
      }}
    >
      Theme: {theme}
    </button>
  );
}
```

Reading `cookies()` in a page or layout makes Next.js render that route on every request instead
of prerendering it, so this suits pages that are already dynamic. The cookie must not be
`HttpOnly`, or the hook can't read it in the browser.

**Theme the whole page before it paints.** For the page's colour scheme, where even a moment of
the wrong colours shows, Next.js's guide to
[preventing flash before hydration](https://nextjs.org/docs/app/guides/preventing-flash-before-hydration)
sets it with a small inline script before React loads. The hooks can then read and change the
saved theme as usual.
