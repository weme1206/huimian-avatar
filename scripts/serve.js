import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8',
};
const requestedPort = process.env.PORT ?? process.argv.find(argument => /^--port=\d+$/.test(argument))?.slice(7) ?? '4173';
const port = Number(requestedPort);
if (!Number.isSafeInteger(port) || port < 0 || port > 65535) {
  throw new TypeError('PORT must be an integer between 0 and 65535.');
}
const host = process.env.HOST ?? '127.0.0.1';

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname); }
  catch {
    response.writeHead(400).end('Invalid request path.');
    return;
  }
  const relative = pathname === '/' ? 'design/index.html' : pathname.slice(1);
  const target = path.resolve(project, relative);
  if (target !== project && !target.startsWith(project + path.sep)) {
    response.writeHead(403).end('Access denied.');
    return;
  }
  let details;
  try {
    details = await stat(target);
    if (!details.isFile()) throw new Error('Not a file.');
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found.');
    return;
  }
  response.writeHead(200, {
    'Content-Type': mimeTypes[path.extname(target).toLowerCase()] ?? 'application/octet-stream',
    'Content-Length': details.size,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'self' data: blob:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; script-src 'self'; connect-src 'self'",
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(target).pipe(response);
});

server.listen(port, host, () => {
  const address = server.address();
  console.log('绘面工作台已启动：');
  console.log('  http://' + host + ':' + address.port + '/');
  console.log('按 Ctrl+C 可停止。');
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error('绘面无法启动：端口 ' + port + ' 已被占用。可运行 npm run dev -- --port=4180 使用其他端口。');
    process.exitCode = 1;
    return;
  }
  console.error('绘面无法启动：' + error.message);
  process.exitCode = 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
