// Prints the last frames of one game, with every neuron's value.
//   npm run trace -- v00 17        version, course, optional number of frames
import fs from "node:fs";
import { EXPERIMENTS, GAMES, experimentOf } from "../src/experiments.js";
import { Net } from "../src/net.js";
import { networkFile } from "../src/paths.js";
const [version, course, count = 40] = process.argv.slice(2);
const { Game, INPUTS } = GAMES[EXPERIMENTS[experimentOf(version)].game];
const net = new Net(JSON.parse(fs.readFileSync(networkFile(version), "utf8")), INPUTS);
const g = new Game(Number(course)), rows = [];
while (!g.dead && g.score < 100) {
  const flap = net.decide(g);
  rows.push([g.frame, g.score, g.y, g.v, ...[...net.values].map((x) => x.toFixed(2)), flap ? "FLAP" : ""]);
  g.step(flap);
}
console.log(["frame", "pipes", "y", "speed", ...net.names].join("\t"));
for (const r of rows.slice(-count)) console.log(r.join("\t"));
console.log(`pipes ${g.score}`, g.dead ?? "passed");
