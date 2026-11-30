#!/usr/bin/env node
/**
 * 로컬 미리보기 서버: public/ 을 그대로 서빙한다(빌드 없음).
 *   node scripts/serve.mjs [--port 4173]
 * Cloudflare Pages도 같은 방식(정적 파일)으로 서빙하므로 미리보기 = 배포본에 가깝다.
 */
import http from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const portArg = process.argv.indexOf('--port');
const PORT = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT || 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

export function createServer(root = ROOT) {
  const publicRoot = path.resolve(root);
  const within = (base, target) => {
    const relative = path.relative(base, target);
    return relative === '' || (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
  };
  const reply = (response, status, body, headers = {}) => {
    response.writeHead(status, { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
    response.end(body);
  };
  return http.createServer(async (request, response) => {
    const host = typeof request.headers.host === 'string'
      ? /^(?:localhost|127\.0\.0\.1|\[::1\])(?::([0-9]{1,5}))?$/i.exec(request.headers.host)
      : null;
    if (!host || (host[1] !== undefined && (+host[1] < 1 || +host[1] > 65535))) {
      reply(response, 403, 'Forbidden');
      return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      reply(response, 405, 'Method not allowed', { allow: 'GET, HEAD' });
      return;
    }
    try {
      const url = decodeURIComponent((request.url ?? '/').split('?')[0]);
      const relative = url === '/' ? 'index.html' : url.replace(/^\/+/, '');
      const file = path.resolve(publicRoot, relative);
      if (!within(publicRoot, file)) {
        reply(response, 403, 'Forbidden');
        return;
      }
      // Lexical checks alone do not stop directory symlinks/Windows junctions.
      const realRoot = await realpath(publicRoot);
      let target = await realpath(file);
      if (!within(realRoot, target)) {
        reply(response, 403, 'Forbidden');
        return;
      }
      if ((await stat(target)).isDirectory()) target = await realpath(path.join(target, 'index.html'));
      if (!within(realRoot, target)) {
        reply(response, 403, 'Forbidden');
        return;
      }
      const body = await readFile(target);
      reply(response, 200, request.method === 'HEAD' ? undefined : body, {
        'content-type': TYPES[path.extname(target).toLowerCase()] ?? 'application/octet-stream',
        'content-length': body.byteLength,
      });
    } catch {
      reply(response, 404, 'Not found', { 'content-type': 'text/plain; charset=utf-8' });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer();
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`K-OSS Directory → http://127.0.0.1:${server.address().port}`);
  });
}
