const bcrypt = require("bcryptjs");
const { query } = require("../config/database");
const { getTableColumns } = require("../utils/schema");
const { getUserColumns } = require("../config/migrateUsers");

async function ensureProfileRow(userId) {
  const cols = await getTableColumns("user_profiles");
  if (!cols.size) return;
  try {
    await query("INSERT IGNORE INTO user_profiles (user_id) VALUES (?)", [userId]);
  } catch {
    /* table may not exist */
  }
}

async function getProfile(req, res) {
  const userCols = await getUserColumns();
  const selectUser = ["id", "username"];
  if (userCols.has("email")) selectUser.push("email");
  if (userCols.has("role")) selectUser.push("role");
  if (userCols.has("created_at")) selectUser.push("created_at");

  const users = await query(
    `SELECT ${selectUser.join(", ")} FROM users WHERE id = ?`,
    [req.user.id]
  );
  if (users.length === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  let profile = {};
  try {
    const profileCols = await getTableColumns("user_profiles");
    if (profileCols.size) {
      const rows = await query("SELECT * FROM user_profiles WHERE user_id = ?", [
        req.user.id,
      ]);
      profile = rows[0] || {};
    }
  } catch {
    profile = {};
  }

  const localAvatar = null;

  res.json({
    ...users[0],
    profile_image: profile.profile_image || localAvatar,
    bio: profile.bio || "",
    target_career: profile.target_career || "",
    target_date: profile.target_date || null,
    resume_filename: profile.resume_filename || "",
    resume_score: profile.resume_score ?? null,
    interview_score: profile.interview_score ?? null,
  });
}

async function updateProfile(req, res) {
  const { username, email, bio, target_career, profileImage, target_date } = req.body;
  const userCols = await getUserColumns();

  if (username?.trim()) {
    const taken = await query(
      "SELECT id FROM users WHERE username = ? AND id != ?",
      [username.trim(), req.user.id]
    );
    if (taken.length > 0) {
      return res.status(409).json({ error: "Username already taken" });
    }
    await query("UPDATE users SET username = ? WHERE id = ?", [
      username.trim(),
      req.user.id,
    ]);
  }

  if (email !== undefined && userCols.has("email")) {
    await query("UPDATE users SET email = ? WHERE id = ?", [
      email?.trim() || null,
      req.user.id,
    ]);
  }

  try {
    const profileCols = await getTableColumns("user_profiles");
    if (profileCols.size) {
      await ensureProfileRow(req.user.id);
      const updates = [];
      const values = [];
      if (bio !== undefined && profileCols.has("bio")) {
        updates.push("bio = ?");
        values.push(bio);
      }
      if (target_career !== undefined && profileCols.has("target_career")) {
        updates.push("target_career = ?");
        values.push(target_career);
      }
      if (target_date !== undefined && profileCols.has("target_date")) {
        updates.push("target_date = ?");
        values.push(target_date);
      }
      if (profileImage && profileCols.has("profile_image")) {
        updates.push("profile_image = ?");
        values.push(profileImage);
      }
      if (updates.length) {
        values.push(req.user.id);
        await query(
          `UPDATE user_profiles SET ${updates.join(", ")} WHERE user_id = ?`,
          values
        );
      }
      if (target_date !== undefined) {
        try {
          const { syncDeadlineNotifications } = require("./notificationController");
          await syncDeadlineNotifications(req.user.id);
        } catch {
          /* optional */
        }
      }
    }
  } catch {
    /* optional table */
  }

  return getProfile(req, res);
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({
      error: "Current password and new password (min 6 chars) required",
    });
  }

  const userCols = await getUserColumns();
  const selectCols = ["id"];
  if (userCols.has("password_hash")) selectCols.push("password_hash");
  if (userCols.has("password")) selectCols.push("password");

  const users = await query(
    `SELECT ${selectCols.join(", ")} FROM users WHERE id = ?`,
    [req.user.id]
  );
  if (users.length === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  const user = users[0];
  let valid = false;
  if (user.password_hash) {
    valid = await bcrypt.compare(currentPassword, user.password_hash);
  } else if (user.password) {
    valid =
      user.password.startsWith("$2")
        ? await bcrypt.compare(currentPassword, user.password)
        : currentPassword === user.password;
  }

  if (!valid) {
    return res.status(401).json({ error: "Current password is incorrect" });
  }

  const hash = await bcrypt.hash(newPassword, 10);
  if (userCols.has("password_hash")) {
    await query("UPDATE users SET password_hash = ? WHERE id = ?", [
      hash,
      req.user.id,
    ]);
  } else if (userCols.has("password")) {
    await query("UPDATE users SET password = ? WHERE id = ?", [hash, req.user.id]);
  }

  res.json({ message: "Password updated successfully" });
}

async function saveInterviewScore(req, res) {
  const { score } = req.body;
  if (typeof score !== "number") {
    return res.status(400).json({ error: "score required" });
  }
  try {
    const profileCols = await getTableColumns("user_profiles");
    if (profileCols.has("interview_score")) {
      await ensureProfileRow(req.user.id);
      await query(
        `INSERT INTO user_profiles (user_id, interview_score) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE interview_score = VALUES(interview_score)`,
        [req.user.id, score]
      );
    }
  } catch {
    /* optional */
  }
  res.json({ interview_score: score });
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  saveInterviewScore,
};
