# react-honey-hooks

Small, typed React hooks published to npm. TypeScript only, no JavaScript source files.

## Rule: every change is test-driven and covers edge cases

Every change that adds or edits a hook or any other behaviour must follow TDD:

1. **Agree the seams first.** Before writing a test, state which public hook or behaviour is
   under test and confirm it with the user.
2. **Red before green.** Write one failing test, run it and see it fail for the expected reason,
   then write only enough code to pass it. Repeat one slice at a time (vertical slices); never
   write all the tests up front.
3. **Cover edge cases, not just the happy path.** Every new or changed behaviour needs tests for
   the relevant edge cases, for example:
   - empty, missing, `null`/`undefined` or invalid input (such as an invalid `Date`)
   - boundaries: zero, negative values, the exact moment a limit is reached
   - inputs or props changing between renders (`rerender`)
   - cleanup on unmount: no leaked listeners or timers
   - the latest callback being used after a re-render
   - server rendering (`renderToString`) for anything that touches `window` or `document`
   - for page-wide listeners: two instances of the hook, where one unmounts and the other
     keeps working
   - for a ref target: an element that mounts after the hook, and the ref moving to a new one
4. **Test through the public interface only.** Use `renderHook` and real DOM events. Don't test
   internals, mock React or assert values recomputed the way the code computes them.
5. **Refactor only when green**, as a separate step, and keep the tests passing.

A bug fix starts with a failing test that reproduces the bug.

## Conventions

- One hook per file in `src/`, with its unit tests next to it in `src/<hookName>.test.ts` and
  its docs in `src/<hookName>.md`.
- Real-browser e2e tests live in `e2e/<hookName>.test.tsx`. They import from
  `"@luffyts/react-honey-hooks"`, which resolves to the built `dist/` bundle, and run in Chromium,
  Firefox and WebKit. Cover each hook's main flows there with real user events.
- Server-rendering unit tests use `renderOnServer` from `src/testing/renderOnServer.ts`, which
  removes `window` and `document` while it renders, as on a real server.
- `bundle/treeShaking.test.ts` bundles each hook alone from `dist/` with esbuild and fails if
  the bundle has code from any `src/` file the hook doesn't import. Keep module-level code
  side-effect free (plain literals, or `/* @__PURE__ */` on calls) so bundlers can drop it.
  It also fails if a hook grows past its budget in `bundle/sizes.json` (its size plus 10%,
  minified and gzipped) or all of them pass 20 kB. When a hook grows on purpose or is added,
  run `UPDATE_SIZES=1 npm run test:bundle` and commit the new budgets.
- CI (`.github/workflows/ci.yml`) splits `npm run check` into parallel jobs, and the browser
  jobs run in Playwright's container image so they skip installing system libraries with apt.
  `ci/workflows.test.ts` fails if a script `check` runs is missing from `ci.yml`, or if an image
  tag isn't the Playwright version in `package-lock.json`. When Playwright is bumped, change
  every `mcr.microsoft.com/playwright:v<version>-noble` tag in `.github/workflows/` with it.
- No runtime dependencies: only `react` as a peer dependency.
- Export each hook and its public types from `src/index.ts` as named exports.
- Hooks must be SSR-safe and must not need memoised callbacks from callers.
- Add a JSDoc comment to each exported hook, ending with `@see` and the hook's docs page URL.
- Deprecate before removing, as the support policy promises: add `@deprecated` to the JSDoc,
  naming the replacement, and log one `console.warn` in development only. Remove it only in a
  major release. Nothing is deprecated yet, so the first deprecation adds a shared internal
  helper for the warning.
- Document each hook in `src/<hookName>.md`, in plain GitHub Markdown (no JSX or frontmatter):
  the heading `` # `useX` ``, a `ts` signature block, the prose, then `## Example` with a `tsx`
  example (TypeScript examples only). Link to another hook as `./useY.md`.
- List each hook in `README.md` under `## Hooks`, in its `###` category, as
  ``- [`useX`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useX): summary``.
  The list sets the docs site's categories and order. The README holds only the intro,
  installation, quick start and this list.

## Shared internal modules

These modules are internal: never export them from `src/index.ts`. A new or edited hook uses
them instead of writing its own copy; `GLOSSARY.md` names the ideas behind them.

- **Latest values:** keep a callback or option that effects, timers or listeners read later in
  `useLatest` (`src/useLatest.ts`), never in `useRef` plus a passive effect that copies it.
- **Delays:** take any delay through `src/delay.ts`: `oneShotDelay` for timeouts,
  `repeatDelay` for intervals and polling, and `createDebounced` / `createThrottled` (with
  their rate-limit rule) for debouncing and throttling. Don't re-decide what 0, negative, `NaN`
  or `Infinity` mean, and never pass `Infinity` to `setTimeout`.
- **Ref targets:** observe or listen to a ref's element with `useRefTarget`
  (`src/useRefTarget.ts`), so the hook follows an element that mounts later or changes.
- **Page-wide state:** read window or document state through a store made with
  `createPageStore` (`src/pageStore.ts`), one store per file, created at module level with
  `/* @__PURE__ */`. Reuse `visibilityStore`, `onlineStore` and the others rather than adding
  listeners for the same events. Check browser support with `useSupported`.
  Export a store's functions as function declarations, not `export const x = store.method`,
  which bundlers can't drop.
- **Async calls:** run them through `src/run.ts`: `createRuns` so only the latest call
  settles, `attempt` so a synchronous throw is a rejection, and `toError` for what was thrown.
- **Test fakes:** stub browser APIs with the helpers in `src/testing/`
  (`installMatchMedia`, `installIntersectionObserver`, `installResizeObserver`,
  `setVisibility` / `changeVisibility`, `setOnline`), and add a new helper there rather than
  stubbing globals in one test file. Shared e2e helpers live in `e2e/testing/`.

## Docs site

The docs site in `docs/` is a Docusaurus site with its own `package.json` (`npm install --prefix
docs`), published to GitHub Pages at https://abdelfatah-ashour.github.io/react-honey-hooks/ by
`.github/workflows/docs.yml` on every push to `master`. It imports the hooks from `src/`.

- The hook pages and the intro page are generated, never edited: `docs/scripts/generate.ts`
  (run before `start` and `build`) writes `docs/docs/hooks/` and `docs/docs/intro.mdx` from the
  README's hook list and each `src/<hookName>.md`, and adds the live demo when one exists. Both
  are git-ignored. It also writes `docs/static/llms.txt` (the hook list, for AI tools, as
  https://llmstxt.org/ describes) and `docs/static/llms-full.txt` (every hook's file) with
  `generateLlmsFiles`, also git-ignored. `generateHookDocs` refuses a listed hook with no file, a file the list
  leaves out, a wrong title, a missing `## Example` or a broken `./useY.md` link, and
  `docs/tests/coverage.test.ts` runs it on the repo, so `npm test` catches these.
- "Using with Next.js" (`docs/docs/nextjs.md`), "Migrating" (`docs/docs/migrating.md`) and
  "Support policy" (`docs/docs/support.md`) are written by hand. Keep the support policy true:
  change it in the same PR as anything that changes what it promises.
- Live demos live in `docs/src/demos/<hookName>.tsx`, embedded in the page with `<LiveDemo>`,
  and are tested with real user events in `docs/src/demos/<hookName>.test.tsx` (run by the e2e
  project against `dist/`). A hook without a demo must be listed in
  `docs/tests/hooksAwaitingDemo.ts`; take it off when you add the demo.
- `docs/site/site.test.ts` (`npm run test:docs`) builds the site and opens every page under the
  `/react-honey-hooks/` base path in Chromium, failing on any failed request or error.

## Commands

```bash
npm test             # unit tests: Vitest (jsdom)
npm run test:watch
npm run test:e2e     # build, then run e2e/ in real browsers (npx playwright install first)
npm run test:bundle  # build, then check that each hook bundles alone (tree-shaking)
npm run test:docs    # build the docs site, then open every page in Chromium
npm run docs:start   # docs site dev server
npm run check        # typecheck + lint + format check + unit + e2e + bundle + docs; must pass before committing
npm run build        # tsup -> dist/
# Unit tests on React 18, as CI runs them (`npm ci` goes back to React 19):
npm install --no-save react@18 react-dom@18 && npm test
```
