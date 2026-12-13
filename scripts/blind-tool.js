// The only tool the "without physics" Claude gets (an MCP server over stdin/stdout).
// It accepts a network, plays 1,000,000 hidden games and answers with limited results:
// games passed, average pipes, and which of four things the birds crashed into.
// Full details go to experiments/without-physics/logs, which that Claude cannot read.
import path from "node:path";
import readline from "node:readline";
import { recordRun, readLines } from "../src/tracker.js";
import { MILLION } from "../src/play.js";
import { folder } from "../src/paths.js";

const root = folder("without-physics");

const MAX_RUNS = 30;                       // not counting the starting network
const COURSES = `${MILLION.first}-${MILLION.first + MILLION.count - 1}`;
const CAUSES = ["top pipe", "bottom pipe", "floor", "ceiling"];

const tool = {
  name: "run_network",
  description: "Plays your network on 1,000,000 games and returns the results. Takes a minute or so. Send the complete network every time, not just the parts you changed.",
  inputSchema: {
    type: "object",
    required: ["reason", "network"],
    properties: {
      reason: { type: "string", description: "What you changed and why" },
      network: {
        type: "object",
        required: ["inputs", "neurons"],
        properties: {
          inputs: { type: "array", items: { type: "string", enum: ["distance", "heightDiff"] } },
          neurons: {
            type: "array",
            description: 'In evaluation order. The last one must have id "flap".',
            items: {
              type: "object",
              required: ["id", "act", "bias", "in"],
              properties: {
                id: { type: "string" },
                act: { type: "string", enum: ["linear", "relu", "tanh", "sigmoid"] },
                bias: { type: "number" },
                in: { type: "object", description: "Source name (an input or an earlier neuron) to weight", additionalProperties: { type: "number" } },
              },
            },
          },
        },
      },
    },
  },
};

const format = (n) => `{\n  "inputs": ${JSON.stringify(n.inputs)},\n  "neurons": [\n${n.neurons.map((x) => "    " + JSON.stringify({ id: x.id, act: x.act, bias: x.bias, in: x.in })).join(",\n")}\n  ]\n}\n`;

async function play({ network, reason }) {
  const used = readLines(path.join(root, "logs", "runs.jsonl")).filter((r) => r.courses === COURSES).length - 1;
  if (used >= MAX_RUNS) throw new Error(`All ${MAX_RUNS} runs are used. The experiment is over.`);
  if (!Array.isArray(network?.inputs) || !Array.isArray(network?.neurons)) throw new Error("The network needs an inputs list and a neurons list.");
  if (!String(reason ?? "").trim()) throw new Error("Give a reason for the change.");
  const { version, run, causes } = await recordRun({ experiment: "without-physics", text: format(network), reason: String(reason), ...MILLION });
  return [
    `Network ${version}, run ${used + 1} of ${MAX_RUNS}`,
    `Games passed: ${run.passed} of ${MILLION.count}`,
    `Average pipes per game: ${run.averagePipes}`,
    `Crashes: ${CAUSES.map((c) => `${c} ${causes[c] ?? 0}`).join(", ")}`,
  ].join("\n");
}

let queue = Promise.resolve();             // one run at a time
const reply = (id, body) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, ...body }) + "\n");
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  let m;
  try { m = JSON.parse(line); } catch { return; }
  if (m.id === undefined) return;          // notifications need no answer
  if (m.method === "initialize") {
    reply(m.id, { result: { protocolVersion: m.params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "game", version: "1.0.0" } } });
  } else if (m.method === "tools/list") reply(m.id, { result: { tools: [tool] } });
  else if (m.method === "ping") reply(m.id, { result: {} });
  else if (m.method === "tools/call" && m.params?.name === tool.name) {
    queue = queue.then(() => play(m.params.arguments ?? {})).then(
      (text) => reply(m.id, { result: { content: [{ type: "text", text }] } }),
      (e) => reply(m.id, { result: { isError: true, content: [{ type: "text", text: `Not run: ${e.message}` }] } }),
    );
  } else reply(m.id, { error: { code: -32601, message: "not supported" } });
});
