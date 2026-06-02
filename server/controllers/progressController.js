const { query } = require("../config/database");

async function getProgress(req, res) {
  const rows = await query(
    `SELECT up.course_id, up.completed, c.course_name, c.skill_name
     FROM user_progress up
     JOIN courses c ON c.id = up.course_id
     WHERE up.user_id = ?`,
    [req.user.id]
  );
  res.json(rows);
}

async function resolveCourseId({ courseId, courseKey, courseName, skillName }) {
  if (courseId) return courseId;

  let name = courseName;
  let skill = skillName;
  if (courseKey && courseKey.includes("|||")) {
    [name, skill] = courseKey.split("|||");
  }
  if (!name || !skill) return null;

  const rows = await query(
    "SELECT id FROM courses WHERE course_name = ? AND skill_name = ? LIMIT 1",
    [name.trim(), skill.trim()]
  );
  return rows[0]?.id ?? null;
}

async function toggleProgress(req, res) {
  const { courseId, courseKey, courseName, skillName, completed } = req.body;

  const id = await resolveCourseId({ courseId, courseKey, courseName, skillName });

  if (!id) {
    return res.json({
      courseId: null,
      completed: !!completed,
      synced: false,
      message: "Progress saved locally; course not found in database catalog.",
    });
  }

  await query(
    `INSERT INTO user_progress (user_id, course_id, completed)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE completed = VALUES(completed)`,
    [req.user.id, id, completed ? 1 : 0]
  );

  res.json({ courseId: id, completed: !!completed, synced: true });
}

const { gradeQuiz } = require("../data/skillQuiz");

async function verifyCourseQuiz(req, res) {
  const { skillName, answers, courseId, courseKey, courseName } = req.body;

  if (!skillName?.trim()) {
    return res.status(400).json({ error: "skillName required" });
  }
  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ error: "answers required" });
  }

  const grade = gradeQuiz(skillName.trim(), answers, 3);

  if (!grade.passed) {
    return res.json({
      passed: false,
      score: grade.percent,
      correct: grade.correct,
      total: grade.total,
      message: grade.message,
      breakdown: grade.breakdown,
    });
  }

  const id = await resolveCourseId({
    courseId,
    courseKey,
    courseName,
    skillName: skillName.trim(),
  });

  if (id) {
    await query(
      `INSERT INTO user_progress (user_id, course_id, completed)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE completed = 1`,
      [req.user.id, id]
    );
  }

  res.json({
    passed: true,
    score: grade.percent,
    correct: grade.correct,
    total: grade.total,
    message: grade.message,
    courseId: id,
    synced: !!id,
    verifiedBy: "ai_skill_quiz",
  });
}

module.exports = { getProgress, toggleProgress, verifyCourseQuiz };
