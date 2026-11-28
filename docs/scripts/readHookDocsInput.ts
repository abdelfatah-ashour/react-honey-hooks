import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { HookDocsInput } from "./generateHookDocs.ts";

/** The names of the files in `dir` that match `pattern`, without their extension. */
function namesIn(dir: string, pattern: RegExp): string[] {
  return readdirSync(dir)
    .filter((file) => pattern.test(file))
    .map((file) => file.slice(0, file.indexOf(".")));
}

/**
 * What the docs pages are generated from, read from the repository at `root`: README.md, each
 * hook's `src/<hook>.md` and the demos in `docs/src/demos/`.
 */
export function readHookDocsInput(root: string): HookDocsInput {
  const srcDir = join(root, "src");
  return {
    readme: readFileSync(join(root, "README.md"), "utf8"),
    hookFiles: new Map(
      namesIn(srcDir, /^use\w+\.md$/).map((hook) => [
        hook,
        readFileSync(join(srcDir, `${hook}.md`), "utf8"),
      ]),
    ),
    demos: new Set(namesIn(join(root, "docs/src/demos"), /^use\w+\.tsx$/)),
  };
}
