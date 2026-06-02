const { pool } = require("../config/database");

const cache = new Map();

async function getTableColumns(table) {
  if (cache.has(table)) return cache.get(table);
  const [rows] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
    [table]
  );
  const cols = new Set(rows.map((r) => r.COLUMN_NAME));
  cache.set(table, cols);
  return cols;
}

function invalidateTableCache(table) {
  if (table) cache.delete(table);
  else cache.clear();
}

async function columnExists(table, column) {
  const cols = await getTableColumns(table);
  return cols.has(column);
}

function careerSkillsOrderBy(cols) {
  return cols.has("priority") ? "priority" : "skill_name";
}

function buildCoursesSelect(cols, alias = "c") {
  const a = alias;
  const fields = [];
  if (cols.has("id")) fields.push(`${a}.id`);
  fields.push(`${a}.course_name`, `${a}.skill_name`);
  if (cols.has("provider")) fields.push(`${a}.provider`);
  if (cols.has("url")) fields.push(`${a}.url`);
  if (cols.has("duration_hours")) fields.push(`${a}.duration_hours`);
  if (cols.has("difficulty")) fields.push(`${a}.difficulty`);
  if (cols.has("sort_order")) fields.push(`${a}.sort_order`);
  return fields.join(", ");
}

function buildCoursesOrderBy(cols, alias = "c") {
  const a = alias;
  const parts = [];
  if (cols.has("sort_order")) parts.push(`${a}.sort_order`);
  if (cols.has("difficulty")) parts.push(`${a}.difficulty`);
  parts.push(`${a}.course_name`);
  return parts.join(", ");
}

function courseRowId(course, index) {
  return course.id ?? index;
}

module.exports = {
  getTableColumns,
  invalidateTableCache,
  columnExists,
  careerSkillsOrderBy,
  buildCoursesSelect,
  buildCoursesOrderBy,
  courseRowId,
};
