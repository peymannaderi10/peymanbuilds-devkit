#!/usr/bin/env node
// Serves a static mockup folder on this machine only, with the comment tool.
//   node serve.mjs <mockup folder> [port]
// The owner's comments are written to comments.json in that folder as they are made,
// and answers.json (written by the agent) is read back, so nothing has to be copied
// between the browser and the chat. Listens on 127.0.0.1 only. No dependencies.
// Any other page served from the folder can save the owner's corrections the same way:
// POST /__devkit/save/<name> with JSON writes <name>.reviewed.json there (used by /show-first).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] || '.');
const wanted = Number(process.argv[3]) || 4173;
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`not a folder: ${root}`);
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4',
};
const send = (res, code, type, body) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
const readJson = (name) => { try { return fs.readFileSync(path.join(root, name), 'utf8'); } catch { return '{}'; } };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const p = decodeURIComponent(url.pathname);

  if (p === '/__devkit/comments.js') return send(res, 200, TYPES['.js'], fs.readFileSync(path.join(here, 'comments.js')));
  if (p === '/__devkit/answers') return send(res, 200, TYPES['.json'], readJson('answers.json'));
  if (p === '/__devkit/comments' && req.method === 'GET') return send(res, 200, TYPES['.json'], readJson('comments.json'));
  if (p === '/__devkit/comments' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 5e6) req.destroy(); });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (!Array.isArray(data.comments)) throw new Error('no comments array');
        fs.writeFileSync(path.join(root, 'comments.json'), JSON.stringify(data, null, 2) + '\n');
        send(res, 200, TYPES['.json'], '{"ok":true}');
      } catch (e) { send(res, 400, TYPES['.json'], JSON.stringify({ ok: false, error: String(e.message) })); }
    });
    return;
  }

  // A page shown to the owner saves what they corrected: POST /__devkit/save/<name> writes
  // <name>.reviewed.json in the served folder. The fixed ending keeps it off every other file,
  // and the Origin check keeps other sites open in the same browser from writing here.
  const save = p.match(/^\/__devkit\/save\/([\w-]+)$/);
  if (save && req.method === 'POST') {
    const { port } = server.address();
    if (![`http://127.0.0.1:${port}`, `http://localhost:${port}`].includes(req.headers.origin)) return send(res, 403, TYPES['.json'], '{"ok":false,"error":"wrong origin"}');
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 5e6) req.destroy(); });
    req.on('end', () => {
      try {
        const file = `${save[1]}.reviewed.json`;
        fs.writeFileSync(path.join(root, file), JSON.stringify(JSON.parse(body), null, 2) + '\n');
        send(res, 200, TYPES['.json'], JSON.stringify({ ok: true, file }));
      } catch (e) { send(res, 400, TYPES['.json'], JSON.stringify({ ok: false, error: String(e.message) })); }
    });
    return;
  }

  // static files, never outside the mockup folder
  let file = path.join(root, p);
  if (!file.startsWith(root + path.sep) && file !== root) return send(res, 403, 'text/plain', 'outside the mockup folder');
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) return send(res, 404, 'text/plain', 'not found');
  send(res, 200, TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', fs.readFileSync(file));
});

function listen(port, triesLeft) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && triesLeft > 0) return listen(port + 1, triesLeft - 1);
    console.error(e.message); process.exit(1);
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`mockup: http://127.0.0.1:${port}/`);
    console.log(`folder: ${root}`);
    console.log('comments are saved to comments.json in that folder; press Ctrl+C to stop');
  });
}
listen(wanted, 20);
