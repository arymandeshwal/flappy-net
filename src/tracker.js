// Plays a network on 1,000 games (or more) and logs every change and every run.
// Shared by both experiments, so they are measured in exactly the same way.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Net } from "./net.js";
import { diff, describe } from "./diff.js";
import { playGames, playMany, total, GOAL } from "./play.js";
import { GAMES as GAME_RULES, EXPERIMENTS } from "./experiments.js";
import { folder } from "./paths.js";

export const GAMES = 1000;
export const readLines = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const hash = (text) => crypto.createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex").slice(0, 16);

// experiment: a name from experiments.js. text: the network as JSON.
// Throws, before saving anything, if the network is invalid or a change has no reason.
export async function recordRun({ experiment, text, reason = "", first = 0, count = GAMES }) {
  const { game, version: nameOf } = EXPERIMENTS[experiment], root = folder(experiment);
  const at = (...p) => path.join(root, ...p);
  const changesFile = at("logs", "changes.jsonl"), runsFile = at("logs", "runs.jsonl");
  const changes = readLines(changesFile), runs = readLines(runsFile);
  const saved = (version) => fs.readFileSync(at("networks", `${version}.json`), "utf8");

  // Saved versions are permanent. Refuse to continue if one was altered.
  for (const c of changes) {
    if (!fs.existsSync(at("networks", `${c.version}.json`)) || hash(saved(c.version)) !== c.hash) {
      throw new Error(`networks/${c.version}.json is missing or was edited after it was logged. Edit network.json instead.`);
    }
  }

  const spec = JSON.parse(text), last = changes.at(-1);
  new Net(spec, GAME_RULES[game].INPUTS);                           // throws if the network is invalid
  const edits = diff(last && JSON.parse(saved(last.version)), spec);
  let version = last?.version;
  if (edits.length) {
    if (!reason.trim()) throw new Error("The network changed. Give a reason:\n" + edits.map((e) => "  " + describe(e)).join("\n"));
    version = nameOf(changes.length);
    for (const d of ["networks", "logs/runs"]) fs.mkdirSync(at(d), { recursive: true });
    fs.writeFileSync(at("networks", `${version}.json`), text);
    const entry = { version, parent: last?.version ?? null, time: new Date().toISOString(), reason: reason.trim(), hash: hash(text), changes: edits };
    fs.appendFileSync(changesFile, JSON.stringify(entry) + "\n");
    changes.push(entry);
  }

  const t = performance.now(), games = count > GAMES ? null : playGames(spec, first, count, game);
  const sum = games ? total(games) : await playMany(spec, first, count, game);
  const nth = (n) => { let seen = 0; return sum.pipes.findIndex((c) => (seen += c) > n); };   // n-th lowest score
  const run = {
    run: runs.length + 1, version, time: new Date().toISOString(), courses: `${first}-${first + count - 1}`, games: count, goal: GOAL,
    passed: sum.passed,
    averagePipes: +(sum.pipes.reduce((s, c, i) => s + c * i, 0) / count).toFixed(count > GAMES ? 4 : 2), medianPipes: nth(count >> 1), worst: nth(0), best: nth(count - 1),
    deaths: Object.fromEntries(Object.entries(sum.types).sort((a, b) => b[1] - a[1])),
    seconds: +((performance.now() - t) / 1000).toFixed(2),
  };
  // big runs keep only failed games, at most 1,000 of them
  const kept = games ? { results: games } : { failed: sum.failed };
  fs.writeFileSync(at("logs", "runs", `run-${String(run.run).padStart(3, "0")}.json`), JSON.stringify({ ...run, ...kept }).replace(/\{"course"/g, '\n{"course"'));
  fs.appendFileSync(runsFile, JSON.stringify(run) + "\n");
  runs.push(run);
  writeReadable(at("logs", "LOG.md"), changes, runs);
  return { version, reason: reason.trim(), edits, run, causes: sum.causes, examples: sum.examples };
}

// A readable version of both logs, rebuilt from them after every run.
function writeReadable(file, changes, runs) {
  let md = "# Log\n\nWritten automatically after every run. Do not edit.\n\n| Version | Run | Courses | Passed | Average pipes |\n|---|---|---|---|---|\n";
  for (const r of runs) md += `| ${r.version} | ${r.run} | ${r.courses} | ${r.passed} / ${r.games ?? GAMES} | ${r.averagePipes} |\n`;
  for (const c of changes) {
    md += `\n## ${c.version}\n\n**Why:** ${c.reason}\n\n${c.changes.map((e) => "- " + describe(e)).join("\n")}\n`;
    for (const r of runs.filter((r) => r.version === c.version)) {
      md += `\n**Run ${r.run}** (${r.time.slice(0, 16).replace("T", " ")} UTC, courses ${r.courses}): ${r.passed} / ${r.games ?? GAMES} passed, average ${r.averagePipes} pipes\n`;
      md += Object.entries(r.deaths).map(([k, n]) => `\n- ${n} × ${k}`).join("") + "\n";
    }
  }
  fs.writeFileSync(file, md);
}
