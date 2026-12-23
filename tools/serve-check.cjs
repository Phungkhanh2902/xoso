// Local-only static server for browser checks, including the upload route.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
http.createServer((req, res) => {
  let route = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (route === '/upload' || route === '/upload/') route = '/dist/upload.html';
  else if (route === '/') route = '/dist/index.html';
  else if (!route.startsWith('/dist/') && !route.startsWith('/tools/')) route = '/dist' + route;
  const file = path.resolve(root, '.' + route);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (error, bytes) => {
    if (error) { res.writeHead(404).end(); return; }
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
    res.writeHead(200, { 'Content-Type': (types[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(bytes);
  });
}).listen(8765, '127.0.0.1', () => console.log('Browser checks: http://127.0.0.1:8765/tools/check-cloud-public.html'));
