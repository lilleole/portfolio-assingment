// Risk level of a change: fixed rules set the minimum, a model may only raise it.
//   node scripts/risk.mjs <base-ref>
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const LEVELS = ["low", "medium", "high"];
export const max = (a, b) => LEVELS[Math.max(LEVELS.indexOf(a), LEVELS.indexOf(b))];

/** files: [{ path, status, lines }] */
export function ruleLevel(files) {
  const source = files.filter((f) => f.path !== "package-lock.json");
  if (source.some((f) => /^(\.github\/|scripts\/|prompts\/|vercel\.json)/.test(f.path))) return "high";
  const lines = source.reduce((sum, f) => sum + f.lines, 0);
  const risky =
    source.length > 15 ||
    lines > 400 ||
    source.some((f) => f.path === "package.json") ||
    source.some((f) => f.path.startsWith("tests/") && f.status === "D");
  return risky ? "medium" : "low";
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1e7 });

function changedFiles(range) {
  const rows = (kind) =>
    git("diff", "--no-renames", kind, range).trim().split("\n").filter(Boolean).map((l) => l.split("\t"));
  const status = Object.fromEntries(rows("--name-status").map(([s, path]) => [path, s]));
  return rows("--numstat").map(([add, del, path]) => ({
    path,
    status: status[path],
    lines: (Number(add) || 0) + (Number(del) || 0),
  }));
}

function modelVerdict(range) {
  try {
    const answer = execFileSync("scripts/ask-model.sh", ["prompts/risk.md"], {
      input: git("diff", range, "--", ".", ":!package-lock.json"),
      encoding: "utf8",
    });
    const level = answer.match(/LEVEL:\s*(low|medium|high)/i)?.[1].toLowerCase();
    return { level: level ?? "low", why: answer.trim() };
  } catch {
    return { level: "low", why: "Model not available: rules only." };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const range = `${process.argv[2] ?? "origin/main"}...HEAD`;
  const rules = ruleLevel(changedFiles(range));
  const model = modelVerdict(range);
  console.log(`Risk: ${max(rules, model.level)}`);
  console.log(`Rules: ${rules}`);
  console.log(`Model: ${model.why}`);
}
