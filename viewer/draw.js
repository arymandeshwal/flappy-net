// Draws one game with the FlappyLearning artwork. Used by the live page and the play page.
import { C as EASY } from "/src/game.js";

const img = {};
await Promise.all(["background", "pipetop", "pipebottom", "bird"].map((n) => {
  img[n] = new Image();
  img[n].src = `/viewer/img/${n}.png`;
  return img[n].decode();
}));

// y: bird height to draw; pipeShift: extra pixels for smooth motion between frames
export function drawGame(ctx, game, y = game.y, pipeShift = 0, C = EASY) {
  ctx.imageSmoothingEnabled = false;
  const bg = img.background.width, scroll = Math.floor((game.frame / 2) % bg);
  for (let x = -scroll; x < C.W; x += bg) ctx.drawImage(img.background, x, 0);
  for (const p of game.pipes) {
    const x = p.x + pipeShift;
    ctx.drawImage(img.pipetop, x, p.top - img.pipetop.height, C.PIPE_W, img.pipetop.height);
    ctx.drawImage(img.pipebottom, x, p.top + C.GAP, C.PIPE_W, img.pipebottom.height);
  }
  if (C.FLOOR) {
    ctx.fillStyle = "#ded895";
    ctx.fillRect(0, C.FLOOR, C.W, C.H - C.FLOOR);
    ctx.fillStyle = "#73bf2e";
    ctx.fillRect(0, C.FLOOR, C.W, 8);
  }
  ctx.save();
  ctx.translate(C.BIRD_X + C.BIRD_W / 2, y + C.BIRD_H / 2);
  ctx.rotate((Math.PI / 2) * (game.v / 20));
  ctx.drawImage(img.bird, -C.BIRD_W / 2, -C.BIRD_H / 2, C.BIRD_W, C.BIRD_H);
  ctx.restore();
}
