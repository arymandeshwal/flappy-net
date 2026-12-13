// Tiny local file server for the live page, reachable only from this computer. Run: npm start
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { root, folder } from "../src/paths.js";
import { EXPERIMENTS } from "../src/experiments.js";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };
const pages = { "/": "/viewer/index.html", "/play": "/viewer/play.html", "/favicon.ico": "/viewer/img/bird.png" };
const port = Number(process.env.PORT ?? 8123);

const lines = (id, name) => {
  const f = path.join(folder(id), "logs", name);
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
};

http.createServer((req, res) => {
  let p = "", experiment = "with-physics";
  try {
    const url = new URL(req.url, "http://x");
    p = decodeURIComponent(url.pathname);
    const asked = url.searchParams.get("experiment");
    if (Object.hasOwn(EXPERIMENTS, asked)) experiment = asked;
  } catch {}
  if (p === "/api/log") {
    try {
      const body = JSON.stringify({ changes: lines(experiment, "changes.jsonl"), runs: lines(experiment, "runs.jsonl") });
      res.writeHead(200, { "content-type": types[".json"], "cache-control": "no-store" }).end(body);
    } catch (e) { res.writeHead(500).end(String(e)); }
    return;
  }
  p = pages[p] ?? p;
  const file = path.join(root, p);
  if (!/^\/(viewer|src|experiments\/[a-z-]+\/networks)\//.test(p) || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
