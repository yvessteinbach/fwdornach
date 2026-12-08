const Database = require("better-sqlite3");
const crypto = require("crypto");
const path = require("path");

const dbPath = path.join(__dirname, "dev.db");
const db = new Database(dbPath);
const defaultAdminUsername = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
const defaultAdminPassword = process.env.ADMIN_PASSWORD;

// Abbrechen, bevor irgendwelche Daten gelöscht werden.
if (!defaultAdminPassword) {
  console.error("Bitte die Umgebungsvariable ADMIN_PASSWORD setzen.");
  process.exit(1);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${hash}`;
}

const einsaetze = [
  {
    einsatznummer: "2026-041",
    einsatzart: "Gebäudebrand",
    einsatzort: "Dornach",
    datum: "2026-05-14",
    uhrzeit: "18:42",
    einsatztrupp: "AdF Dornach 1",
    imageUrl: "mock-image-einsatz-1",
  },
  {
    einsatznummer: "2026-052",
    einsatzart: "Technische Hilfeleistung",
    einsatzort: "Seewen",
    datum: "2026-05-28",
    uhrzeit: "07:15",
    einsatztrupp: "Pikett Nord",
    imageUrl: "mock-image-einsatz-2",
  },
  {
    einsatznummer: "2026-067",
    einsatzart: "Wald- und Flurbrand",
    einsatzort: "Gempen",
    datum: "2026-06-09",
    uhrzeit: "13:05",
    einsatztrupp: "TLF Gruppe",
    imageUrl: "mock-image-einsatz-3",
  },
];

const uebungen = [
  {
    impressionenText: "Atemschutz Einsatztraining",
    datum: "2026-04-11",
    imageUrl: "mock-image-uebung-1",
  },
  {
    impressionenText: "Verkehrsunfall Szenario",
    datum: "2026-05-06",
    imageUrl: "mock-image-uebung-2",
  },
  {
    impressionenText: "Leitungsbau und Wasserbezug",
    datum: "2026-06-18",
    imageUrl: "mock-image-uebung-3",
  },
];

async function main() {
  db.prepare("DELETE FROM Einsatz").run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name = ?").run("Einsatz");
  db.prepare("DELETE FROM Uebung").run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name = ?").run("Uebung");
  db.prepare("DELETE FROM Session").run();
  db.prepare("DELETE FROM User").run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name = ?").run("User");

  const insertEinsatz = db.prepare(`
    INSERT INTO Einsatz (
      einsatznummer,
      einsatzart,
      einsatzort,
      datum,
      uhrzeit,
      einsatztrupp,
      imageUrl
    ) VALUES (
      @einsatznummer,
      @einsatzart,
      @einsatzort,
      @datum,
      @uhrzeit,
      @einsatztrupp,
      @imageUrl
    )
  `);

  const insertUebung = db.prepare(`
    INSERT INTO Uebung (
      impressionenText,
      datum,
      imageUrl
    ) VALUES (
      @impressionenText,
      @datum,
      @imageUrl
    )
  `);

  const insertMany = db.transaction(() => {
    for (const einsatz of einsaetze) {
      insertEinsatz.run(einsatz);
    }

    for (const uebung of uebungen) {
      insertUebung.run(uebung);
    }

    db.prepare(
      `
        INSERT INTO User (username, passwordHash, role)
        VALUES (?, ?, 'ADMIN')
      `
    ).run(defaultAdminUsername, hashPassword(defaultAdminPassword));
  });

  insertMany();
}

main()
  .then(async () => {
    db.close();
  })
  .catch(async (error) => {
    console.error(error);
    db.close();
    process.exit(1);
  });
