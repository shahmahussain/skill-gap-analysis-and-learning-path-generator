const { buildQuiz } = require("../data/skillQuiz");

async function getQuiz(req, res) {
  const skillsParam = req.query.skills;
  const count = Math.min(parseInt(req.query.count, 10) || 10, 15);

  const skills = skillsParam
    ? String(skillsParam)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  if (skills.length === 0) {
    return res.status(400).json({ error: "skills query required (comma-separated)" });
  }

  const questions = buildQuiz(skills, count).map(({ correctIndex, ...safe }) => safe);
  res.json({ count: questions.length, questions });
}

module.exports = { getQuiz };
