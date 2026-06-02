const { query } = require("../config/database");
const { matchSkills, estimateResumeScore } = require("../utils/skills");
const { getTableColumns, careerSkillsOrderBy } = require("../utils/schema");
const { scoreResumeText, scoreResumeWithoutText } = require("./resumeController");
const { demo } = require("../utils/queryWithDemo");

async function analyzeGap(req, res) {
  const { career, skills, resumeText, resumeFileName, resumeScore: clientResumeScore } = req.body;

  if (!career?.trim()) {
    return res.status(400).json({ error: "Target career is required" });
  }

  const skillList = Array.isArray(skills)
    ? skills
    : String(skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  let required;
  try {
    const csCols = await getTableColumns("career_skills");
    const orderBy = careerSkillsOrderBy(csCols);
    const requiredRows = await query(
      `SELECT skill_name FROM career_skills WHERE career_name = ? ORDER BY ${orderBy}`,
      [career.trim()]
    );
    required = requiredRows.map((r) => r.skill_name);
  } catch (err) {
    if (!demo.isDbUnavailable(err)) throw err;
    required = demo.getSkillNames(career.trim());
  }

  if (required.length === 0) {
    return res.status(404).json({
      error: `No skill profile found for career: ${career}`,
    });
  }
  const { matched, missing, readinessPercent, total } = matchSkills(
    skillList,
    required
  );

  let resumeScore = estimateResumeScore(readinessPercent);
  let resumeBreakdown = null;
  let scoringMethod = "estimated_from_skills";

  const fromResume = scoreResumeText(resumeText, required, skillList);
  if (fromResume) {
    resumeScore = fromResume.score;
    resumeBreakdown = fromResume.breakdown;
    scoringMethod = fromResume.method;
  } else if (resumeFileName) {
    const noText = scoreResumeWithoutText({
      fileName: resumeFileName,
      required,
      userSkills: skillList,
    });
    resumeScore = noText.score;
    resumeBreakdown = noText.breakdown;
    scoringMethod = noText.method;
  } else if (typeof clientResumeScore === "number") {
    resumeScore = clientResumeScore;
  }

  const result = {
    career: career.trim(),
    required,
    userSkills: skillList,
    matched,
    missing,
    readinessPercent,
    readinessExplanation:
      `Based on skills you listed: ${matched.length} of ${total} required skills for ${career.trim()} match (${readinessPercent}%). This is not from mock interview.`,
    resumeScore,
    resumeBreakdown,
    scoringMethod,
    resumeFileName: resumeFileName || null,
    summary: {
      totalRequired: total,
      matchedCount: matched.length,
      missingCount: missing.length,
    },
  };

  if (req.user?.id && typeof req.user.id === "number") {
    try {
      await query(
        `INSERT INTO gap_analyses (user_id, career_name, skills_input, result, readiness_percent)
         VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.id,
          career.trim(),
          JSON.stringify(skillList),
          JSON.stringify(result),
          readinessPercent,
        ]
      );
    } catch {
      /* optional table */
    }

    try {
      await query(
        `INSERT INTO user_profiles (user_id, target_career, skills_cache)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE target_career = VALUES(target_career), skills_cache = VALUES(skills_cache)`,
        [req.user.id, career.trim(), JSON.stringify(skillList)]
      );
    } catch {
      /* optional table */
    }
  }

  res.json(result);
}

async function legacyGap(req, res) {
  req.body = {
    career: req.body.career,
    skills: req.body.skills,
  };
  const requiredRows = await query(
    "SELECT skill_name FROM career_skills WHERE career_name = ?",
    [req.body.career]
  );
  const required = requiredRows.map((r) => r.skill_name);
  const userSkills = Array.isArray(req.body.skills) ? req.body.skills : [];
  const { missing } = matchSkills(userSkills, required);
  res.json(missing);
}

async function getHistory(req, res) {
  try {
    const rows = await query(
      `SELECT id, career_name, readiness_percent, result, created_at
       FROM gap_analyses WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 20`,
      [req.user.id]
    );
    const parsed = rows.map((r) => {
      let result = null;
      try {
        result = typeof r.result === "string" ? JSON.parse(r.result) : r.result;
      } catch {
        result = null;
      }
      return {
        id: r.id,
        career_name: r.career_name,
        readiness_percent: r.readiness_percent,
        created_at: r.created_at,
        missingCount: result?.missing?.length ?? null,
        resumeScore: result?.resumeScore ?? null,
      };
    });
    return res.json(parsed);
  } catch {
    return res.json([]);
  }
}

module.exports = { analyzeGap, legacyGap, getHistory };
