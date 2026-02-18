const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = {
      users: [],
      timetables: [],
      notifications: [],
      activityLogs: [],
      events: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }

  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse db.json, resetting.', e);
    const initial = {
      users: [],
      timetables: [],
      notifications: [],
      activityLogs: [],
      events: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function getDb() {
  return readDb();
}

function saveDb(db) {
  writeDb(db);
}

module.exports = {
  getDb,
  saveDb,
  DB_PATH,
};

