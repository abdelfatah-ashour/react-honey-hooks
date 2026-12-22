import { generateHookDocs } from "./generateHookDocs";

const site = "https://abdelfatah-ashour.github.io/react-honey-hooks";
const edit = "https://github.com/abdelfatah-ashour/react-honey-hooks/edit/master";

/** A README with `list` as its hook list, between an intro and a closing section. */
function readmeWith(list: string): string {
  return ["# Title", "", "Intro.", "", "## Hooks", "", list, "", "## License", "", "MIT", ""].join(
    "\n",
  );
}

/** A line of the README's hook list. */
function item(hook: string, summary = "does a thing"): string {
  return `- [\`${hook}\`](${site}/docs/hooks/${hook}): ${summary}`;
}

/** A hook's `src/<hook>.md` file in the fixed outline. */
function hookFile(hook: string, body = "What it does."): string {
  return [
    `# \`${hook}\``,
    "",
    body,
    "",
    "## Example",
    "",
    "```tsx",
    `import { ${hook} } from "@luffyts/react-honey-hooks";`,
    "```",
    "",
  ].join("\n");
}

interface Fixture {
  readme: string;
  files: Record<string, string>;
  demos?: string[];
}

function generate({ readme, files, demos = [] }: Fixture) {
  return generateHookDocs({
    readme,
    hookFiles: new Map(Object.entries(files)),
    demos: new Set(demos),
  });
}

/** The content of the generated file at `path`, or `undefined` if there is none. */
function contentOf(fixture: Fixture, path: string): string | undefined {
  return generate(fixture).find((file) => file.path === path)?.content;
}

describe("generateHookDocs", () => {
  it("writes a page for a listed hook from its file, without the title heading", () => {
    const fixture = {
      readme: readmeWith(["### State hooks", "", item("useToggle")].join("\n")),
      files: { useToggle: hookFile("useToggle", "A boolean with named setters.") },
    };

    expect(contentOf(fixture, "hooks/state-hooks/useToggle.mdx")).toBe(
      [
        "---",
        "title: useToggle",
        "slug: /hooks/useToggle",
        "sidebar_position: 1",
        `custom_edit_url: ${edit}/src/useToggle.md`,
        "---",
        "",
        "A boolean with named setters.",
        "",
        "## Example",
        "",
        "```tsx",
        'import { useToggle } from "@luffyts/react-honey-hooks";',
        "```",
        "",
      ].join("\n"),
    );
  });

  it("files hooks under their category, ordered as the list orders them", () => {
    const readme = readmeWith(
      [
        "### State hooks",
        "",
        item("useToggle"),
        item("useCounter"),
        "",
        "### Timer hooks",
        "",
        item("useInterval"),
      ].join("\n"),
    );
    const files = generate({
      readme,
      files: {
        useToggle: hookFile("useToggle"),
        useCounter: hookFile("useCounter"),
        useInterval: hookFile("useInterval"),
      },
    });

    expect(files.map((file) => file.path).filter((path) => path.startsWith("hooks/"))).toEqual([
      "hooks/state-hooks/_category_.json",
      "hooks/state-hooks/useToggle.mdx",
      "hooks/state-hooks/useCounter.mdx",
      "hooks/timer-hooks/_category_.json",
      "hooks/timer-hooks/useInterval.mdx",
    ]);
    const content = (path: string) => files.find((file) => file.path === path)?.content;
    expect(JSON.parse(content("hooks/state-hooks/_category_.json") ?? "")).toEqual({
      label: "State hooks",
      position: 1,
    });
    expect(JSON.parse(content("hooks/timer-hooks/_category_.json") ?? "")).toEqual({
      label: "Timer hooks",
      position: 2,
    });
    expect(content("hooks/state-hooks/useCounter.mdx")).toContain("\nsidebar_position: 2\n");
    expect(content("hooks/timer-hooks/useInterval.mdx")).toContain("\nsidebar_position: 1\n");
  });

  it("writes no hook files for an empty list", () => {
    const hookPaths = (readme: string) =>
      generate({ readme, files: {} })
        .map((file) => file.path)
        .filter((path) => path.startsWith("hooks/"));

    expect(hookPaths(readmeWith(""))).toEqual([]);
  });

  it("leaves out a category with no hooks, numbering the others without a gap", () => {
    const readme = readmeWith(
      ["### State hooks", "", "### Timer hooks", "", item("useInterval")].join("\n"),
    );
    const files = generate({ readme, files: { useInterval: hookFile("useInterval") } });

    expect(files.map((file) => file.path).filter((path) => path.startsWith("hooks/"))).toEqual([
      "hooks/timer-hooks/_category_.json",
      "hooks/timer-hooks/useInterval.mdx",
    ]);
    const category = files.find((file) => file.path === "hooks/timer-hooks/_category_.json");
    expect(category?.content).toContain('"position": 1');
  });

  it("embeds the live demo just before the example when the hook has one", () => {
    const fixture = {
      readme: readmeWith(["### State hooks", "", item("useToggle")].join("\n")),
      files: { useToggle: hookFile("useToggle", "A boolean with named setters.") },
      demos: ["useToggle"],
    };

    expect(contentOf(fixture, "hooks/state-hooks/useToggle.mdx")).toBe(
      [
        "---",
        "title: useToggle",
        "slug: /hooks/useToggle",
        "sidebar_position: 1",
        `custom_edit_url: ${edit}/src/useToggle.md`,
        "---",
        "",
        'import LiveDemo from "@site/src/components/LiveDemo";',
        'import Demo from "@site/src/demos/useToggle";',
        "",
        "A boolean with named setters.",
        "",
        "## Live demo",
        "",
        "<LiveDemo demo={Demo} />",
        "",
        "## Example",
        "",
        "```tsx",
        'import { useToggle } from "@luffyts/react-honey-hooks";',
        "```",
        "",
      ].join("\n"),
    );
  });

  it("points links to other hooks' files and to the docs site at the site's own pages", () => {
    const body = [
      "Like [`useCounter`](./useCounter.md), see [its limits](./useCounter.md#limits).",
      `Read [Using with Next.js](${site}/docs/nextjs) and [npm](https://www.npmjs.com/).`,
    ].join("\n");
    const fixture = {
      readme: readmeWith(["### State hooks", "", item("useToggle"), item("useCounter")].join("\n")),
      files: { useToggle: hookFile("useToggle", body), useCounter: hookFile("useCounter") },
    };

    expect(contentOf(fixture, "hooks/state-hooks/useToggle.mdx")).toContain(
      [
        "Like [`useCounter`](/docs/hooks/useCounter), see [its limits](/docs/hooks/useCounter#limits).",
        "Read [Using with Next.js](/docs/nextjs) and [npm](https://www.npmjs.com/).",
      ].join("\n"),
    );
  });

  it("writes the intro page from the README above the hook list", () => {
    const readme = [
      "# 🍯 React Honey Hooks",
      "",
      "[![npm version](https://img.shields.io/npm/v/x)](https://www.npmjs.com/package/x)",
      "[![license: MIT](https://img.shields.io/npm/l/x)](./LICENSE)",
      "",
      `📖 **[Documentation with live examples](${site}/)**`,
      "",
      `**Small hooks.** See [Using with Next.js](${site}/docs/nextjs) and [\`useToggle\`](./useToggle.md).`,
      "",
      "## Installation",
      "",
      "npm install x",
      "",
      "## Hooks",
      "",
      "### State hooks",
      "",
      item("useToggle"),
      "",
      "## License",
      "",
      "MIT",
      "",
    ].join("\n");

    expect(contentOf({ readme, files: { useToggle: hookFile("useToggle") } }, "intro.mdx")).toBe(
      [
        "---",
        "title: Getting started",
        "sidebar_position: 1",
        `custom_edit_url: ${edit}/README.md`,
        "---",
        "",
        "**Small hooks.** See [Using with Next.js](/docs/nextjs) and [`useToggle`](/docs/hooks/useToggle).",
        "",
        "## Installation",
        "",
        "npm install x",
        "",
      ].join("\n"),
    );
  });

  describe("refuses", () => {
    const state = (...lines: string[]) => readmeWith(["### State hooks", "", ...lines].join("\n"));

    it("a listed hook with no file", () => {
      expect(() => generate({ readme: state(item("useToggle")), files: {} })).toThrow(
        "useToggle is in the README's hook list but has no src/useToggle.md",
      );
    });

    it("a hook file that is not in the list", () => {
      const files = { useToggle: hookFile("useToggle"), useCounter: hookFile("useCounter") };

      expect(() => generate({ readme: state(item("useToggle")), files })).toThrow(
        "src/useCounter.md has no line in the README's hook list",
      );
    });

    it("a file whose title is not its hook's name", () => {
      const readme = state(item("useToggle"));
      const misnamed = { useToggle: hookFile("useTogle") };
      const untitled = { useToggle: hookFile("useToggle").replace(/^# .*\n\n/, "") };

      expect(() => generate({ readme, files: misnamed })).toThrow(
        "src/useToggle.md must start with the heading # `useToggle`",
      );
      expect(() => generate({ readme, files: untitled })).toThrow(
        "src/useToggle.md must start with the heading # `useToggle`",
      );
    });

    it("a file with no example section", () => {
      const files = { useToggle: hookFile("useToggle").replace("## Example", "## Usage") };

      expect(() => generate({ readme: state(item("useToggle")), files })).toThrow(
        "src/useToggle.md has no ## Example section",
      );
    });

    it("a link to a hook that is not in the list", () => {
      const files = { useToggle: hookFile("useToggle", "See [`useCountr`](./useCountr.md).") };

      expect(() => generate({ readme: state(item("useToggle")), files })).toThrow(
        "src/useToggle.md links to ./useCountr.md, which is not in the README's hook list",
      );
    });

    it("a list line that does not link to its hook's page", () => {
      const files = { useToggle: hookFile("useToggle") };
      const anchor = "- [`useToggle`](#usetoggle): a boolean";

      expect(() => generate({ readme: state(anchor), files })).toThrow(
        `The README's line for useToggle must link to ${site}/docs/hooks/useToggle`,
      );
    });

    it("a hook listed twice", () => {
      const readme = readmeWith(
        ["### State hooks", "", item("useToggle"), "", "### Other", "", item("useToggle")].join(
          "\n",
        ),
      );

      expect(() => generate({ readme, files: { useToggle: hookFile("useToggle") } })).toThrow(
        "useToggle is in the README's hook list twice",
      );
    });

    it("a list line it cannot read", () => {
      const line = `- [useToggle](${site}/docs/hooks/useToggle): no backticks`;

      expect(() => generate({ readme: state(line), files: {} })).toThrow(
        `Can't read this line of the README's hook list: ${line}`,
      );
    });

    it("a hook listed before any category heading", () => {
      const files = { useToggle: hookFile("useToggle") };

      expect(() => generate({ readme: readmeWith(item("useToggle")), files })).toThrow(
        "useToggle is in the README's hook list before any ### category heading",
      );
    });
  });
});
