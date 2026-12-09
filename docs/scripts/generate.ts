/**
 * Writes the docs site's intro page and hook pages, and the `llms.txt` and `llms-full.txt` it
 * serves for AI tools, from README.md and each hook's `src/<hook>.md`, before the site starts or
 * builds. The pages are generated, not committed:
 * edit the README or the hook's file instead. Node runs this file as it is, without the root
 * packages, because the Docs workflow only installs the docs site's.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateHookDocs } from "./generateHookDocs.ts";
import { generateLlmsFiles } from "./generateLlmsFiles.ts";
import { readHookDocsInput } from "./readHookDocsInput.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const docsDir = join(root, "docs/docs");
const staticDir = join(root, "docs/static");

const input = readHookDocsInput(root);
const files = generateHookDocs(input);
const llmsFiles = generateLlmsFiles(input);

rmSync(join(docsDir, "hooks"), { recursive: true, force: true });
for (const file of files) {
  const path = join(docsDir, file.path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, file.content);
}
for (const file of llmsFiles) writeFileSync(join(staticDir, file.path), file.content);
console.log(
  `Generated ${String(files.length + llmsFiles.length)} docs files from README.md and src/*.md`,
);
