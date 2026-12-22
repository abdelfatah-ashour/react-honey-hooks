import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import axe from "axe-core";
import { chromium, type Browser, type Page } from "playwright";

declare global {
  interface Window {
    /** axe-core, once a test adds its script to the page. */
    axe: typeof axe;
  }
}

/** The path GitHub Pages serves the project site under. */
const base = "/react-honey-hooks/";
const buildDir = fileURLToPath(new URL("../build", import.meta.url));

const exportedHooks = Object.keys(await import("../../src/index")).filter((name) =>
  name.startsWith("use"),
);

/** The hooks with a live demo in `docs/src/demos/<hook>.tsx`. */
const hooksWithDemos = readdirSync(fileURLToPath(new URL("../src/demos", import.meta.url)))
  .filter((file) => /^use\w+\.tsx$/.test(file))
  .map((file) => file.slice(0, -".tsx".length));

/** The pages written by hand in `docs/docs/<page>.md`, with the title each one's front matter gives. */
const handWrittenPages = readdirSync(fileURLToPath(new URL("../docs", import.meta.url)))
  .filter((file) => file.endsWith(".md"))
  .map((file) => {
    const source = readFileSync(fileURLToPath(new URL(`../docs/${file}`, import.meta.url)), "utf8");
    return { page: file.slice(0, -".md".length), title: /^title: (.+)$/m.exec(source)?.[1] };
  });

const types: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

/**
 * Serves the built site the way GitHub Pages does: only under `base`, `/x` and `/x/` both
 * answered by `x/index.html` or `x.html`, and 404 for anything else.
 */
function serveBuild(): Server {
  return createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    if (!url.pathname.startsWith(base)) {
      response.writeHead(404).end();
      return;
    }
    const path = normalize(join(buildDir, decodeURIComponent(url.pathname.slice(base.length))));
    const candidates = [path, join(path, "index.html"), `${path}.html`];
    const file = candidates.find(
      (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
    );
    if (!file || !file.startsWith(buildDir)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(response);
  });
}

let server: Server | undefined;
let origin: string;
let browser: Browser;

beforeAll(async () => {
  if (!existsSync(buildDir)) throw new Error("docs/build is missing: run `npm run docs:build`");
  const started = serveBuild();
  server = started;
  await new Promise<void>((resolve) => started.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${String((started.address() as AddressInfo).port)}`;
  browser = await chromium.launch();
});

afterAll(async () => {
  // `browser` and `server` are unset when `beforeAll` failed part way.
  await (browser as Browser | undefined)?.close();
  const started = server;
  if (started) {
    await new Promise((resolve) => {
      started.close(resolve);
    });
  }
});

interface OpenOptions {
  /** The window's size; Playwright's default is 1280 × 720. */
  viewport?: { width: number; height: number };
  /** The site's colour theme, as if the reader had picked it with the navbar's switch. */
  theme?: "light" | "dark";
}

/**
 * Opens `path` under the base and returns the page once its scripts have run, with every
 * failed request and page or console error it saw.
 */
async function open(
  path: string,
  { viewport, theme }: OpenOptions = {},
): Promise<{ page: Page; problems: string[] }> {
  const page = await browser.newPage(viewport ? { viewport } : {});
  if (theme) {
    // Docusaurus keeps the reader's choice of theme here and applies it before the page paints.
    await page.addInitScript((choice) => {
      localStorage.setItem("theme", choice);
    }, theme);
  }
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console error: ${message.text()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${String(response.status())} ${response.url()}`);
  });
  await page.goto(`${origin}${base}${path}`, { waitUntil: "networkidle" });
  return { page, problems };
}

/** Types `query` into the navbar's search box and returns the results it lists. */
async function search(page: Page, query: string) {
  await page.locator("nav").getByLabel("Search", { exact: true }).fill(query);
  return page.getByRole("option");
}

// Pages open in parallel tabs, so each test uses its own `expect`.
describe.concurrent("the built docs site", () => {
  it("serves the home page under the GitHub Pages base path", async ({ expect }) => {
    const { page, problems } = await open("");

    expect(await page.title()).toContain("React Honey Hooks");
    expect(problems).toEqual([]);
    await page.close();
  });

  it.for(["llms.txt", "llms-full.txt"])(
    "serves /%s under the base path as plain text",
    async (file, { expect }) => {
      const response = await fetch(`${origin}${base}${file}`);

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
      expect(await response.text()).toMatch(/^# react-honey-hooks\n\n> \S/);
    },
  );

  it("links llms.txt to a page on the site for every exported hook", async ({ expect }) => {
    const text = await (await fetch(`${origin}${base}llms.txt`)).text();
    const links = [
      ...text.matchAll(/^- \[(use\w+)\]\(https:\/\/[^/]+\/react-honey-hooks\/(\S+)\)/gm),
    ];

    expect(links.map(([, hook]) => hook).sort()).toEqual([...exportedHooks].sort());
    // Another test opens every page in the browser, so a request per link is enough here.
    const pages = await Promise.all(
      links.map(async ([, hook, path]) => {
        const response = await fetch(`${origin}${base}${path ?? ""}`);
        const html = await response.text();
        return { hook, status: response.status, title: /<h1[^>]*>([^<]*)<\/h1>/.exec(html)?.[1] };
      }),
    );
    expect(pages.filter(({ hook, status, title }) => status !== 200 || title !== hook)).toEqual([]);
  });

  it.for([
    "",
    "docs/intro",
    "docs/hooks/useToggle",
    ...handWrittenPages.map(({ page }) => `docs/${page}`),
  ])("shows a search box in the navbar on /%s", async (path, { expect }) => {
    const { page } = await open(path);

    expect(await page.locator("nav").getByLabel("Search", { exact: true }).isVisible()).toBe(true);
    await page.close();
  });

  it("finds a hook's page by its name and opens it", async ({ expect }) => {
    const { page, problems } = await open("docs/intro");

    const results = await search(page, "useToggle");
    await results
      .filter({ hasText: /^useToggle$/ })
      .first()
      .click();

    await page.waitForURL(/\/react-honey-hooks\/docs\/hooks\/useToggle(\?|$)/);
    await expect.poll(() => page.locator("article h1").textContent()).toBe("useToggle");
    expect(problems).toEqual([]);
    await page.close();
  });

  it("finds a page by a word in its text, not only its title", async ({ expect }) => {
    const { page, problems } = await open("docs/intro");

    // "changelog" is in the support policy's prose, not in its title or headings.
    const results = await search(page, "changelog");
    await results.filter({ hasText: "Support policy" }).first().click();

    await page.waitForURL(/\/react-honey-hooks\/docs\/support(\?|#|$)/);
    await expect.poll(() => page.locator("article h1").textContent()).toBe("Support policy");
    expect(problems).toEqual([]);
    await page.close();
  });

  it("loads the search index from under the base path", async ({ expect }) => {
    const { page, problems } = await open("docs/hooks/useToggle");
    const index = page.waitForResponse((response) =>
      /search-index[^/]*\.json/.test(response.url()),
    );

    await search(page, "useToggle");

    const response = await index;
    expect(new URL(response.url()).pathname.startsWith(base)).toBe(true);
    expect(response.status()).toBe(200);
    await page.getByRole("option").first().waitFor();
    expect(problems).toEqual([]);
    await page.close();
  });

  it("serves a working search results page", async ({ expect }) => {
    const { page, problems } = await open("search?q=changelog");

    const result = page.locator("article", { hasText: "Support policy" }).getByRole("link");
    expect(await result.first().getAttribute("href")).toMatch(
      /^\/react-honey-hooks\/docs\/support\b/,
    );
    expect(problems).toEqual([]);
    await page.close();
  });

  it("says when nothing matches", async ({ expect }) => {
    const { page, problems } = await open("docs/intro");

    await search(page, "zzqxjvw");

    await page.getByText("No results").waitFor();
    expect(await page.getByRole("option").count()).toBe(0);
    expect(problems).toEqual([]);
    await page.close();
  });

  it.for(exportedHooks)("serves a working page for %s", async (hook, { expect }) => {
    const { page, problems } = await open(`docs/hooks/${hook}`);

    expect(await page.locator("article h1").textContent()).toBe(hook);
    expect(problems).toEqual([]);
    await page.close();
  });

  it.for(handWrittenPages)(
    "serves a working $page page",
    async ({ page: name, title }, { expect }) => {
      const { page, problems } = await open(`docs/${name}`);

      expect(title).toBeDefined();
      expect(await page.locator("article h1").textContent()).toBe(title);
      expect(problems).toEqual([]);
      await page.close();
    },
  );

  it.for(hooksWithDemos)("shows the live demo on the %s page", async (hook, { expect }) => {
    const { page, problems } = await open(`docs/hooks/${hook}`);

    expect(await page.locator("article .demo > *").count()).toBeGreaterThan(0);
    expect(problems).toEqual([]);
    await page.close();
  });

  it.for(hooksWithDemos)(
    "does not show the demo's source on the %s page",
    async (hook, { expect }) => {
      const { page } = await open(`docs/hooks/${hook}`);
      const codeBlocks = await page.locator("article pre").allTextContents();

      // Every demo is a component file with `export default function`; usage examples never are.
      expect(codeBlocks.filter((code) => code.includes("export default function"))).toEqual([]);
      await page.close();
    },
  );

  it.for(hooksWithDemos)("shows the usage example under the %s demo", async (hook, { expect }) => {
    const { page } = await open(`docs/hooks/${hook}`);
    const examples = page.locator("article .demo ~ h2#example ~ * pre");

    // The hook may come after a type in the braces, as in `import { type EventEmitter, useEventEmitter }`.
    const importsHook = new RegExp(
      `import \\{[^}]*\\b${hook}\\b[^}]*\\} from "@luffyts/react-honey-hooks"`,
    );
    expect(await examples.filter({ hasText: importsHook }).count()).toBeGreaterThan(0);
    await page.close();
  });

  it.for(hooksWithDemos)("fits the %s demo on a phone screen", async (hook, { expect }) => {
    const { page } = await open(`docs/hooks/${hook}`, { viewport: { width: 375, height: 812 } });

    // Every element of the demo must stay inside the demo's box, and the box inside the window.
    const overflowing = await page.locator("article .demo").evaluate((demo) => {
      const box = demo.getBoundingClientRect();
      const outside = [demo, ...demo.querySelectorAll("*")].filter((element) => {
        if (getComputedStyle(element).position === "fixed") return false;
        const rect = element.getBoundingClientRect();
        const bounds = element === demo ? { left: 0, right: window.innerWidth } : box;
        return rect.width > 0 && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1);
      });
      return outside.map((element) => element.outerHTML.slice(0, 120));
    });

    expect(overflowing).toEqual([]);
    await page.close();
  });

  it.for(hooksWithDemos.flatMap((hook) => [`${hook} light`, `${hook} dark`]))(
    "keeps text readable in the %s demo",
    async (name, { expect }) => {
      const [hook, theme] = name.split(" ") as [string, "light" | "dark"];
      const { page } = await open(`docs/hooks/${hook}`, { theme });
      expect(await page.locator("html").getAttribute("data-theme")).toBe(theme);

      // axe-core checks WCAG AA contrast: 4.5:1 for text, 3:1 for large text.
      await page.addScriptTag({ content: axe.source });
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run("article .demo", {
          runOnly: { type: "rule", values: ["color-contrast"] },
        });
        return result.violations.flatMap((violation) =>
          violation.nodes.map((node) => `${node.html}: ${node.failureSummary ?? ""}`),
        );
      });

      expect(violations).toEqual([]);
      await page.close();
    },
  );
});
