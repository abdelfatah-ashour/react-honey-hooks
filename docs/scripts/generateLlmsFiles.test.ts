import { generateLlmsFiles } from "./generateLlmsFiles";

const site = "https://abdelfatah-ashour.github.io/react-honey-hooks";

/** A README with `intro` above `list` as its hook list, then a closing section. */
function readmeWith(list: string, intro = "**Small hooks.** For React apps."): string {
  return [
    "# 🍯 React Honey Hooks",
    "",
    `[![CI](${site}/badge.svg)](${site}/ci)`,
    "",
    `📖 **[Documentation](${site}/)**`,
    "",
    intro,
    "",
    "## Installation",
    "",
    "Run npm.",
    "",
    "## Hooks",
    "",
    list,
    "",
    "## License",
    "",
    "MIT",
    "",
  ].join("\n");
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
}

function generate({ readme, files }: Fixture) {
  return generateLlmsFiles({ readme, hookFiles: new Map(Object.entries(files)), demos: new Set() });
}

/** The content of the generated file at `path`, or `undefined` if there is none. */
function contentOf(fixture: Fixture, path: string): string | undefined {
  return generate(fixture).find((file) => file.path === path)?.content;
}

describe("generateLlmsFiles", () => {
  it("writes llms.txt: the title, the README's intro as a summary and the hook list by category", () => {
    const fixture = {
      readme: readmeWith(
        [
          "### State",
          "",
          item("useToggle", "a boolean with `toggle`"),
          item("useCounter", "a number"),
          "",
          "### Timers",
          "",
          item("useTimeout", "runs a callback once"),
        ].join("\n"),
      ),
      files: {
        useToggle: hookFile("useToggle"),
        useCounter: hookFile("useCounter"),
        useTimeout: hookFile("useTimeout"),
      },
    };

    expect(contentOf(fixture, "llms.txt")).toBe(
      [
        "# react-honey-hooks",
        "",
        "> Small hooks. For React apps.",
        "",
        "Install it with `npm install @luffyts/react-honey-hooks` and import each hook by name from",
        '`"@luffyts/react-honey-hooks"`. Every hook\'s full documentation, with its signature and an',
        `example, is in [llms-full.txt](${site}/llms-full.txt).`,
        "",
        "## State",
        "",
        `- [useToggle](${site}/docs/hooks/useToggle): a boolean with \`toggle\``,
        `- [useCounter](${site}/docs/hooks/useCounter): a number`,
        "",
        "## Timers",
        "",
        `- [useTimeout](${site}/docs/hooks/useTimeout): runs a callback once`,
        "",
      ].join("\n"),
    );
  });

  it("leaves out a category with no hooks under it", () => {
    const fixture = {
      readme: readmeWith(["### Empty", "", "### State", "", item("useToggle")].join("\n")),
      files: { useToggle: hookFile("useToggle") },
    };

    expect(contentOf(fixture, "llms.txt")).not.toContain("## Empty");
  });

  it("writes llms-full.txt: every hook's file in the list's order, with links to hook pages made absolute", () => {
    const fixture = {
      readme: readmeWith(
        ["### State", "", item("useToggle"), "", "### Timers", "", item("useTimeout")].join("\n"),
      ),
      files: {
        useTimeout: hookFile("useTimeout", "See [`useToggle`](./useToggle.md#returns)."),
        useToggle: hookFile("useToggle", "A boolean."),
      },
    };

    expect(contentOf(fixture, "llms-full.txt")).toBe(
      [
        "# react-honey-hooks",
        "",
        "> Small hooks. For React apps.",
        "",
        "Install it with `npm install @luffyts/react-honey-hooks` and import each hook by name from",
        '`"@luffyts/react-honey-hooks"`. This file has every hook\'s documentation, in the order of',
        `[llms.txt](${site}/llms.txt).`,
        "",
        hookFile("useToggle", "A boolean."),
        hookFile("useTimeout", `See [\`useToggle\`](${site}/docs/hooks/useToggle#returns).`),
      ].join("\n"),
    );
  });

  it("refuses a listed hook with no file", () => {
    const fixture = {
      readme: readmeWith(["### State", "", item("useToggle")].join("\n")),
      files: {},
    };

    expect(() => generate(fixture)).toThrow(
      "useToggle is in the README's hook list but has no src/useToggle.md",
    );
  });

  it("refuses a hook file the list leaves out", () => {
    const fixture = {
      readme: readmeWith(["### State", "", item("useToggle")].join("\n")),
      files: { useToggle: hookFile("useToggle"), useCounter: hookFile("useCounter") },
    };

    expect(() => generate(fixture)).toThrow(
      "src/useCounter.md has no line in the README's hook list",
    );
  });

  it("refuses a link to a hook the list leaves out", () => {
    const fixture = {
      readme: readmeWith(["### State", "", item("useToggle")].join("\n")),
      files: { useToggle: hookFile("useToggle", "Like [`useMissing`](./useMissing.md).") },
    };

    expect(() => generate(fixture)).toThrow(
      "src/useToggle.md links to ./useMissing.md, which is not in the README's hook list",
    );
  });

  it("refuses a README with no summary above its sections", () => {
    const fixture = {
      readme: readmeWith(["### State", "", item("useToggle")].join("\n"), ""),
      files: { useToggle: hookFile("useToggle") },
    };

    expect(() => generate(fixture)).toThrow("README.md has no paragraph to use as the summary");
  });
});
