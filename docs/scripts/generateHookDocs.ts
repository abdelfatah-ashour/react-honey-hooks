/** A file to write under the docs site's `docs/` folder. */
export interface GeneratedFile {
  /** The path relative to `docs/docs/`, such as `hooks/state-hooks/useToggle.mdx`. */
  path: string;
  content: string;
}

export interface HookDocsInput {
  /** The text of `README.md`. */
  readme: string;
  /** The text of each hook's `src/<hook>.md`, by hook name. */
  hookFiles: ReadonlyMap<string, string>;
  /** The hooks with a live demo in `docs/src/demos/<hook>.tsx`. */
  demos: ReadonlySet<string>;
}

const repo = "https://github.com/abdelfatah-ashour/react-honey-hooks";
/** Where GitHub Pages serves the docs site, which links in the README and hook files use. */
export const site = "https://abdelfatah-ashour.github.io/react-honey-hooks";

/**
 * Rewrites the links in `source` for the docs site: `./useX.md` (a hook's file, as GitHub shows
 * it) to the hook's page, and absolute links to the site to site-relative ones.
 */
function linkForSite(text: string, listed: ReadonlySet<string>, source: string): string {
  return text
    .replace(/\]\(\.\/(use\w+)\.md(#[\w-]+)?\)/g, (_link, hook: string, fragment = "") => {
      if (!listed.has(hook)) {
        throw new Error(`${source} links to ./${hook}.md, which is not in the README's hook list`);
      }
      return `](/docs/hooks/${hook}${String(fragment)})`;
    })
    .split(`](${site}/`)
    .join("](/");
}

/** A `###` heading of the README's hook list and the hooks under it, in order. */
export interface Category {
  label: string;
  hooks: string[];
  /** Each hook's summary: the text after its link in the list. */
  summaries: Map<string, string>;
}

/** Turns a heading such as "State hooks" into a folder name such as "state-hooks". */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The categories of the README's `## Hooks` list, in order. */
export function readHookList(readme: string): Category[] {
  const categories: Category[] = [];
  let inList = false;
  for (const line of readme.split("\n")) {
    if (line.startsWith("## ")) {
      inList = line === "## Hooks";
    } else if (inList && line.startsWith("### ")) {
      categories.push({ label: line.slice(4), hooks: [], summaries: new Map() });
    } else if (inList && line.startsWith("- ")) {
      const [, hook, url, summary = ""] = /^- \[`(use\w+)`\]\(([^)]*)\): (\S.*)$/.exec(line) ?? [];
      if (!hook) throw new Error(`Can't read this line of the README's hook list: ${line}`);
      const page = `${site}/docs/hooks/${hook}`;
      if (url !== page) throw new Error(`The README's line for ${hook} must link to ${page}`);
      if (categories.some((category) => category.hooks.includes(hook))) {
        throw new Error(`${hook} is in the README's hook list twice`);
      }
      const category = categories.at(-1);
      if (!category) {
        throw new Error(`${hook} is in the README's hook list before any ### category heading`);
      }
      category.hooks.push(hook);
      category.summaries.set(hook, summary);
    }
  }
  return categories;
}

/**
 * A hook's page: its file's body under frontmatter, without the `# \`useX\`` heading, and with
 * its live demo just before `## Example` when it has one.
 */
function hookPage(page: {
  hook: string;
  file: string;
  /** The hook's place in its category, from 1. */
  position: number;
  hasDemo: boolean;
  /** Every hook in the README's list. */
  listed: ReadonlySet<string>;
}): string {
  const { hook, file, position, hasDemo } = page;
  const title = `# \`${hook}\``;
  if (!file.startsWith(`${title}\n`)) {
    throw new Error(`src/${hook}.md must start with the heading ${title}`);
  }
  if (!/^## Example$/m.test(file)) throw new Error(`src/${hook}.md has no ## Example section`);
  let body = linkForSite(file.slice(title.length).trimStart(), page.listed, `src/${hook}.md`);
  const head = [
    "---",
    `title: ${hook}`,
    `slug: /hooks/${hook}`,
    `sidebar_position: ${String(position)}`,
    `custom_edit_url: ${repo}/edit/master/src/${hook}.md`,
    "---",
    "",
  ];
  if (hasDemo) {
    head.push(
      'import LiveDemo from "@site/src/components/LiveDemo";',
      `import Demo from "@site/src/demos/${hook}";`,
      "",
    );
    body = body.replace(/^## Example$/m, "## Live demo\n\n<LiveDemo demo={Demo} />\n\n## Example");
  }
  return [...head, body].join("\n");
}

/**
 * The intro page: the README above its hook list, without the title, the badges and the link to
 * the docs site itself.
 */
function introPage(readme: string, listed: ReadonlySet<string>): string {
  const top = readme.split("\n## Hooks\n")[0] ?? "";
  const kept = top
    .split("\n")
    .filter(
      (line) => !line.startsWith("# ") && !line.startsWith("[![") && !line.includes(`](${site}/)`),
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return [
    "---",
    "title: Getting started",
    "sidebar_position: 1",
    `custom_edit_url: ${repo}/edit/master/README.md`,
    "---",
    "",
    linkForSite(kept, listed, "README.md"),
    "",
  ].join("\n");
}

/**
 * Builds the docs site's intro page and hook pages from the README and each hook's
 * `src/<hook>.md`.
 */
export function generateHookDocs({ readme, hookFiles, demos }: HookDocsInput): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const categories = readHookList(readme).filter((category) => category.hooks.length > 0);
  const listed = new Set(categories.flatMap((category) => category.hooks));
  for (const hook of hookFiles.keys()) {
    if (!listed.has(hook)) throw new Error(`src/${hook}.md has no line in the README's hook list`);
  }
  files.push({ path: "intro.mdx", content: introPage(readme, listed) });
  categories.forEach((category, index) => {
    const folder = `hooks/${slugify(category.label)}`;
    const meta = { label: category.label, position: index + 1 };
    files.push({
      path: `${folder}/_category_.json`,
      content: `${JSON.stringify(meta, null, 2)}\n`,
    });
    category.hooks.forEach((hook, position) => {
      const file = hookFiles.get(hook);
      if (file === undefined) {
        throw new Error(`${hook} is in the README's hook list but has no src/${hook}.md`);
      }
      const content = hookPage({
        hook,
        file,
        position: position + 1,
        hasDemo: demos.has(hook),
        listed,
      });
      files.push({ path: `${folder}/${hook}.mdx`, content });
    });
  });
  return files;
}
