// Plays saved versions on many extra courses, using several CPU cores.
//   npm run stress -- p03 v06               100,000 courses (2,000,000 to 2,099,999)
//   npm run stress -- p06 v06 million       1,000,000 courses (3,000,000 to 3,999,999)
//   npm run stress -- p12 v06 tenmillion    10,000,000 courses (4,000,000 to 13,999,999)
// Results go to experiments/stress.jsonl.
import fs from "node:fs";
import path from "node:path";
import { playMany, BIG, MILLION } from "../src/play.js";
import { root, networkFile } from "../src/paths.js";
import { EXPERIMENTS, experimentOf } from "../src/experiments.js";

const TEN_MILLION = { first: 4_000_000, count: 10_000_000 };

const args = process.argv.slice(2), sizes = { million: MILLION, tenmillion: TEN_MILLION };
const versions = args.filter((a) => !sizes[a]), { first, count } = sizes[args.find((a) => sizes[a])] ?? BIG;
if (!versions.length || versions.some((v) => !/^([vp]\d\d|[vp]1\.\d+)$/.test(v))) {
  console.error("Name one or more versions:  npm run stress -- p03 v06 [million or tenmillion]");
  process.exit(1);
}
for (const version of versions) {
  const spec = JSON.parse(fs.readFileSync(networkFile(version), "utf8")), t = performance.now();
  const { passed, causes, failed } = await playMany(spec, first, count, EXPERIMENTS[experimentOf(version)].game);
  const failures = failed.map((g) => ({ course: g.course, pipes: g.pipes, cause: g.cause, drop: g.gapShift }));
  fs.appendFileSync(path.join(root, "experiments", "stress.jsonl"), JSON.stringify({ version, time: new Date().toISOString(), first, games: count, passed, causes, failures }) + "\n");
  console.log(`${version}: ${passed} / ${count} passed, ${count - passed} failed ${JSON.stringify(causes)}   (${((performance.now() - t) / 1000).toFixed(0)} s)`);
}
