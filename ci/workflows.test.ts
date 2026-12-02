import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { checkScriptsMissingFromWorkflow, playwrightImages } from "./workflows";

const root = fileURLToPath(new URL("..", import.meta.url));

function readRepoFile(path: string): string {
  return readFileSync(`${root}/${path}`, "utf8");
}

/** The repo's workflow files by name. */
const workflows = readdirSync(`${root}/.github/workflows`).map((file) => ({
  file,
  yaml: readRepoFile(`.github/workflows/${file}`),
}));

describe("the repo's GitHub Actions workflows", () => {
  it("run every script `npm run check` runs, in the CI workflow", () => {
    const { scripts } = JSON.parse(readRepoFile("package.json")) as {
      scripts: Record<string, string>;
    };

    expect(
      checkScriptsMissingFromWorkflow(scripts, readRepoFile(".github/workflows/ci.yml")),
    ).toEqual([]);
  });

  // The image ships the browsers and the system libraries they need for one Playwright
  // version, so it has to follow the version the lockfile installs.
  it("run the browser tests in the Playwright image for the installed Playwright version", () => {
    const lock = JSON.parse(readRepoFile("package-lock.json")) as {
      packages: Record<string, { version: string }>;
    };
    const version = lock.packages["node_modules/playwright"]?.version;
    if (version === undefined) throw new Error("package-lock.json doesn't install playwright");
    const images = workflows.flatMap(({ file, yaml }) =>
      playwrightImages(yaml).map((image) => ({ file, image })),
    );

    expect(images.map(({ file }) => file)).toEqual(
      expect.arrayContaining(["ci.yml", "npm-publish.yml"]),
    );
    for (const { file, image } of images) {
      expect({ file, image }).toEqual({
        file,
        image: `mcr.microsoft.com/playwright:v${version}-noble`,
      });
    }
  });
});

const scripts = {
  check: "npm run typecheck && npm run lint && npm test",
  typecheck: "tsc --noEmit",
  lint: "eslint .",
  test: "vitest run",
};

/** A workflow with one job whose steps run `commands`. */
function workflowRunning(...commands: string[]): string {
  const steps = commands.map((command) => `      - run: ${command}`).join("\n");
  return `on: push\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n${steps}\n`;
}

describe("checkScriptsMissingFromWorkflow", () => {
  it("names the scripts `npm run check` runs that no step of the workflow runs", () => {
    expect(checkScriptsMissingFromWorkflow(scripts, workflowRunning("npm run lint"))).toEqual([
      "typecheck",
      "test",
    ]);
  });

  it("counts the scripts a step runs through another script, such as `npm run check` itself", () => {
    expect(checkScriptsMissingFromWorkflow(scripts, workflowRunning("npm run check"))).toEqual([]);
  });

  it("names a command of `check` that isn't an npm script when no step runs it", () => {
    const withPublint = { ...scripts, check: "npm run lint && npx publint" };

    expect(checkScriptsMissingFromWorkflow(withPublint, workflowRunning("npm run lint"))).toEqual([
      "npx publint",
    ]);
    expect(
      checkScriptsMissingFromWorkflow(withPublint, workflowRunning("npm run lint", "npx publint")),
    ).toEqual([]);
  });

  it("counts a script run with arguments, and doesn't take `npm run test:e2e` for `npm test`", () => {
    const withE2e = { ...scripts, check: "npm test && npm run test:e2e" };

    expect(
      checkScriptsMissingFromWorkflow(
        withE2e,
        workflowRunning("npm run test:e2e -- --browser=firefox"),
      ),
    ).toEqual(["test"]);
  });
});

describe("playwrightImages", () => {
  it("reads a container given as an image name alone, and leaves out other images", () => {
    const workflow = [
      "on: push",
      "jobs:",
      "  e2e:",
      "    runs-on: ubuntu-latest",
      "    container: mcr.microsoft.com/playwright:v1.2.3-noble",
      "    steps: [{ run: npm test }]",
      "  db:",
      "    runs-on: ubuntu-latest",
      "    container: { image: postgres:17 }",
      "    steps: [{ run: npm test }]",
      "  lint:",
      "    runs-on: ubuntu-latest",
      "    steps: [{ run: npm run lint }]",
    ].join("\n");

    expect(playwrightImages(workflow)).toEqual(["mcr.microsoft.com/playwright:v1.2.3-noble"]);
  });
});
