// Which game each experiment uses and how its versions are named.
import * as easy from "./game.js";
import * as hard from "./hard-game.js";

export const GAMES = { easy, hard };
const two = (n) => String(n).padStart(2, "0");
export const EXPERIMENTS = {
  "with-physics": { label: "With physics", game: "easy", version: (n) => `v${two(n)}` },
  "without-physics": { label: "Without physics", game: "easy", version: (n) => `p${two(n)}` },
  "hard-with-physics": { label: "Harder game, with physics", game: "hard", version: (n) => `v1.${n}` },
  "hard-without-physics": { label: "Harder game, without physics", game: "hard", version: (n) => `p1.${n}` },
};
export function experimentOf(version) {
  if (/^v1\.\d+$/.test(version)) return "hard-with-physics";
  if (/^p1\.\d+$/.test(version)) return "hard-without-physics";
  if (/^v\d\d$/.test(version)) return "with-physics";
  if (/^p\d\d$/.test(version)) return "without-physics";
  throw new Error(`unknown version "${version}"`);
}
