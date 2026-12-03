// TEMPORARY (test/frontend-scaffolding only, see jmtcsngr/sprq-nx-planner#95): turn Vitest's
// coverage-summary.json into a Markdown table for the job summary. Drop before any PR.
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(process.argv[2], "utf8"));
const root = process.cwd() + "/";
const pct = (m) => `${m.pct.toFixed(1)}% (${m.covered}/${m.total})`;
const rows = Object.entries(data)
  .filter(([file]) => file !== "total")
  .map(([file, m]) => [file.replace(root, ""), m])
  .sort(([a], [b]) => a.localeCompare(b));

const out = ["## Frontend coverage (temporary)", "", "| | Lines | Branches | Functions |", "|---|---|---|---|"];
out.push(`| **Total** | ${pct(data.total.lines)} | ${pct(data.total.branches)} | ${pct(data.total.functions)} |`);
out.push("", "<details><summary>Per file</summary>", "", "| File | Lines | Branches | Functions |", "|---|---|---|---|");
for (const [file, m] of rows) out.push(`| ${file} | ${pct(m.lines)} | ${pct(m.branches)} | ${pct(m.functions)} |`);
out.push("", "</details>");
console.log(out.join("\n"));
