// Can each course be beaten at all? Searches for a winning sequence of flaps, backing
// up when stuck and never retrying a (frame, height, speed) already known to fail.
// Finding a path proves the course is beatable; exhausting every state proves it is not.
// A yardstick only: nothing here feeds the network.
//   npm run beatable -- [games] [first game]
import { Game, C, hit, nextVelocity, nextHeight } from "../src/game.js";
const games = Number(process.argv[2] ?? 1000), start = Number(process.argv[3] ?? 0), goal = 100;

function winningFlaps(seed) {
  const g = new Game(seed), frames = [];
  while (g.score < goal) {
    const target = g.pipes[g.currentIndex()].top + C.GAP / 2 + 15;
    frames.push({ pipes: g.pipes.filter((p) => p.x <= C.W).map((p) => ({ ...p })), target });
    g.movePipes();
  }
  const seen = new Set();
  const path = [{ y: C.BIRD_Y, v: 0, tried: 0 }];
  while (path.length) {
    const f = path.length - 1, s = path[f];
    if (f === frames.length) return path.slice(0, -1).map((p) => p.flap);
    if (s.tried === 2) { path.pop(); continue; }
    const sensible = s.y + C.BIRD_H / 2 > frames[f].target;
    s.flap = s.tried++ === 0 ? sensible : !sensible;
    const v = nextVelocity(s.v, s.flap), y = nextHeight(s.y, v);
    const key = `${f},${y},${v}`;
    if (hit(y, frames[f].pipes) || seen.has(key)) continue;
    seen.add(key);
    path.push({ y, v, tried: 0 });
  }
  return null;
}

let ok = 0;
const impossible = [];
for (let s = start; s < start + games; s++) {
  const flaps = winningFlaps(s);
  if (!flaps) { impossible.push(s); continue; }
  const g = new Game(s);               // replay it in the real game to be sure
  for (const flap of flaps) g.step(flap);
  if (g.dead || g.score < goal) throw new Error(`course ${s}: replay disagrees with search`);
  ok++;
}
console.log(`${ok} / ${games} courses can be beaten to ${goal} pipes`, impossible.length ? `impossible: ${impossible.slice(0, 10)}` : "");
