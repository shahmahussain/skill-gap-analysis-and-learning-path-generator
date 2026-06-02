const { pool } = require("./database");
const { invalidateTableCache } = require("../utils/schema");
const { migrateUsersTable } = require("./migrateUsers");

async function addColumnIfMissing(table, column, definition) {
  const [rows] = await pool.execute(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  if (rows.length > 0) return false;
  await pool.execute(`ALTER TABLE \`${table}\` ADD COLUMN ${definition}`);
  invalidateTableCache(table);
  console.log(`Migrated: added ${table}.${column}`);
  return true;
}

async function migrateCareerSkillsTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'career_skills'`
    );
    if (tables.length === 0) return;

    await addColumnIfMissing("career_skills", "priority", "priority INT DEFAULT 1");
    await addColumnIfMissing("career_skills", "id", "id INT AUTO_INCREMENT PRIMARY KEY FIRST");
  } catch (err) {
    console.warn("career_skills migration skipped:", err.message);
  }
}

async function migrateCoursesTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses'`
    );
    if (tables.length === 0) return;

    await addColumnIfMissing("courses", "id", "id INT AUTO_INCREMENT PRIMARY KEY FIRST");
    await addColumnIfMissing("courses", "provider", "provider VARCHAR(120) DEFAULT 'SkillPath'");
    await addColumnIfMissing("courses", "url", "url VARCHAR(500) NULL");
    await addColumnIfMissing("courses", "duration_hours", "duration_hours INT DEFAULT 4");
    await addColumnIfMissing(
      "courses",
      "difficulty",
      "difficulty VARCHAR(20) DEFAULT 'beginner'"
    );
    await addColumnIfMissing("courses", "sort_order", "sort_order INT DEFAULT 0");
  } catch (err) {
    console.warn("courses migration skipped:", err.message);
  }
}

async function migrateUserProfilesTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_profiles'`
    );
    if (tables.length === 0) {
      await pool.execute(`
        CREATE TABLE user_profiles (
          user_id INT PRIMARY KEY,
          target_career VARCHAR(120),
          bio TEXT,
          profile_image LONGTEXT,
          resume_filename VARCHAR(255),
          resume_score INT,
          interview_score INT,
          skills_cache JSON,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      console.log("Created user_profiles table");
      invalidateTableCache("user_profiles");
      return;
    }
    await addColumnIfMissing("user_profiles", "profile_image", "profile_image LONGTEXT NULL");
    await addColumnIfMissing("user_profiles", "resume_filename", "resume_filename VARCHAR(255) NULL");
    await addColumnIfMissing("user_profiles", "resume_score", "resume_score INT NULL");
    await addColumnIfMissing("user_profiles", "interview_score", "interview_score INT NULL");
    await addColumnIfMissing("user_profiles", "bio", "bio TEXT NULL");
    await addColumnIfMissing("user_profiles", "target_career", "target_career VARCHAR(120) NULL");
    await addColumnIfMissing("user_profiles", "target_date", "target_date DATE NULL");
    await addColumnIfMissing("user_profiles", "planner_json", "planner_json JSON NULL");
  } catch (err) {
    console.warn("user_profiles migration skipped:", err.message);
  }
}

async function migrateUserProgressTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_progress'`
    );
    if (tables.length > 0) return;
    await pool.execute(`
      CREATE TABLE user_progress (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        course_id INT NOT NULL,
        completed TINYINT(1) DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_course (user_id, course_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log("Created user_progress table");
    invalidateTableCache("user_progress");
  } catch (err) {
    console.warn("user_progress migration skipped:", err.message);
  }
}

async function migrateGapAnalysesTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'gap_analyses'`
    );
    if (tables.length > 0) return;
    await pool.execute(`
      CREATE TABLE gap_analyses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        career_name VARCHAR(120) NOT NULL,
        skills_input JSON NOT NULL,
        result JSON NOT NULL,
        readiness_percent INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);
    console.log("Created gap_analyses table");
  } catch (err) {
    console.warn("gap_analyses migration skipped:", err.message);
  }
}

async function migrateNotificationsTable() {
  try {
    const [tables] = await pool.execute(
      `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_notifications'`
    );
    if (tables.length > 0) return;
    await pool.execute(`
      CREATE TABLE user_notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        is_read TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_unread (user_id, is_read)
      )
    `);
    console.log("Created user_notifications table");
  } catch (err) {
    console.warn("user_notifications migration skipped:", err.message);
  }
}

async function migrateAll() {
  await migrateUsersTable();
  await migrateCareerSkillsTable();
  await migrateCoursesTable();
  await migrateUserProfilesTable();
  await migrateUserProgressTable();
  await migrateGapAnalysesTable();
  await migrateNotificationsTable();
  invalidateTableCache();
}

module.exports = { migrateAll, migrateCareerSkillsTable };
