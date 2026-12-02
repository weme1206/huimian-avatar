import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test from 'node:test';

async function startServer() {
  const server = spawn(process.execPath, ['scripts/serve.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  server.stdout.on('data', chunk => { output += chunk.toString(); });
  server.stderr.on('data', chunk => { output += chunk.toString(); });
  try {
    for (let attempt = 0; attempt < 60 && !/127\.0\.0\.1:\d+/.test(output); attempt++) {
      await new Promise(resolve => setTimeout(resolve, 80));
      if (server.exitCode !== null) throw new Error('Server exited: ' + output);
    }
    const port = output.match(/127\.0\.0\.1:(\d+)/)?.[1];
    if (!port) throw new Error('Server did not start: ' + output);
    return {
      server,
      base: 'http://127.0.0.1:' + port,
    };
  } catch (error) {
    server.kill();
    throw error;
  }
}

test('serves an embedded workbench and its independently importable avatar modules', async () => {
  const { server, base } = await startServer();
  try {
    const [home, workbench, avatar, catalog, embed] = await Promise.all([
      fetch(base + '/'),
      fetch(base + '/design/index.html'),
      fetch(base + '/src/avatar.js'),
      fetch(base + '/src/catalog.js'),
      fetch(base + '/src/embed.js'),
    ]);
    for (const response of [home, workbench, avatar, catalog, embed]) {
      assert.equal(response.status, 200);
      assert.ok(response.headers.get('content-security-policy'));
    }
    const html = await workbench.text();
    assert.match(html, /id="portrait"/);
    assert.match(html, /<script type="module" src="\.\.\/src\/app\.js"><\/script>/);
    assert.match(await avatar.text(), /export function renderAvatar|export function normalize/);
    assert.match(await catalog.text(), /月林精灵/);
    assert.match(await embed.text(), /defineHuimianAvatar/);
  } finally {
    server.kill();
  }
});

test('keeps unsupported HTTP methods and files outside the project closed', async () => {
  const { server, base } = await startServer();
  try {
    const method = await fetch(base + '/', { method: 'POST' });
    assert.equal(method.status, 405);
    const escape = await fetch(base + '/%252e%252e%252foutside.txt');
    assert.ok([403, 404].includes(escape.status));
    const missing = await fetch(base + '/does-not-exist.svg');
    assert.equal(missing.status, 404);
  } finally {
    server.kill();
  }
});
