module.exports = function log(db, level, category, message) {
  db.prepare('INSERT INTO logs(level,category,message,created_at) VALUES(?,?,?,?)').run(level, category, String(message).replace(/(token|password|secret)=\S+/gi,'$1=[redacted]').slice(0,500), new Date().toISOString());
};
