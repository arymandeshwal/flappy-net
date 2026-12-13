// Checks the change log and run log, in a temporary folder so real logs stay clean.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/play.js", import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flappy-"));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { env: { ...process.env, WITH_PHYSICS_DIR: dir }, encoding: "utf8" });
const write = (net) => fs.writeFileSync(path.join(dir, "network.json"), JSON.stringify(net));
const log = (f) => fs.readFileSync(path.join(dir, "logs", f), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const base = () => ({
  inputs: ["distance", "heightDiff"],
  neurons: [
    { id: "h1", act: "tanh", bias: 0, in: { distance: 0.5, heightDiff: 1 } },
    { id: "h2", act: "tanh", bias: 0.1, in: { distance: 0.2 } },
    { id: "flap", act: "linear", bias: -0.2, in: { h1: 1, h2: 0.3 } },
  ],
});
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

test("first run saves v00 and logs every part of it", () => {
  write(base());
  assert.equal(run("start").status, 0);
  const [c] = log("changes.jsonl");
  assert.equal(c.version, "v00");
  assert.equal(c.changes.filter((x) => x.type === "neuron added").length, 3);
  assert.equal(c.changes.filter((x) => x.type === "connection added").length, 5);
  assert.equal(c.changes.filter((x) => x.type === "input added").length, 2);
});

test("running again without edits logs a run but no new version", () => {
  assert.equal(run().status, 0);
  assert.equal(log("changes.jsonl").length, 1);
  const [a, b] = log("runs.jsonl");
  assert.equal(b.run, 2);
  assert.deepEqual([a.passed, a.averagePipes, a.deaths], [b.passed, b.averagePipes, b.deaths]);
});

test("a change without a reason is refused and nothing is saved", () => {
  const n = base(); n.neurons[0].bias = 1; write(n);
  assert.equal(run().status, 1);
  assert.equal(log("changes.jsonl").length, 1);
  assert.equal(log("runs.jsonl").length, 2);
});

test("every kind of edit is logged exactly once", () => {
  write({
    inputs: ["heightDiff"],
    neurons: [
      { id: "h1", act: "relu", bias: 0.4, in: { heightDiff: 2 } },
      { id: "h3", act: "tanh", bias: 0, in: { heightDiff: 1, h1: -1 } },
      { id: "flap", act: "linear", bias: -0.2, in: { h1: 1, h3: 0.7 } },
    ],
  });
  assert.equal(run("many edits").status, 0);
  const c = log("changes.jsonl")[1];
  assert.equal(c.parent, "v00");
  assert.deepEqual(c.changes.map((x) => [x.type, x.neuron ?? x.input ?? `${x.from}>${x.to}`].join(" ")).sort(), [
    "activation changed h1", "bias changed h1", "connection added h1>h3", "connection added h3>flap", "connection added heightDiff>h3",
    "connection removed distance>h1", "connection removed distance>h2", "connection removed h2>flap",
    "input removed distance", "neuron added h3", "neuron removed h2", "weight changed heightDiff>h1",
  ]);
});

test("each run keeps the result of all 1,000 games", () => {
  const r = JSON.parse(fs.readFileSync(path.join(dir, "logs/runs/run-003.json"), "utf8"));
  assert.equal(r.results.length, 1000);
  assert.equal(r.passed + Object.values(r.deaths).reduce((a, b) => a + b, 0), 1000);
});

test("an invalid network is rejected before anything is saved", () => {
  const n = base(); n.neurons[2].in.nope = 1; write(n);
  assert.equal(run("broken").status, 1);
  assert.equal(log("changes.jsonl").length, 2);
});

test("editing a saved version is detected", () => {
  write(base());
  fs.appendFileSync(path.join(dir, "networks/v00.json"), " ");
  assert.match(run("x").stderr, /edited after it was logged/);
});
