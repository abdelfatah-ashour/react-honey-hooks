# `useShare`

```ts
function useShare(): Share;

interface Share {
  readonly share: (data: ShareData) => Promise<boolean>;
  readonly canShare: (data: ShareData) => boolean;
  readonly isSupported: boolean;
  readonly error: Error | null;
}
```

Shares text, a link or files through the device's share sheet, with the Web Share API.
`share(data)` opens the sheet and resolves `true` once the user has shared. It never throws:

- If the user closes the sheet without sharing, it resolves `false` and `error` stays `null`.
- If the browser refuses (for example, a share that isn't started by a user action, or data it
  can't share) or has no Web Share API, it resolves `false` and sets `error`.

`error` is about the last share, so a later share that succeeds or is cancelled clears it.
`canShare(data)` asks the browser whether it can share `data`, such as a list of files, and
returns `false` where the browser can't say. Browsers only open the share sheet on secure
(`https:`) pages and in answer to a user action such as a click.

The Web Share API is in Safari, in Chrome and Edge on most platforms except Linux, and in
mobile browsers, but not in desktop Firefox. Check `isSupported` and show a fallback, such as
copying the link with [`useCopyToClipboard`](./useCopyToClipboard.md). `isSupported` is `true`
on the server and while hydrating, so the first render matches the server's; it then becomes
the browser's answer. `share` and `canShare` keep their identity.

## Example

```tsx
import { useCopyToClipboard, useShare } from "@luffyts/react-honey-hooks";

function ShareArticle({ title, url }: { title: string; url: string }) {
  const { share, isSupported, error } = useShare();
  const { copy, copied } = useCopyToClipboard();

  if (!isSupported) {
    return <button onClick={() => void copy(url)}>{copied ? "Link copied!" : "Copy link"}</button>;
  }

  return (
    <>
      <button onClick={() => void share({ title, url })}>Share</button>
      {error && <span role="alert">Couldn't share: {error.message}</span>}
    </>
  );
}
```
