// Plays an experiment's network.json on 1,000 games and logs everything.
//   npm run play -- "why I changed it"       courses 0-999
//   npm run play -- hard "why"              the harder game
//   npm run play -- --first 1000             other courses (the final test)
// A changed network is saved as the next version. A reason is then required.
import fs from "node:fs";
import path from "node:path";
import { recordRun, GAMES } from "../src/tracker.js";
import { describe } from "../src/diff.js";
import { folder } from "../src/paths.js";

const args = process.argv.slice(2), experiment = args[0] === "hard" ? "hard-with-physics" : "with-physics";
if (args[0] === "hard") args.shift();
const at = args.indexOf("--first");
const first = at < 0 ? 0 : Number(args.splice(at, 2)[1]);
try {
  if (!Number.isInteger(first) || first < 0) throw new Error("--first needs a course number");
  const { version, reason, edits, run, examples } = await recordRun({ experiment, text: fs.readFileSync(path.join(folder(experiment), "network.json"), "utf8"), reason: args.join(" "), first });
  console.log(edits.length ? `${version}: ${reason}` : `${version}: no changes since the last run`);
  for (const e of edits) console.log("  " + describe(e));
  console.log(`\nrun ${run.run}, courses ${run.courses}: ${run.passed} / ${GAMES} passed`);
  console.log(`pipes: average ${run.averagePipes}, median ${run.medianPipes}, worst ${run.worst}, best ${run.best}   (${run.seconds} s)`);
  for (const [k, n] of Object.entries(run.deaths)) console.log(`  ${String(n).padStart(5)}  ${k}   e.g. courses ${examples[k].slice(0, 3).join(", ")}`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
