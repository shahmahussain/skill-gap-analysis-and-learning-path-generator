const { query } = require("../config/database");

async function getLeaderboard(req, res) {
  try {
    const rows = await query(`
      SELECT 
        u.username, 
        p.profile_image,
        COALESCE(SUM(CASE WHEN up.completed = 1 THEN 50 ELSE 0 END), 0) AS course_xp,
        COALESCE(MAX(CASE WHEN p.interview_score > 0 THEN p.interview_score ELSE 0 END), 0) AS interview_xp,
        (
          COALESCE(SUM(CASE WHEN up.completed = 1 THEN 50 ELSE 0 END), 0)
          + COALESCE(MAX(CASE WHEN p.interview_score > 0 THEN p.interview_score ELSE 0 END), 0)
        ) AS xp
      FROM users u
      LEFT JOIN user_profiles p ON u.id = p.user_id
      LEFT JOIN user_progress up ON u.id = up.user_id
      GROUP BY u.id, u.username, p.profile_image
      HAVING xp > 0
      ORDER BY xp DESC
      LIMIT 10
    `);
    
    const rankedRows = rows.map((r, i) => ({ ...r, rank: i + 1 }));
    res.json(rankedRows);

  } catch (error) {
    console.error("Leaderboard error:", error.message);
    try {
      const rows = await query(`
        SELECT u.username, p.profile_image, COALESCE(MAX(p.interview_score), 0) AS xp
        FROM users u
        LEFT JOIN user_profiles p ON u.id = p.user_id
        GROUP BY u.id, u.username, p.profile_image
        ORDER BY xp DESC
        LIMIT 10
      `);
      return res.json(rows.map((r, i) => ({ ...r, rank: i + 1 })));
    } catch {
      return res.json([]);
    }
  }
}

module.exports = { getLeaderboard };
