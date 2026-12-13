const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { Server } = require('socket.io');
const { settings } = require('./src/config');
const { initDatabase } = require('./src/database');
const { createApi } = require('./src/routes');
const { Monitor } = require('./src/services/monitor');

function resolveAppRoot() {
  const candidates = [process.cwd()];
  try { candidates.push(path.dirname(fs.realpathSync(__filename))); } catch {}
  candidates.push(__dirname);
  for (const candidate of [...new Set(candidates)]) {
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(candidate, 'package.json'), 'utf8'));
      if (pkg.name === 'server-monitoring-system' && fs.statSync(path.join(candidate, 'public', 'index.html')).isFile()) {
        return fs.realpathSync(candidate);
      }
    } catch {}
  }
  throw new Error('Could not locate the Server Monitoring System project root with a readable public/index.html.');
}

function sendProjectFile(relativePath, req, res, next) {
  let stat;
  try {
    stat = fs.statSync(relativePath);
    if (!stat.isFile()) return next();
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return next();
    return next(error);
  }

  const tag = 'W/"' + stat.size.toString(16) + '-' + Math.trunc(stat.mtimeMs).toString(16) + '"';
  res.status(200);
  res.type(path.extname(relativePath).slice(1) || 'html');
  res.set('Content-Length', stat.size);
  res.set('Last-Modified', stat.mtime.toUTCString());
  res.set('ETag', tag);
  res.set('Cache-Control', 'public, max-age=0');
  if (req.fresh) return res.status(304).end();
  if (req.method === 'HEAD') return res.end();

  const stream = fs.createReadStream(relativePath);
  stream.on('error', error => {
    if (res.headersSent) res.destroy(error);
    else next(error);
  });
  stream.pipe(res);
}

function publicRelativePath(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch { return null; }
  const relative = path.posix.normalize(path.posix.join('public', decoded.replace(/^\/+/, '')));
  if (relative !== 'public' && !relative.startsWith('public/')) return null;
  if (relative.split('/').some(part => part.startsWith('.'))) return null;
  return relative;
}

function servePublic(req, res, next) {
  const relative = publicRelativePath(req.path);
  if (!relative) return next();
  let filePath = relative;
  try {
    if (fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') return next(error);
  }
  sendProjectFile(filePath, req, res, next);
}

function startupMessage(error) {
  if (error.code === 'EADDRINUSE') {
    return `Port ${settings.port} is already in use. Stop the other server or set PORT to an available port.`;
  }
  if (error.code === 'SQLITE_BUSY' || /database is locked/i.test(error.message || '')) {
    return `The monitoring database is busy (${settings.dbPath}). Close any other Server Monitoring System process and try again.`;
  }
  if (error.code === 'ETIMEDOUT' && error.syscall === 'read') {
    return `A system read timed out while starting. Check that the database disk is available and retry.\n${error.stack || error.message}`;
  }
  return error.stack || error.message || String(error);
}

async function main() {
  const appRoot = resolveAppRoot();
  process.chdir(appRoot);
  const db = initDatabase();
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: false } });
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  const monitor = new Monitor(db, io);
  app.use('/api', createApi({ db, io, monitor }));
  app.get('/vendor/chart.umd.js', (req, res, next) => sendProjectFile('node_modules/chart.js/dist/chart.umd.js', req, res, next));
  app.use(servePublic);
  app.get('*path', (req, res, next) => sendProjectFile('public/index.html', req, res, next));
  app.use((err, req, res, next) => {
    console.error(new Date().toISOString(), 'request_error', err.stack || err.message);
    res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' });
  });
  io.on('connection', socket => socket.emit('connection:ready', { connectedAt: new Date().toISOString() }));
  let shutdownPromise;
  const stop = signal => {
    if (shutdownPromise) return shutdownPromise;
    console.log(`\n${signal} received; stopping monitoring and closing the database…`);
    shutdownPromise = (async () => {
      await new Promise(resolve => {
        const forceClose = setTimeout(() => server.closeAllConnections?.(), 10000);
        forceClose.unref();
        io.close(() => {
          clearTimeout(forceClose);
          resolve();
        });
      });
      await monitor.stop();
      db.close();
      console.log('Server stopped cleanly.');
    })().catch(error => {
      console.error('Graceful shutdown failed:', startupMessage(error));
      process.exitCode = 1;
    });
    return shutdownPromise;
  };
  process.once('SIGINT', () => { stop('SIGINT'); });
  process.once('SIGTERM', () => { stop('SIGTERM'); });
  server.on('error', error => {
    console.error('Server failed:', startupMessage(error));
    process.exitCode = 1;
    if (!shutdownPromise) {
      monitor.stop().finally(() => {
        io.close();
        try { db.close(); } catch {}
      });
    }
  });
  server.listen(settings.port, settings.host, () => {
    const address = server.address();
    const url = `http://${settings.host}:${address.port}`;
    console.log(`Server Monitoring System running at ${url}`);
    console.log(`Health check: ${url}/api/health`);
    setImmediate(() => { if (!shutdownPromise) monitor.start(); });
  });
}
main().catch(err => { console.error('Startup failed:', startupMessage(err)); process.exitCode = 1; });
