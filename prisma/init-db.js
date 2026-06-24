const Database = require("better-sqlite3");
const crypto = require("crypto");
const path = require("path");

const dbPath = path.join(__dirname, "dev.db");
const db = new Database(dbPath);
const defaultAdminUsername = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
const defaultAdminPassword = process.env.ADMIN_PASSWORD || "admin1234";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${hash}`;
}

db.exec(`
  CREATE TABLE IF NOT EXISTS Einsatz (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    einsatznummer TEXT NOT NULL,
    einsatzart TEXT NOT NULL,
    einsatzort TEXT NOT NULL,
    datum TEXT NOT NULL,
    uhrzeit TEXT NOT NULL,
    einsatztrupp TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Uebung (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    impressionenText TEXT NOT NULL,
    datum TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS User (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'USER',
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Session (
    id TEXT PRIMARY KEY,
    tokenHash TEXT NOT NULL UNIQUE,
    expiresAt TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    userId INTEGER NOT NULL,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS Session_userId_idx ON Session(userId);
  CREATE INDEX IF NOT EXISTS Session_expiresAt_idx ON Session(expiresAt);
`);

const existingUserCount = db.prepare("SELECT COUNT(*) AS count FROM User").get().count;

if (existingUserCount === 0) {
  db.prepare(
    `
      INSERT INTO User (username, passwordHash, role)
      VALUES (?, ?, 'ADMIN')
    `
  ).run(defaultAdminUsername, hashPassword(defaultAdminPassword));
}

db.close();
