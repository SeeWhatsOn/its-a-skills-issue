import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Give a case name to run just that one: node evals/try-skill.ts 3-advanced
const only = process.argv[2] ?? "";
const repo = path.resolve(".");

function askClaude(issue: string, outputFolder: string, extraArgs: string[]): void {
  const prompt = `Rewrite this GitHub issue so anyone can follow it, including a product manager or a writer, and a developer can start work from it. Save the new body as issue.md. If a visual page would help people understand it, save that as explainer.html. Don't post anything.\n\n${issue}`;
  const args = [
    "-p", prompt,
    "--setting-sources", "", // ignore personal settings, so both runs start equal
    "--strict-mcp-config", // no claude.ai connectors: they add about 400,000 tokens to every run
    "--max-budget-usd", "1",
    "--permission-mode", "acceptEdits",
    "--tools", "Skill,Read,Write,Edit",
    "--output-format", "json",
    ...extraArgs,
  ];
  // Claude won't write inside the plugin it's testing, so work in a temp folder and copy the result back.
  const workFolder = mkdtempSync(path.join(tmpdir(), "try-skill-"));
  const reply = execFileSync("claude", args, { cwd: workFolder, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
  cpSync(workFolder, outputFolder, { recursive: true });

  const result: unknown = JSON.parse(reply);
  const cost = typeof result === "object" && result !== null && "total_cost_usd" in result ? Number(result.total_cost_usd) : NaN;
  console.log(`${outputFolder}: ${readdirSync(workFolder).join(", ") || "NOTHING SAVED"} ($${cost.toFixed(2)})`);
}

for (const file of readdirSync("evals/cases").filter((name) => name.startsWith(only))) {
  const issue = readFileSync(`evals/cases/${file}`, "utf8");
  const folder = `evals/outputs/${file.replace(".md", "")}`;
  askClaude(issue, `${folder}/with`, ["--plugin-dir", repo, "--allowedTools", `Read(/${repo}/skills/**)`]);
  askClaude(issue, `${folder}/without`, []);
}
