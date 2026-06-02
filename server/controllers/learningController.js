const { query } = require("../config/database");
const {
  getTableColumns,
  careerSkillsOrderBy,
  buildCoursesSelect,
  buildCoursesOrderBy,
  courseRowId,
} = require("../utils/schema");
const geminiService = require("../services/geminiService");
const { getStudyTips } = require("../data/studyTips");
const { demo } = require("../utils/queryWithDemo");

function cleanSkillName(name) {
  const s = String(name ?? "").trim();
  if (!s || s.length < 2) return "";
  if (/^(nothing|null|undefined|n\/a|none)$/i.test(s)) return "";
  return s;
}

function normalizeCourseRows(courses, completedIds) {
  return courses.map((c, index) => {
    const id = courseRowId(c, index);
    const courseKey = `${c.course_name}|||${c.skill_name}`;
    return {
      ...c,
      id,
      courseKey,
      provider: c.provider ?? "SkillPath",
      duration_hours: c.duration_hours ?? 4,
      difficulty: c.difficulty ?? "beginner",
      completed:
        completedIds.includes(c.id) ||
        completedIds.includes(id) ||
        completedIds.includes(courseKey),
    };
  });
}

async function getLearningPath(req, res) {
  const career = req.query.career || req.params.career;

  if (!career) {
    return res.status(400).json({ error: "career is required" });
  }

  let courses;
  let skills;
  let demoMode = false;

  try {
    const courseCols = await getTableColumns("courses");
    const csCols = await getTableColumns("career_skills");
    const orderBy = careerSkillsOrderBy(csCols);
    const courseSelect = buildCoursesSelect(courseCols);
    const courseOrder = buildCoursesOrderBy(courseCols);

    courses = await query(
      `SELECT ${courseSelect}
       FROM courses c
       WHERE c.skill_name IN (
         SELECT skill_name FROM career_skills WHERE career_name = ?
       )
       ORDER BY ${courseOrder}`,
      [career]
    );

    const skillSelect = csCols.has("priority")
      ? "skill_name, priority"
      : "skill_name";
    const rawSkills = await query(
      `SELECT ${skillSelect} FROM career_skills WHERE career_name = ? ORDER BY ${orderBy}`,
      [career]
    );

    const skillsMap = new Map();
    rawSkills.forEach((s) => {
      if (!skillsMap.has(s.skill_name)) skillsMap.set(s.skill_name, s);
    });
    skills = Array.from(skillsMap.values()).filter((s) => cleanSkillName(s.skill_name));
  } catch (err) {
    if (!demo.isDbUnavailable(err)) throw err;
    demoMode = true;
    const names = demo.getSkillNames(career);
    if (!names.length) {
      return res.status(404).json({ error: `No learning path for career: ${career}` });
    }
    courses = demo.getCoursesForCareer(career);
    skills = names.map((skill_name, i) => ({ skill_name, priority: i + 1 }));
  }

  const bySkill = {};

  let completedIds = [];
  if (req.user?.id && typeof req.user.id === "number") {
    try {
      const progress = await query(
        `SELECT course_id FROM user_progress
         WHERE user_id = ? AND completed = 1`,
        [req.user.id]
      );
      completedIds = progress.map((p) => p.course_id);
    } catch {
      /* optional table */
    }
  }

  const normalizedCourses = normalizeCourseRows(courses, completedIds);

  for (const skill of skills) {
    const name = cleanSkillName(skill.skill_name);
    if (!name) continue;
    const list = normalizedCourses.filter((c) => cleanSkillName(c.skill_name) === name);
    if (list.length) bySkill[name] = list;
  }

  const skillNames = skills.map((s) => cleanSkillName(s.skill_name)).filter(Boolean);
  const studyTips = getStudyTips(skillNames).filter((t) => cleanSkillName(t.skill_name));

  let aiCourses = null;
  let aiEnabled = false;
  if (process.env.GEMINI_API_KEY) {
    try {
      const raw = await geminiService.generateLearningPath(career, skillNames);
      aiCourses = (raw || [])
        .map((row) => ({
          ...row,
          skill_name: cleanSkillName(row.skill_name),
        }))
        .filter((row) => row.skill_name && row.study_notes);
      aiEnabled = aiCourses.length > 0;
    } catch (err) {
      console.error("Optional Gemini tips failed:", err.message);
    }
  }

  if (demoMode) res.setHeader("X-Demo-Mode", "true");

  res.json({
    career,
    skills: skillNames,
    courses: normalizedCourses,
    studyTips,
    aiCourses: aiEnabled ? aiCourses : null,
    aiEnabled,
    groupedBySkill: bySkill,
    totalCourses: normalizedCourses.length,
    completedCount: normalizedCourses.filter((c) => c.completed).length,
    demoMode,
  });
}

async function legacyLearning(req, res) {
  const career = req.query.career;
  const courses = await query(
    `SELECT * FROM courses
     WHERE skill_name IN (
       SELECT skill_name FROM career_skills WHERE career_name = ?
     )`,
    [career]
  );
  res.json(courses);
}

module.exports = { getLearningPath, legacyLearning };
