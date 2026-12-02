import { parse } from "yaml";

/** The parts of a GitHub Actions workflow these checks read. */
interface Workflow {
  jobs?: Record<string, { container?: string | { image?: string }; steps?: { run?: string }[] }>;
}

/** The Playwright container images the jobs of `workflowYaml` run in. */
export function playwrightImages(workflowYaml: string): string[] {
  const workflow = parse(workflowYaml) as Workflow;
  return Object.values(workflow.jobs ?? {})
    .map(({ container }) => (typeof container === "string" ? container : container?.image) ?? "")
    .filter((image) => image.startsWith("mcr.microsoft.com/playwright:"));
}

/** The npm scripts a shell command runs: `npm run <name>`, and `npm test` for `test`. */
function scriptsRunBy(command: string): string[] {
  return [...command.matchAll(/\bnpm (?:run (\S+)|(test))/g)].map(
    (match) => match[1] ?? match[2] ?? "",
  );
}

/**
 * The scripts `npm run check` runs that no step of `workflowYaml` runs. CI is meant to run
 * everything `check` does, even when it splits the work into parallel jobs.
 */
export function checkScriptsMissingFromWorkflow(
  scripts: Record<string, string>,
  workflowYaml: string,
): string[] {
  const workflow = parse(workflowYaml) as Workflow;
  const commands = Object.values(workflow.jobs ?? {})
    .flatMap((job) => job.steps ?? [])
    .map((step) => step.run ?? "");
  const pending = commands.flatMap(scriptsRunBy);
  // A script also runs every script it calls, and those run theirs.
  const run = new Set<string>();
  for (let name = pending.pop(); name !== undefined; name = pending.pop()) {
    if (run.has(name)) continue;
    run.add(name);
    pending.push(...scriptsRunBy(scripts[name] ?? ""));
  }
  return (scripts.check ?? "")
    .split("&&")
    .map((command) => command.trim())
    .flatMap((command) => {
      const names = scriptsRunBy(command);
      // A command that isn't an npm script has to appear in a step as it is.
      if (names.length === 0)
        return commands.some((step) => step.includes(command)) ? [] : [command];
      return names.filter((name) => !run.has(name));
    });
}
