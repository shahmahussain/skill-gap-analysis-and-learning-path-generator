const { query } = require("../config/database");
const { getTableColumns } = require("../utils/schema");
const { matchSkills } = require("../utils/skills");

function scoreResumeText(resumeText, requiredSkills = [], userSkills = []) {
  if (!resumeText || !resumeText.trim()) return null;

  const text = resumeText.toLowerCase();
  const allSkills = [...new Set([...requiredSkills, ...userSkills])];
  let hits = 0;

  for (const skill of allSkills) {
    const s = String(skill).trim().toLowerCase();
    if (s.length > 1 && text.includes(s)) hits++;
  }

  const keywordScore = allSkills.length
    ? Math.round((hits / allSkills.length) * 70)
    : 30;
  const lengthBonus = Math.min(20, Math.floor(resumeText.length / 500));
  const structureBonus = /\b(project|experience|education|skills)\b/i.test(resumeText) ? 10 : 0;
  const score = Math.min(100, keywordScore + lengthBonus + structureBonus);

  return {
    score,
    breakdown: {
      keywordMatch: keywordScore,
      contentLength: lengthBonus,
      sectionsDetected: structureBonus,
      skillsFound: hits,
      skillsChecked: allSkills.length,
    },
    method: "txt_keyword_scan",
  };
}

function scoreResumeWithoutText({ fileName, required = [], userSkills = [] }) {
  const ext = (fileName || "").split(".").pop()?.toLowerCase() || "";
  const skillMatch = matchSkills(userSkills, required);

  const uploadBase = 20;
  const skillsAlignment = Math.round(skillMatch.readinessPercent * 0.55);
  let formatScore = 8;
  if (ext === "pdf" || ext === "doc" || ext === "docx") formatScore = 12;
  else if (ext === "txt") formatScore = 5;

  const score = Math.min(100, uploadBase + skillsAlignment + formatScore);

  return {
    score,
    breakdown: {
      uploadRecorded: uploadBase,
      skillsVsCareer: skillsAlignment,
      fileFormat: formatScore,
      matchedSkills: skillMatch.matched.length,
      requiredSkills: skillMatch.total,
    },
    method: "criteria_based_no_text",
    tip:
      "Upload a .txt resume for full keyword analysis. Current score uses your listed skills vs career requirements.",
  };
}

async function analyzeResume(req, res) {
  const { career, skills, resumeText, fileName } = req.body;
  const userSkills = Array.isArray(skills)
    ? skills
    : String(skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  let required = [];
  if (career) {
    const rows = await query(
      "SELECT skill_name FROM career_skills WHERE career_name = ?",
      [career.trim()]
    );
    required = rows.map((r) => r.skill_name);
  }

  let result;
  const fromText = scoreResumeText(resumeText, required, userSkills);
  if (fromText) {
    result = fromText;
  } else if (fileName) {
    result = scoreResumeWithoutText({ fileName, required, userSkills });
  } else {
    return res.status(400).json({ error: "Upload a resume or paste resume text" });
  }

  const matchedInResume = [...required, ...userSkills].filter((s) =>
    resumeText?.toLowerCase().includes(String(s).toLowerCase())
  );

  if (req.user?.id && typeof req.user.id === "number") {
    try {
      const cols = await getTableColumns("user_profiles");
      if (cols.has("resume_score")) {
        await query(
          `INSERT INTO user_profiles (user_id, resume_filename, resume_score, target_career)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE resume_filename = VALUES(resume_filename),
             resume_score = VALUES(resume_score),
             target_career = COALESCE(VALUES(target_career), target_career)`,
          [req.user.id, fileName || "resume", result.score, career || null]
        );
      }
    } catch {
      /* optional */
    }
  }

  res.json({
    resumeScore: result.score,
    fileName: fileName || null,
    matchedKeywords: matchedInResume,
    breakdown: result.breakdown,
    scoringMethod: result.method,
    tip: result.tip || (result.score >= 75
      ? "Strong alignment with your target role."
      : "Add role-specific skills and project keywords to improve your score."),
  });
}

module.exports = { analyzeResume, scoreResumeText, scoreResumeWithoutText };
