// Minimal static server (used only for sandbox QA of dist-standin/ or dist/).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { readFileSync } from 'node:fs';

let extra = {};
try {
  const cfg = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const all = cfg.headers?.find((h) => h.source === '/(.*)');
  for (const { key, value } of all?.headers ?? []) extra[key] = value;
} catch { /* no vercel.json: serve without extra headers */ }
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
export function serve(root, port = 4180, log = []) {
  const s = http.createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    log.push(`${req.method} ${path}`);
    try {
      const file = join(root, normalize(path === '/' ? '/index.html' : path));
      const body = await readFile(file);
      res.writeHead(200, { ...extra, 'content-type': types[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  return new Promise((r) => s.listen(port, () => r(s)));
}
