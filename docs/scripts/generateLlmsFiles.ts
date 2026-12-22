import { readHookList, site, type GeneratedFile, type HookDocsInput } from "./generateHookDocs.ts";

/**
 * The README's first paragraph above its sections, without the title, the badges and the link to
 * the docs site, as one line of plain text.
 */
function summaryOf(readme: string): string {
  const top = readme.split("\n## ")[0] ?? "";
  const paragraph = top
    .split("\n")
    .filter(
      (line) => !line.startsWith("# ") && !line.startsWith("[![") && !line.includes(`](${site}/)`),
    )
    .join("\n")
    .trim()
    .split(/\n\s*\n/)[0];
  if (!paragraph) throw new Error("README.md has no paragraph to use as the summary");
  return paragraph.replace(/\s*\n\s*/g, " ").replace(/\*\*/g, "");
}

/** The README's hook list without its empty categories. */
function listedCategories(readme: string) {
  return readHookList(readme).filter((category) => category.hooks.length > 0);
}

/**
 * Each listed hook's file, in the list's order. Refuses a listed hook with no file and a file
 * the list leaves out.
 */
function listedFiles(readme: string, hookFiles: ReadonlyMap<string, string>): Map<string, string> {
  const files = new Map<string, string>();
  for (const hook of listedCategories(readme).flatMap((category) => category.hooks)) {
    const file = hookFiles.get(hook);
    if (file === undefined) {
      throw new Error(`${hook} is in the README's hook list but has no src/${hook}.md`);
    }
    files.set(hook, file);
  }
  for (const hook of hookFiles.keys()) {
    if (!files.has(hook)) throw new Error(`src/${hook}.md has no line in the README's hook list`);
  }
  return files;
}

/**
 * Turns links to a hook's file, `./useX.md`, in `source` into links to the hook's page on the
 * docs site. Refuses a link to a hook that isn't listed.
 */
function absoluteLinks(text: string, listed: ReadonlyMap<string, string>, source: string): string {
  return text.replace(/\]\(\.\/(use\w+)\.md(#[\w-]+)?\)/g, (_link, hook: string, fragment = "") => {
    if (!listed.has(hook)) {
      throw new Error(`${source} links to ./${hook}.md, which is not in the README's hook list`);
    }
    return `](${site}/docs/hooks/${hook}${String(fragment)})`;
  });
}

/** `llms.txt`: the package's summary and its hook list, as https://llmstxt.org/ describes. */
function llmsTxt(readme: string): string {
  const lines = [
    "# react-honey-hooks",
    "",
    `> ${summaryOf(readme)}`,
    "",
    "Install it with `npm install @luffyts/react-honey-hooks` and import each hook by name from",
    '`"@luffyts/react-honey-hooks"`. Every hook\'s full documentation, with its signature and an',
    `example, is in [llms-full.txt](${site}/llms-full.txt).`,
  ];
  for (const category of listedCategories(readme)) {
    lines.push("", `## ${category.label}`, "");
    for (const hook of category.hooks) {
      lines.push(`- [${hook}](${site}/docs/hooks/${hook}): ${category.summaries.get(hook) ?? ""}`);
    }
  }
  return [...lines, ""].join("\n");
}

/** `llms-full.txt`: the package's summary, then every hook's file in the README list's order. */
function llmsFullTxt(readme: string, hookFiles: ReadonlyMap<string, string>): string {
  const listed = listedFiles(readme, hookFiles);
  const files = [...listed].map(([hook, file]) => absoluteLinks(file, listed, `src/${hook}.md`));
  return [
    "# react-honey-hooks",
    "",
    `> ${summaryOf(readme)}`,
    "",
    "Install it with `npm install @luffyts/react-honey-hooks` and import each hook by name from",
    '`"@luffyts/react-honey-hooks"`. This file has every hook\'s documentation, in the order of',
    `[llms.txt](${site}/llms.txt).`,
    "",
    ...files,
  ].join("\n");
}

/**
 * Builds `llms.txt` and `llms-full.txt` for the docs site's `static/` folder, which the site
 * serves at its root, from the README and each hook's `src/<hook>.md`.
 */
export function generateLlmsFiles({ readme, hookFiles }: HookDocsInput): GeneratedFile[] {
  return [
    { path: "llms.txt", content: llmsTxt(readme) },
    { path: "llms-full.txt", content: llmsFullTxt(readme, hookFiles) },
  ];
}
