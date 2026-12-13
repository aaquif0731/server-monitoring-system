const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function temporaryDatabase(t) {
  const oldPath = process.env.DB_PATH;
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'sms-test-'));
  process.env.DB_PATH = path.join(directory, 'monitor.db');
  for (const name of ['../src/config', '../src/database']) delete require.cache[require.resolve(name)];
  const { initDatabase } = require('../src/database');
  const db = initDatabase();
  t.after(() => {
    try { db.close(); } catch {}
    fs.rmSync(directory, { recursive: true, force: true });
    if (oldPath === undefined) delete process.env.DB_PATH;
    else process.env.DB_PATH = oldPath;
    for (const name of ['../src/config', '../src/database']) delete require.cache[require.resolve(name)];
  });
  return { db, initDatabase };
}

test('database initializes the persistent schema and keeps data after reopening', t => {
  const { db, initDatabase } = temporaryDatabase(t);
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x => x.name);
  for (const table of ['services', 'system_metrics', 'checks', 'incidents', 'alerts', 'logs', 'app_settings']) assert.ok(tables.includes(table));
  assert.equal(db.prepare("SELECT value FROM app_settings WHERE key='theme'").get().value, 'dark');
  db.prepare("UPDATE app_settings SET value='light' WHERE key='theme'").run();
  db.prepare('INSERT INTO system_metrics(recorded_at,cpu,memory,disk,net_in,net_out,uptime,payload) VALUES(?,?,?,?,?,?,?,?)')
    .run('2026-01-01T00:00:00.000Z', 12, 40, 30, 100, 80, 1234, '{}');
  db.close();
  const reopened = initDatabase();
  assert.equal(reopened.prepare('SELECT cpu FROM system_metrics').get().cpu, 12);
  assert.equal(reopened.prepare("SELECT value FROM app_settings WHERE key='theme'").get().value, 'light');
  reopened.close();
});

test('website target validation rejects private addresses, non-web protocols and non-standard ports', async () => {
  const { validateTarget } = require('../src/services/website');
  await assert.rejects(() => validateTarget('file:///etc/passwd'));
  await assert.rejects(() => validateTarget('http://127.0.0.1'));
  await assert.rejects(() => validateTarget('http://localhost'));
  await assert.rejects(() => validateTarget('http://example.com:8080'));
});

test('pinned DNS lookup supports both Node callback signatures', () => {
  const { pinnedLookup } = require('../src/services/website');
  const lookup = pinnedLookup('8.8.8.8', 4);
  let allResult, singleResult;
  lookup('example.test', { all: true }, (err, addresses) => { assert.ifError(err); allResult = addresses; });
  lookup('example.test', { all: false }, (err, address, family) => { assert.ifError(err); singleResult = { address, family }; });
  assert.deepEqual(allResult, [{ address: '8.8.8.8', family: 4 }]);
  assert.deepEqual(singleResult, { address: '8.8.8.8', family: 4 });
});

test('failure threshold opens one incident and recovery resolves it with check history retained', t => {
  const { db } = temporaryDatabase(t);
  const serviceId = Number(db.prepare('INSERT INTO services(name,url,created_at) VALUES(?,?,?)').run('temporary test fixture', 'https://unit.test/', new Date().toISOString()).lastInsertRowid);
  const service = { id: serviceId, name: 'temporary test fixture' };
  const events = [];
  const io = { emit: (event, payload) => events.push({ event, payload }) };
  const { recordServiceCheck } = require('../src/services/website');
  const timestamp = Date.now();
  for (let i = 0; i < 3; i++) recordServiceCheck(db, service, { statusCode: 503, responseMs: 25, online: false, error: 'HTTP 503' }, io, new Date(timestamp + i * 1000).toISOString());
  const incident = db.prepare('SELECT * FROM incidents WHERE service_id=?').all(serviceId);
  assert.equal(incident.length, 1);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM alerts WHERE type='website'").get().n, 1);
  recordServiceCheck(db, service, { statusCode: 200, responseMs: 42, online: true, sslDays: 80 }, io, new Date(timestamp + 4000).toISOString());
  const resolved = db.prepare('SELECT resolved_at FROM incidents WHERE service_id=?').get(serviceId);
  assert.ok(resolved.resolved_at);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM checks WHERE service_id=?').get(serviceId).n, 4);
  assert.equal(db.prepare('SELECT ROUND(100.0*SUM(online)/COUNT(*),2) uptime FROM checks WHERE service_id=?').get(serviceId).uptime, 25);
  assert.ok(events.some(x => x.event === 'service:check' && x.payload.statusCode === 200));
});

test('host alerts honor cooldown after acknowledgement', t => {
  const { db } = temporaryDatabase(t);
  const { Monitor } = require('../src/services/monitor');
  const monitor = new Monitor(db, { emit() {} });
  monitor.evaluateThresholds({ cpu: 96, memory: 96, disk: 95 });
  assert.equal(db.prepare('SELECT COUNT(*) n FROM alerts').get().n, 3);
  const cpu = db.prepare("SELECT id FROM alerts WHERE type='cpu'").get();
  db.prepare('UPDATE alerts SET acknowledged=1 WHERE id=?').run(cpu.id);
  monitor.evaluateThresholds({ cpu: 96, memory: 96, disk: 95 });
  assert.equal(db.prepare('SELECT COUNT(*) n FROM alerts').get().n, 3);
});

test('response latency and TLS expiry alerts are persisted for successful checks', t => {
  const { db } = temporaryDatabase(t);
  const serviceId = Number(db.prepare('INSERT INTO services(name,url,created_at) VALUES(?,?,?)').run('temporary test fixture', 'https://unit-ssl.test/', new Date().toISOString()).lastInsertRowid);
  const { recordServiceCheck } = require('../src/services/website');
  recordServiceCheck(db, { id: serviceId, name: 'temporary test fixture' }, { statusCode: 200, responseMs: 2200, online: true, sslDays: 10 }, { emit() {} });
  const kinds = db.prepare('SELECT type,severity FROM alerts ORDER BY type').all().map(x => ({ ...x }));
  assert.deepEqual(kinds, [
    { type: 'latency', severity: 'warning' },
    { type: 'ssl', severity: 'warning' }
  ]);
});

test('host collector returns real values or an explicit environment skip', async t => {
  try {
    const { collectSystem } = require('../src/services/system');
    const m = await collectSystem();
    assert.equal(m.hostType, 'Local monitoring host');
    assert.ok(m.recordedAt);
    for (const key of ['cpu', 'memory', 'disk', 'uptime']) assert.ok(m[key] === null || Number.isFinite(m[key]), `${key} must be numeric or unavailable`);
    if (m.memoryTotal && m.memoryUsed !== null) assert.ok(m.memoryUsed <= m.memoryTotal);
    if (m.network === null) assert.equal(m.networkIn, null);
  } catch (error) {
    if (['ETIMEDOUT', 'EPERM'].includes(error.code)) return t.skip(`Host OS or filesystem access unavailable: ${error.code}`);
    throw error;
  }
});
