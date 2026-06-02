const { query } = require("../config/database");
const { getTableColumns } = require("../utils/schema");

async function ensureNotificationsTable() {
  const [tables] = await require("../config/database").pool.execute(
    `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_notifications'`
  );
  if (tables.length > 0) return;
  await require("../config/database").pool.execute(`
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
}

async function getIncompleteCourseCount(userId, career) {
  if (!career) return 0;
  try {
    const rows = await query(
      `SELECT COUNT(*) AS total FROM courses c
       WHERE c.skill_name IN (
         SELECT skill_name FROM career_skills WHERE career_name = ?
       )
       AND c.id NOT IN (
         SELECT course_id FROM user_progress WHERE user_id = ? AND completed = 1
       )`,
      [career, userId]
    );
    return rows[0]?.total || 0;
  } catch {
    return 0;
  }
}

async function syncDeadlineNotifications(userId) {
  await ensureNotificationsTable();
  const profileCols = await getTableColumns("user_profiles");
  if (!profileCols.has("target_date")) return;

  let profile = {};
  try {
    const rows = await query(
      "SELECT target_date, target_career FROM user_profiles WHERE user_id = ?",
      [userId]
    );
    profile = rows[0] || {};
  } catch {
    return;
  }

  const targetDate = profile.target_date;
  if (!targetDate) return;

  const deadline = new Date(targetDate);
  deadline.setHours(23, 59, 59, 999);
  const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
  const career = profile.target_career || "your career";
  const remaining = await getIncompleteCourseCount(userId, profile.target_career);

  const candidates = [];

  if (daysLeft < 0) {
    candidates.push({
      type: "deadline_overdue",
      title: "Target date passed",
      message: `Your target completion date was ${new Date(targetDate).toLocaleDateString()}. You still have ${remaining} course(s) to finish for ${career}. Update your date or keep learning.`,
    });
  } else if (daysLeft === 0) {
    candidates.push({
      type: "deadline_today",
      title: "Deadline is today",
      message: `Today is your target date for ${career}. ${remaining} course(s) remaining — open your Study Planner to catch up.`,
    });
  } else if (daysLeft <= 3) {
    candidates.push({
      type: "deadline_urgent",
      title: `${daysLeft} day(s) until your target date`,
      message: `Only ${daysLeft} day(s) left for ${career}. ${remaining} course(s) still open. Complete about ${(remaining / Math.max(daysLeft, 1)).toFixed(1)} per day.`,
    });
  } else if (daysLeft <= 7) {
    candidates.push({
      type: "deadline_week",
      title: "One week to your target date",
      message: `Your goal for ${career} is in ${daysLeft} days. ${remaining} course(s) left — check your weekly Study Planner.`,
    });
  } else if (daysLeft <= 14) {
    candidates.push({
      type: "deadline_reminder",
      title: "Upcoming learning goal",
      message: `${daysLeft} days until your target date for ${career}. Stay on track with your personalized planner.`,
    });
  }

  for (const n of candidates) {
    const dup = await query(
      `SELECT id FROM user_notifications
       WHERE user_id = ? AND type = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 DAY)`,
      [userId, n.type]
    );
    if (dup.length > 0) continue;
    await query(
      `INSERT INTO user_notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)`,
      [userId, n.type, n.title, n.message]
    );
  }
}

async function getNotifications(req, res) {
  await syncDeadlineNotifications(req.user.id);
  try {
    const rows = await query(
      `SELECT id, type, title, message, is_read, created_at
       FROM user_notifications WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 30`,
      [req.user.id]
    );
    const unread = rows.filter((r) => !r.is_read).length;
    res.json({ notifications: rows, unreadCount: unread });
  } catch {
    res.json({ notifications: [], unreadCount: 0 });
  }
}

async function markRead(req, res) {
  const { id, all } = req.body;
  try {
    if (all) {
      await query(
        "UPDATE user_notifications SET is_read = 1 WHERE user_id = ?",
        [req.user.id]
      );
    } else if (id) {
      await query(
        "UPDATE user_notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
        [id, req.user.id]
      );
    }
    res.json({ ok: true });
  } catch {
    res.json({ ok: true });
  }
}

module.exports = { getNotifications, markRead, syncDeadlineNotifications };
