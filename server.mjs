import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const PORT = Number(process.env.PORT || 4173);
const DIST_DIR = path.resolve(process.cwd(), "dist");
const UA_GRAPH_PATH = path.resolve(process.cwd(), ".ua/knowledge-graph.json");
const WIKI_DIR = path.resolve(process.cwd(), "wiki");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
};

function getLanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const info of entries) {
      if (info.family === "IPv4" && !info.internal) {
        urls.push(`http://${info.address}:${port}`);
      }
    }
  }
  return urls;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  if (pathname === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "biotech-explorer" }));
    return;
  }

  if (pathname === "/knowledge-graph.json" || pathname === "/api/knowledge-graph") {
    if (fs.existsSync(UA_GRAPH_PATH)) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(fs.readFileSync(UA_GRAPH_PATH, "utf-8"));
      return;
    }
  }

  if (pathname === "/api/notes") {
    const files = fs.existsSync(WIKI_DIR)
      ? fs.readdirSync(WIKI_DIR).filter((f) => f.endsWith(".md"))
      : [];
    const notes = files.map((file) => ({
      file,
      content: fs.readFileSync(path.join(WIKI_DIR, file), "utf-8"),
    }));
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ notes }));
    return;
  }

  let filePath = path.join(DIST_DIR, pathname === "/" ? "index.html" : pathname);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Build not found. Run `npm run build` first.");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`\n  BioScope Biotech Explorer running:`);
  console.log(`  - PC / Local:   http://localhost:${PORT}`);
  for (const lanUrl of getLanUrls(PORT)) {
    console.log(`  - Mobile (LAN): ${lanUrl}`);
  }
  console.log("");
});
