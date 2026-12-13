const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { settings } = require('../config');
function initDatabase() {
  fs.mkdirSync(path.dirname(settings.dbPath), { recursive: true });
  const db = new DatabaseSync(settings.dbPath);
  try {
    // Bound lock waits so a stale/duplicate process produces a useful startup
    // error instead of appearing to hang indefinitely.
    db.exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA synchronous=FULL; PRAGMA journal_mode=WAL;');
    db.exec(`
    CREATE TABLE IF NOT EXISTS services(id INTEGER PRIMARY KEY, name TEXT NOT NULL, url TEXT NOT NULL UNIQUE, interval_ms INTEGER NOT NULL DEFAULT 60000, timeout_ms INTEGER NOT NULL DEFAULT 8000, enabled INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS system_metrics(id INTEGER PRIMARY KEY, recorded_at TEXT NOT NULL, cpu REAL, memory REAL, disk REAL, net_in REAL, net_out REAL, uptime REAL, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS checks(id INTEGER PRIMARY KEY, service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE, recorded_at TEXT NOT NULL, status_code INTEGER, response_ms REAL, online INTEGER NOT NULL, error TEXT, ssl_days INTEGER);
    CREATE TABLE IF NOT EXISTS incidents(id INTEGER PRIMARY KEY, service_id INTEGER REFERENCES services(id) ON DELETE SET NULL, title TEXT NOT NULL, severity TEXT NOT NULL, description TEXT NOT NULL, started_at TEXT NOT NULL, resolved_at TEXT);
    CREATE TABLE IF NOT EXISTS alerts(id INTEGER PRIMARY KEY, type TEXT NOT NULL, severity TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL, acknowledged INTEGER NOT NULL DEFAULT 0, fingerprint TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS logs(id INTEGER PRIMARY KEY, level TEXT NOT NULL, category TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS app_settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS idx_metrics_time ON system_metrics(recorded_at); CREATE INDEX IF NOT EXISTS idx_checks_service_time ON checks(service_id,recorded_at); CREATE INDEX IF NOT EXISTS idx_logs_time ON logs(created_at); CREATE INDEX IF NOT EXISTS idx_incidents_started ON incidents(started_at);`);
    const seed = db.prepare('INSERT OR IGNORE INTO app_settings(key,value) VALUES(?,?)');
    for (const [k,v] of Object.entries({theme:'dark', systemInterval:String(settings.systemInterval), websiteInterval:String(settings.websiteInterval), failureThreshold:'2', cpuWarning:'80', cpuCritical:'95', memoryWarning:'85', memoryCritical:'95', diskWarning:'15', diskCritical:'8', latencyWarning:'2000', sslWarningDays:'14', retentionDays:String(settings.retentionDays), timezone:Intl.DateTimeFormat().resolvedOptions().timeZone, notifications:'true'})) seed.run(k,v);
    return db;
  } catch (error) {
    try { db.close(); } catch {}
    throw error;
  }
}
module.exports = { initDatabase };
