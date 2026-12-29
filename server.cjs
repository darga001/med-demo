const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = new Set(['index.html', 'cuentas.html', 'inventario.html', 'styles.css', 'app.js', 'enhancements.js', 'theme.css', 'demo-generator.js', 'crm.js', 'crm.css', 'dashboard.css', 'analytics.js']);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
http.createServer((req, res) => {
  let name;
  try { name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html'; }
  catch { res.writeHead(400).end(); return; }
  if (!files.has(name)) { res.writeHead(404).end('Not found'); return; }
  fs.readFile(path.join(__dirname, name), (err, data) => {
    if (err) { res.writeHead(500).end('Unable to read file'); return; }
    res.writeHead(200, {'Content-Type': types[path.extname(name)], 'Cache-Control':'no-store'});
    res.end(data);
  });
}).listen(8040, '127.0.0.1', () => console.log('Demo available at http://127.0.0.1:8040'));
