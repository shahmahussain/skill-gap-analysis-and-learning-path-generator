const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "skill",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function query(sql, params = []) {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (err) {
    if (
      err.code === "ECONNREFUSED" ||
      err.code === "ER_BAD_DB_ERROR" ||
      err.code === "ENOTFOUND"
    ) {
      const e = new Error(
        "MySQL is not running or database 'skill' missing. Start MySQL (XAMPP) and run database/schema.sql"
      );
      e.status = 503;
      throw e;
    }
    throw err;
  }
}

module.exports = { pool, query };
