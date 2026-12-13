// Flappy Bird, shared by the headless evaluator and the browser.
// Sizes, physics and rule order are ported from FlappyLearning (MIT, Vincent Bazia):
// https://github.com/xviniette/FlappyLearning
// Two differences: each game has its own seeded, repeatable pipe course, and the
// score counts pipes passed instead of frames survived.
export const C = {
  W: 500, H: 512, FPS: 60,
  BIRD_X: 80, BIRD_Y: 250, BIRD_W: 40, BIRD_H: 30,
  GRAVITY: 0.3, FLAP_V: -6,          // gravity is added in the same frame as a flap
  PIPE_W: 50, GAP: 120, BORDER: 50,
  SPEED: 3, SPACING: 270,            // a new pipe every 90 frames
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const courseSeed = (course) => course * 7919 + 13;

// Every height and speed is a multiple of 0.1; rounding removes floating-point drift.
const tenths = (x) => Math.round(x * 10) / 10;

export const nextVelocity = (v, flap) => tenths((flap ? C.FLAP_V : v) + C.GRAVITY);
export const nextHeight = (y, v) => tenths(y + v);

// What a bird at height y touches, or null. Touching an edge counts, as in the original.
export function hit(y, pipes) {
  if (y >= C.H) return "floor";
  if (y + C.BIRD_H <= 0) return "ceiling";
  for (const p of pipes) {
    if (C.BIRD_X > p.x + C.PIPE_W || C.BIRD_X + C.BIRD_W < p.x) continue;
    if (y <= p.top) return "top pipe";
    if (y + C.BIRD_H >= p.top + C.GAP) return "bottom pipe";
  }
  return null;
}

// Everything a network may be given as an input. A network lists the ones it uses.
// Pixels / 100, speed / 10, so that typical values are around 1.
export const INPUTS = {
  // horizontal distance until the closest gap is fully behind the bird
  distance: (g) => (g.pipes[g.currentIndex()].x + C.PIPE_W - C.BIRD_X) / 100,
  // bird centre minus gap centre: positive means the bird is too low
  heightDiff: (g) => (g.y + C.BIRD_H / 2 - g.pipes[g.currentIndex()].top - C.GAP / 2) / 100,
};

// One game. The seed fully determines its pipe course.
export class Game {
  constructor(seed) {
    this.seed = seed;
    const rnd = mulberry32(courseSeed(seed));
    this.newTop = () => Math.round(rnd() * (C.H - C.BORDER * 2 - C.GAP)) + C.BORDER;
    this.y = C.BIRD_Y;       // top edge of the bird
    this.v = 0;
    this.frame = 0;
    this.score = 0;
    this.dead = null;        // null, or { cause, ... }
    this.prevTop = null;     // gap of the pipe most recently cleared
    this.pipes = [];
    for (let i = 0; i < 4; i++) {
      this.pipes.push({ x: C.W + C.SPEED + i * C.SPACING, top: this.newTop(), scored: false });
    }
  }

  // The first pipe the bird can still touch.
  currentIndex() {
    return this.pipes[0].x + C.PIPE_W > C.BIRD_X ? 0 : 1;
  }

  step(flap) {
    if (this.dead) return;
    this.frame++;
    this.v = nextVelocity(this.v, flap);
    this.y = nextHeight(this.y, this.v);
    const cause = hit(this.y, this.pipes);
    if (cause) return this.die(cause);
    this.movePipes();
  }

  movePipes() {
    for (const p of this.pipes) p.x -= C.SPEED;
    if (this.pipes[0].x + C.PIPE_W < 0) {
      this.pipes.shift();
      this.pipes.push({ x: this.pipes.at(-1).x + C.SPACING, top: this.newTop(), scored: false });
    }
    for (const p of this.pipes) {
      if (!p.scored && p.x + C.PIPE_W < C.BIRD_X) {
        p.scored = true;
        this.score++;
        this.prevTop = p.top;
      }
    }
  }

  die(cause) {
    const pipe = cause.endsWith("pipe") ? this.pipes[this.currentIndex()] : null;
    this.dead = {
      cause,
      // how far through the pipe we were, in frames after first possible contact
      depth: pipe ? Math.floor((C.BIRD_X + C.BIRD_W - pipe.x) / C.SPEED) : null,
      gapShift: pipe && this.prevTop !== null ? pipe.top - this.prevTop : null,
    };
  }
}
