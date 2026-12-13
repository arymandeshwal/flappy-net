// The fast game used for huge runs must match the normal game exactly.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { playGames, playMany, total } from "../src/play.js";

const load = (f) => JSON.parse(fs.readFileSync(new URL(`../experiments/with-physics/networks/${f}.json`, import.meta.url), "utf8"));
const one = (bias, distance = 0) => ({ inputs: ["distance", "heightDiff"], neurons: [{ id: "flap", act: "linear", bias, in: { distance, heightDiff: 1 } }] });
const mixed = {                             // every activation, two layers, inputs swapped
  inputs: ["heightDiff", "distance"],
  neurons: [
    { id: "a", act: "relu", bias: -0.1, in: { heightDiff: 1.3, distance: 0.05 } },
    { id: "b", act: "sigmoid", bias: 0.2, in: { distance: -2, a: 1 } },
    { id: "c", act: "tanh", bias: -0.6, in: { heightDiff: 4, b: -0.4 } },
    { id: "flap", act: "linear", bias: -0.05, in: { a: 0.5, b: 0.1, c: 1 } },
  ],
};
const networks = {
  v00: load("v00"), v01: load("v01"), v02: load("v02"), v06: load("v06"),
  "flaps at the centre": one(0), "flaps a little low": one(-0.1), "flaps too low": one(-0.36), "far too low": one(-0.5),
  "always flaps": one(50), "never flaps": one(-50), "distance only matters": one(-0.5, 0.3), mixed,
};
for (const [name, spec] of Object.entries(networks)) {
  test(`same results: ${name}`, async () => {
    assert.deepEqual(await playMany(spec, 5000, 2000), total(playGames(spec, 5000, 2000)));
  });
}
