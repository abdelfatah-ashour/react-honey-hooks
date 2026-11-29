---
title: Support policy
---

What you can rely on when you use React Honey Hooks in production.

## Versions

React Honey Hooks follows [Semantic Versioning](https://semver.org/):

- **Patch** releases (3.3.x) fix bugs.
- **Minor** releases (3.x.0) add hooks or options. Code that worked keeps working.
- **Major** releases (x.0.0) are the only ones that remove or change something you use. Each
  one comes with a section in [Migrating](./migrating.md).

Every release is listed in the
[changelog](https://github.com/abdelfatah-ashour/react-honey-hooks/blob/master/CHANGELOG.md).

## Deprecations

Before a hook or option is removed, it is deprecated in a minor release first:

- Its JSDoc gets a `@deprecated` tag naming what to use instead, so your editor strikes it
  through.
- In development it logs one `console.warn` the first time you use it. Production builds don't
  include the warning.
- It keeps working until the next major release, which is the earliest it can be removed.

## React

React 18 and React 19 are supported. The unit and server-rendering tests run on both, and the
browser tests run on React 19. Support for a React version is only dropped in a major release.

## Browsers

The last two versions of Chrome, Edge, Firefox and Safari are supported. The browser tests run
in Chromium, Firefox and WebKit.

Some hooks are built on APIs that not every browser has yet, such as Wake Lock, Fullscreen or
service workers. Those hooks return `isSupported`, so you can hide a feature the browser lacks.

## Server rendering

Every hook can render on the server without touching `window` or `document`. Each hook's page
says what it returns there. See [Using with Next.js](./nextjs.md).

## Security fixes

Only the latest major version gets security fixes. To report a vulnerability, see the
[security policy](https://github.com/abdelfatah-ashour/react-honey-hooks/blob/master/SECURITY.md).
