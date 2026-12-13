// Plays one network on many courses.
// playGames: the normal game, one result per course. Used for 1,000-game runs.
// playMany: a fast version for huge runs, shared between CPU cores. It must give exactly
// the same results as the normal game; test/fast.test.js checks that.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { C, mulberry32, courseSeed } from "./game.js";
import { C as H } from "./hard-game.js";
import { GAMES } from "./experiments.js";
import { Net } from "./net.js";

export const GOAL = 100;
export const BIG = { first: 2_000_000, count: 100_000 };
export const MILLION = { first: 3_000_000, count: 1_000_000 };
const WORKERS = 8, KEEP = 1000;             // failed games kept in detail

export function playGames(spec, first, count, game = "easy") {
  const { Game, INPUTS } = GAMES[game], net = new Net(spec, INPUTS), games = [];
  for (let course = first; course < first + count; course++) {
    const g = new Game(course);
    while (!g.dead && g.score < GOAL) g.step(net.decide(g));
    games.push({ course, pipes: g.score, frames: g.frame, ...(g.dead ?? { cause: null }) });
  }
  return games;
}

// Where and how a bird crashed, in words.
function crashType(g) {
  if (g.depth === null) return g.cause;
  return g.cause + (g.depth <= 1 ? ", front edge" : g.depth >= 22 ? ", on the way out" : ", inside") +
    (g.gapShift === null ? " (first pipe)" : g.gapShift > 60 ? " (gap was lower than the last)" : g.gapShift < -60 ? " (gap was higher than the last)" : " (gap at similar height)");
}

const emptyTotals = () => ({ passed: 0, pipes: new Array(GOAL + 1).fill(0), causes: {}, types: {}, examples: {}, failed: [] });
function addGame(t, g) {
  t.pipes[g.pipes]++;
  if (!g.cause) { t.passed++; return; }
  const type = crashType(g);
  t.causes[g.cause] = (t.causes[g.cause] ?? 0) + 1;
  t.types[type] = (t.types[type] ?? 0) + 1;
  if ((t.examples[type] ??= []).length < 3) t.examples[type].push(g.course);
  if (t.failed.length < KEEP) t.failed.push(g);
}
export function total(games) {
  const t = emptyTotals();
  for (const g of games) addGame(t, g);
  return t;
}

// Turns a network into one plain function of the game's inputs, in the order of INPUTS. Only numbers from the
// network end up in the code, never its names.
function compile(spec, game) {
  const { INPUTS } = GAMES[game], known = Object.keys(INPUTS);
  new Net(spec, INPUTS);                   // same validity checks as the normal game
  const names = [...spec.inputs], act = { linear: (s) => s, relu: (s) => `relu(${s})`, tanh: (s) => `Math.tanh(${s})`, sigmoid: (s) => `(1 / (1 + Math.exp(-(${s}))))` };
  const num = (x) => `(${Number(x)})`;
  let code = `const relu = (x) => (x > 0 ? x : 0);\nreturn (${known.join(", ")}) => {\n`;
  spec.inputs.forEach((name, i) => (code += `const n${i} = ${known[known.indexOf(name)]};\n`));
  for (const n of spec.neurons) {
    let sum = num(n.bias);
    for (const [src, w] of Object.entries(n.in)) sum = `(${sum} + ${num(w)} * n${names.indexOf(src)})`;
    code += `const n${names.length} = ${act[n.act](sum)};\n`;
    names.push(n.id);
  }
  return new Function(code + `return n${names.length - 1} > 0;\n};`)();
}

function playEasy(flap, first, count) {
  const t = emptyTotals();
  const range = C.H - C.BORDER * 2 - C.GAP, G = Math.round(C.GRAVITY * 10), UP = Math.round(C.FLAP_V * 10) + G;
  const gone = C.BIRD_X - C.PIPE_W, touch = C.BIRD_X + C.BIRD_W;
  for (let course = first; course < first + count; course++) {
    const rnd = mulberry32(courseSeed(course)), newTop = () => Math.round(rnd() * range) + C.BORDER;
    let Y = C.BIRD_Y * 10, V = 0, x = C.W + C.SPEED, top = newTop(), prevTop = null, pipes = 0, frames = 0, cause = null;
    while (pipes < GOAL) {
      frames++;
      V = flap((x + C.PIPE_W - C.BIRD_X) / 100, (Y / 10 + C.BIRD_H / 2 - top - C.GAP / 2) / 100) ? UP : V + G;
      Y += V;                              // tenths of a pixel, so always whole numbers
      if (Y >= C.H * 10) cause = "floor";
      else if (Y <= -C.BIRD_H * 10) cause = "ceiling";
      else if (x <= touch) {
        if (Y <= top * 10) cause = "top pipe";
        else if (Y >= (top + C.GAP - C.BIRD_H) * 10) cause = "bottom pipe";
      }
      if (cause) break;
      x -= C.SPEED;
      if (x < gone) { pipes++; prevTop = top; top = newTop(); x += C.SPACING; }
    }
    const pipe = cause?.endsWith("pipe");
    addGame(t, { course, pipes, frames, cause, ...(cause && { depth: pipe ? Math.floor((touch - x) / C.SPEED) : null, gapShift: pipe && prevTop !== null ? top - prevTop : null }) });
  }
  return t;
}

function playHard(flap, first, count) {
  const t = emptyTotals(), touch = H.BIRD_X + H.BIRD_W;
  for (let course = first; course < first + count; course++) {
    const rnd = mulberry32(courseSeed(course)), newTop = () => H.GAP_TOP_MIN + Math.floor(rnd() * H.GAP_TOP_RANGE);
    let y = H.BIRD_Y, v = 0, x = H.FIRST_PIPE_X, top = newTop(), next = newTop(), prevTop = null, pipes = 0, frames = 0, cause = null;
    while (pipes < GOAL) {
      frames++;
      const go = flap((x + H.PIPE_W - H.BIRD_X) / 100, (y + H.BIRD_H / 2 - top - H.GAP / 2) / 100, v / 10, (next - top) / 100);
      if (go && y > -2 * H.BIRD_H) v = H.FLAP_V;
      else if (v < H.MAX_FALL) v += H.GRAVITY;
      y += v;
      x -= H.SPEED;
      if (x + H.PIPE_W <= H.BIRD_X) { pipes++; prevTop = top; top = next; next = newTop(); x += H.SPACING; }
      if (y + H.BIRD_H >= H.FLOOR) cause = "floor";
      else if (x < touch) {
        if (y < top) cause = "top pipe";
        else if (y + H.BIRD_H > top + H.GAP) cause = "bottom pipe";
      }
      if (cause) break;
    }
    const pipe = cause?.endsWith("pipe");
    addGame(t, { course, pipes, frames, cause, ...(cause && { depth: pipe ? Math.floor((touch - x) / H.SPEED) : null, gapShift: pipe && prevTop !== null ? top - prevTop : null }) });
  }
  return t;
}

const playFast = ({ spec, first, count, game }) => (game === "hard" ? playHard : playEasy)(compile(spec, game), first, count);
if (!isMainThread && workerData?.playFast) parentPort.postMessage(playFast(workerData.playFast));

export async function playMany(spec, first, count, game = "easy") {
  compile(spec, game);                           // report an invalid network before starting
  const edge = (i) => first + Math.floor((count * i) / WORKERS);
  const parts = await Promise.all(Array.from({ length: WORKERS }, (_, i) => new Promise((resolve, reject) => {
    new Worker(fileURLToPath(import.meta.url), { workerData: { playFast: { spec, first: edge(i), count: edge(i + 1) - edge(i), game } } }).on("message", resolve).on("error", reject);
  })));
  const t = emptyTotals();
  for (const p of parts) {
    t.passed += p.passed;
    p.pipes.forEach((n, i) => (t.pipes[i] += n));
    for (const key of ["causes", "types"]) for (const [k, n] of Object.entries(p[key])) t[key][k] = (t[key][k] ?? 0) + n;
    for (const [k, list] of Object.entries(p.examples)) t.examples[k] = [...(t.examples[k] ?? []), ...list].slice(0, 3);
    t.failed = [...t.failed, ...p.failed].slice(0, KEEP);
  }
  return t;
}
