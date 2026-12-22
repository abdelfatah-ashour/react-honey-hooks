# Contributing

Thanks for helping. Bug reports, ideas for hooks, docs fixes and code are all welcome.

- **Found a bug?** Open a [bug report](https://github.com/abdelfatah-ashour/react-honey-hooks/issues/new?template=bug.yml).
- **Want a hook or an option?** Open a [feature request](https://github.com/abdelfatah-ashour/react-honey-hooks/issues/new?template=feature.yml)
  before writing code, so we can agree what it does first.
- **Looking for a first task?** Issues labelled
  [good first issue](https://github.com/abdelfatah-ashour/react-honey-hooks/labels/good%20first%20issue)
  are small and well scoped. Most add a live demo to a hook's docs page.
- **Found a security problem?** Don't open an issue: see the [security policy](./SECURITY.md).

By taking part you agree to the [code of conduct](./CODE_OF_CONDUCT.md).

## Setting up

You need Node.js 22.12 or newer.

```bash
npm install
npm install --prefix docs
npx playwright install
```

| Command              | What it does                                                        |
| -------------------- | ------------------------------------------------------------------- |
| `npm test`           | Unit tests (Vitest and jsdom)                                       |
| `npm run test:watch` | Unit tests, rerun on every change                                   |
| `npm run test:e2e`   | Builds the package, then runs the browser tests in three browsers   |
| `npm run docs:start` | Starts the docs site at http://localhost:3000/react-honey-hooks/    |
| `npm run check`      | Everything CI runs: typecheck, lint, format, all tests and the docs |

Run `npm run check` before you open a pull request.

## How changes are made

Every change is test-driven:

1. **Agree what you're changing first.** For a new hook or option, describe it in an issue and
   wait for a yes before writing code.
2. **Write one failing test, then the code that makes it pass.** Run the test and see it fail for
   the reason you expect. Repeat one small step at a time.
3. **Cover the edge cases,** not just the happy path: missing or invalid input, zero and negative
   values, props that change between renders, cleanup on unmount, and server rendering for
   anything that touches `window` or `document`.
4. **Test through the hook's public interface,** with `renderHook` and real DOM events.
5. **Refactor only once the tests pass.**

A bug fix starts with a test that reproduces the bug.

[CLAUDE.md](./CLAUDE.md) lists the full conventions: where files go, the shared internal
modules a hook should use instead of writing its own copy, and how each hook is documented.
[GLOSSARY.md](./GLOSSARY.md) names the ideas the hooks share.

## Adding a demo

Most docs pages have a live demo. To add one for `useX`:

1. Create `docs/src/demos/useX.tsx`: a small, realistic component that uses the hook, with a
   default export. Import the hook from `"@luffyts/react-honey-hooks"` and style it with the site's
   [Infima](https://infima.dev/) classes, as the other demos do. See
   [`useToggle.tsx`](./docs/src/demos/useToggle.tsx).
2. Test it in `docs/src/demos/useX.test.tsx` with real user events, as in
   [`useToggle.test.tsx`](./docs/src/demos/useToggle.test.tsx).
3. Take `useX` off the list in [`docs/tests/hooksAwaitingDemo.ts`](./docs/tests/hooksAwaitingDemo.ts).
4. Check it with `npm run docs:start` and `npm run test:e2e`.

The demo appears on the hook's page on its own.

## Pull requests

Keep a pull request to one change, and say what it changes and why. CI runs everything in
`npm run check`, split into parallel jobs: the Node checks on Node 22 and 24, the browser tests
once per browser, and the unit tests again on React 18.
