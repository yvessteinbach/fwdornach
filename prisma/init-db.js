const Database = require("better-sqlite3");
const crypto = require("crypto");
const path = require("path");

const dbPath = path.join(__dirname, "dev.db");
const db = new Database(dbPath);
const defaultAdminUsername = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
const defaultAdminPassword = process.env.ADMIN_PASSWORD;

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
    hintergrund TEXT,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Uebung (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    impressionenText TEXT NOT NULL,
    datum TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    hintergrund TEXT,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Galerie (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titel TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS GalerieBild (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    position INTEGER NOT NULL,
    ecke TEXT NOT NULL,
    foto TEXT NOT NULL,
    galerieId INTEGER NOT NULL,
    FOREIGN KEY (galerieId) REFERENCES Galerie(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS GalerieBild_galerieId_idx ON GalerieBild(galerieId);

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

// Bestehende Datenbanken um später hinzugekommene Spalten ergänzen.
for (const table of ["Einsatz", "Uebung"]) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();

  if (!columns.some((column) => column.name === "hintergrund")) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN hintergrund TEXT`);
  }
}

// Galerien haben kein Datum mehr.
if (db.prepare("PRAGMA table_info(Galerie)").all().some((column) => column.name === "datum")) {
  db.exec("ALTER TABLE Galerie DROP COLUMN datum");
}

const existingUserCount = db.prepare("SELECT COUNT(*) AS count FROM User").get().count;

if (existingUserCount === 0 && !defaultAdminPassword) {
  console.warn("Kein Admin angelegt: Bitte ADMIN_PASSWORD setzen und erneut ausführen.");
} else if (existingUserCount === 0) {
  db.prepare(
    `
      INSERT INTO User (username, passwordHash, role)
      VALUES (?, ?, 'ADMIN')
    `
  ).run(defaultAdminUsername, hashPassword(defaultAdminPassword));
}

db.close();
