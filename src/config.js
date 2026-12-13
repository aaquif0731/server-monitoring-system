const path = require('node:path');
const fs = require('node:fs');
const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') process.loadEnvFile(envFile);
module.exports.settings = {
  host: process.env.HOST || '127.0.0.1', port: Number(process.env.PORT || 3000),
  dbPath: process.env.DB_PATH ? path.resolve(process.env.DB_PATH) : path.join(__dirname, '..', 'data', 'monitor.db'),
  systemInterval: Math.max(2000, Number(process.env.SYSTEM_INTERVAL || 5000)),
  websiteInterval: Math.max(15000, Number(process.env.WEBSITE_INTERVAL || 60000)),
  retentionDays: Math.max(1, Number(process.env.RETENTION_DAYS || 30))
};
