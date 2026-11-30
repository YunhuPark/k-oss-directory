import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from '../serve.mjs';

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'koss-preview-security-'));
  const publicRoot = path.join(directory, 'public');
  const privateRoot = path.join(directory, 'private');
  await mkdir(publicRoot); await mkdir(privateRoot);
  await writeFile(path.join(publicRoot, 'index.html'), '<h1>Public fixture</h1>');
  await writeFile(path.join(publicRoot, 'app.mjs'), 'export const fixture = true;');
  await writeFile(path.join(privateRoot, 'index.html'), 'SYNTHETIC_PRIVATE_FIXTURE');
  t.after(async () => {
    assert.equal(path.dirname(directory), path.resolve(tmpdir()));
    assert.ok(path.basename(directory).startsWith('koss-preview-security-'));
    await rm(directory, { recursive: true, force: true });
  });
  return { directory, publicRoot, privateRoot };
}

async function serving(t, root) {
  const server = createServer(root);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return server.address().port;
}

function request(port, pathname, { host = `127.0.0.1:${port}`, method = 'GET' } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: pathname, method, headers: { Host: host } }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject); req.end();
  });
}

test('normal GET/HEAD preserves public files, MIME and no-store/nosniff', async t => {
  const f = await fixture(t); const port = await serving(t, f.publicRoot);
  const get = await request(port, '/');
  assert.equal(get.status, 200); assert.equal(get.body, '<h1>Public fixture</h1>');
  assert.equal(get.headers['cache-control'], 'no-store');
  assert.equal(get.headers['x-content-type-options'], 'nosniff');
  const head = await request(port, '/app.mjs', { method: 'HEAD', host: `localhost:${port}` });
  assert.equal(head.status, 200); assert.equal(head.body, '');
  assert.match(head.headers['content-type'], /javascript/);
});

test('encoded lexical path traversal is denied without private content', async t => {
  const f = await fixture(t); const port = await serving(t, f.publicRoot);
  const response = await request(port, '/%2e%2e/private/index.html');
  assert.equal(response.status, 403); assert.ok(!response.body.includes('SYNTHETIC_PRIVATE_FIXTURE'));
});

test('directory symlink or Windows junction cannot expose files outside public root', async t => {
  const f = await fixture(t);
  await symlink(f.privateRoot, path.join(f.publicRoot, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  const port = await serving(t, f.publicRoot);
  for (const pathname of ['/linked/index.html', '/linked/']) {
    const response = await request(port, pathname);
    assert.equal(response.status, 403); assert.ok(!response.body.includes('SYNTHETIC_PRIVATE_FIXTURE'));
  }
});

test('foreign, deceptive and malformed Host authorities are rejected', async t => {
  const f = await fixture(t); const port = await serving(t, f.publicRoot);
  for (const host of ['attacker.invalid', 'localhost.attacker.invalid', '127.0.0.1.attacker.invalid', 'localhost@attacker.invalid']) {
    const response = await request(port, '/', { host });
    assert.equal(response.status, 403); assert.ok(!response.body.includes('Public fixture'));
  }
});

test('static server rejects unsupported methods', async t => {
  const f = await fixture(t); const port = await serving(t, f.publicRoot);
  const response = await request(port, '/', { method: 'POST' });
  assert.equal(response.status, 405); assert.equal(response.headers.allow, 'GET, HEAD');
});

test('actual CLI binds its OS listener to IPv4 loopback', { timeout: 10000 }, async t => {
  const f = await fixture(t);
  const observer = path.join(f.directory, 'observe-listener.mjs');
  await writeFile(observer, `import { Server } from 'node:http';
const original = Server.prototype.emit;
Server.prototype.emit = function(name, ...args) {
  if (name === 'listening') process.send({ address: this.address() });
  return original.call(this, name, ...args);
};`);
  const child = fork(fileURLToPath(new URL('../serve.mjs', import.meta.url)), ['--port', '0'], {
    silent: true, execArgv: ['--import', pathToFileURL(observer).href],
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const closed = once(child, 'close'); child.kill(); await closed;
    }
  });
  const [message] = await once(child, 'message');
  assert.equal(message.address.address, '127.0.0.1');
  assert.equal((await request(message.address.port, '/')).status, 200);
});
