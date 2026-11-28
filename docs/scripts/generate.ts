/**
 * Writes the docs site's intro page and hook pages, from README.md and each hook's
 * `src/<hook>.md`, before the site starts or builds. The pages are generated, not committed:
 * edit the README or the hook's file instead. Node runs this file as it is, without the root
 * packages, because the Docs workflow only installs the docs site's.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateHookDocs } from "./generateHookDocs.ts";
import { readHookDocsInput } from "./readHookDocsInput.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const docsDir = join(root, "docs/docs");

const files = generateHookDocs(readHookDocsInput(root));

rmSync(join(docsDir, "hooks"), { recursive: true, force: true });
for (const file of files) {
  const path = join(docsDir, file.path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, file.content);
}
console.log(`Generated ${String(files.length)} docs files from README.md and src/*.md`);
