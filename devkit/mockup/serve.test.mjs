// Self-check for the save endpoint of the mockup server. Run: node devkit/mockup/serve.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'serve.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'serve-'));
fs.writeFileSync(path.join(dir, 'package.json'), '{"keep":true}');
const child = spawn('node', [script, dir, '4790']);
const port = await new Promise((ok, no) => {
  child.stdout.on('data', (d) => { const m = String(d).match(/127\.0\.0\.1:(\d+)/); if (m) ok(Number(m[1])); });
  child.on('exit', () => no(new Error('server did not start')));
});
const post = (p, body, origin) => new Promise((ok) => {
  const req = http.request({ host: '127.0.0.1', port, path: p, method: 'POST', headers: origin ? { Origin: origin } : {} }, (res) => {
    let out = ''; res.on('data', (c) => { out += c; }); res.on('end', () => ok({ status: res.statusCode, body: out }));
  });
  req.end(body);
});
const own = `http://127.0.0.1:${port}`;

try {
  const good = await post('/__devkit/save/boxes', '{"frames":[1,2]}', own);
  assert.equal(good.status, 200);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'boxes.reviewed.json'), 'utf8')), { frames: [1, 2] });

  assert.equal((await post('/__devkit/save/boxes', '{"x":1}', 'https://example.com')).status, 403, 'another site is refused');
  assert.equal((await post('/__devkit/save/boxes', '{"x":1}')).status, 403, 'no origin is refused');
  assert.equal((await post('/__devkit/save/boxes', 'not json', own)).status, 400);
  assert.notEqual((await post('/__devkit/save/..%2Fpackage', '{"x":1}', own)).status, 200, 'no path outside the name');
  assert.notEqual((await post('/__devkit/save/package.json', '{"x":1}', own)).status, 200, 'no dots in the name');
  assert.equal(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'), '{"keep":true}', 'other files untouched');
  assert.deepEqual(fs.readdirSync(dir).sort(), ['boxes.reviewed.json', 'package.json']);
  console.log('serve: all checks passed');
} finally {
  child.kill();
  fs.rmSync(dir, { recursive: true, force: true });
}
