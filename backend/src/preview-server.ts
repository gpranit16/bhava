import http from 'http';
import fs from 'fs';
import path from 'path';

const PORT = 3001;
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  const urlPath = req.url?.split('?')[0] || '/';
  let filePath = '';

  const stitchDir = path.resolve(process.cwd(), '../stitch-source');
  if (urlPath === '/' || urlPath === '/editorial') {
    filePath = path.join(stitchDir, 'editorial/code.html');
  } else if (urlPath === '/gis' || urlPath === '/explore' || urlPath === '/map') {
    filePath = path.join(stitchDir, 'gis-map/code.html');
  } else {
    filePath = path.join(stitchDir, '.' + urlPath);
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`📡 Stitch Static Preview Server active at http://localhost:${PORT}`);
  console.log(`  - Light Editorial: http://localhost:${PORT}/`);
  console.log(`  - Dark GIS Observatory: http://localhost:${PORT}/gis`);
});
