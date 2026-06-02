const { pool } = require("./database");

async function columnExists(table, column) {
  const [rows] = await pool.execute(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return rows.length > 0;
}

async function addColumnIfMissing(table, column, definition) {
  if (await columnExists(table, column)) return false;
  await pool.execute(`ALTER TABLE \`${table}\` ADD COLUMN ${definition}`);
  invalidateUserColumnsCache();
  console.log(`Migrated: added users.${column}`);
  return true;
}

async function migrateUsersTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`
    );
    if (tables.length === 0) {
      await pool.execute(`
        CREATE TABLE users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(80) NOT NULL UNIQUE,
          email VARCHAR(120) UNIQUE,
          password VARCHAR(255),
          password_hash VARCHAR(255),
          role ENUM('user', 'admin') DEFAULT 'user',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log("Created users table");
      return;
    }

    if (!(await columnExists("users", "id"))) {
      try {
        await pool.execute(
          "ALTER TABLE `users` ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY FIRST"
        );
        console.log("Migrated: added users.id");
        columnsCache = null;
      } catch (err) {
        console.warn("Could not add users.id:", err.message);
      }
    }

    await addColumnIfMissing("users", "email", "email VARCHAR(120) NULL");
    await addColumnIfMissing("users", "password_hash", "password_hash VARCHAR(255) NULL");
    await addColumnIfMissing("users", "role", "role ENUM('user', 'admin') DEFAULT 'user'");
    await addColumnIfMissing(
      "users",
      "created_at",
      "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
    );

    const hasPassword = await columnExists("users", "password");
    const hasHash = await columnExists("users", "password_hash");

    if (hasPassword && hasHash) {
      const [rows] = await pool.execute(
        "SELECT id, password FROM users WHERE password_hash IS NULL AND password IS NOT NULL AND password != ''"
      );
      const bcrypt = require("bcryptjs");
      for (const row of rows) {
        const hash = await bcrypt.hash(row.password, 10);
        await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [
          hash,
          row.id,
        ]);
      }
      if (rows.length > 0) {
        console.log(`Migrated ${rows.length} user password(s) to password_hash`);
      }
    }

    invalidateUserColumnsCache();
  } catch (err) {
    console.warn("User table migration skipped:", err.message);
  }
}

let columnsCache = null;

async function getUserColumns() {
  if (columnsCache) return columnsCache;
  const [rows] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`
  );
  columnsCache = new Set(rows.map((r) => r.COLUMN_NAME));
  return columnsCache;
}

function invalidateUserColumnsCache() {
  columnsCache = null;
}

module.exports = {
  migrateUsersTable,
  getUserColumns,
  invalidateUserColumnsCache,
  columnExists,
};
