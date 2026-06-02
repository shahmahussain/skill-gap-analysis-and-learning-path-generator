const { query } = require("../config/database");
const { getTableColumns } = require("../utils/schema");
const { getUserColumns } = require("../config/migrateUsers");
const { tryDb, demo } = require("../utils/queryWithDemo");
const demoAuth = require("../data/demoAuthStore");

async function getStats(req, res) {
  const { data, demoMode } = await tryDb(async () => {
    const [users] = await query("SELECT COUNT(*) AS total FROM users");
    const [careers] = await query(
      "SELECT COUNT(DISTINCT career_name) AS total FROM career_skills"
    );
    const [courses] = await query("SELECT COUNT(*) AS total FROM courses");
    let analyses = 0;
    try {
      const [row] = await query("SELECT COUNT(*) AS total FROM gap_analyses");
      analyses = row.total;
    } catch {
      analyses = 0;
    }
    return {
      users: users.total,
      careers: careers.total,
      courses: courses.total,
      analyses,
    };
  });

  if (demoMode) {
    const demoUsers = demoAuth.listAllUsers();
    return res.json({
      users: demoUsers.length,
      careers: demo.listCareers().length,
      courses: demo.getAllCourses().length,
      analyses: 0,
      demoMode: true,
    });
  }

  res.json(data);
}

async function listUsers(req, res) {
  let dbUsers = [];
  const { demoMode } = await tryDb(async () => {
    const cols = await getUserColumns();
    const fields = ["id", "username"];
    if (cols.has("email")) fields.push("email");
    if (cols.has("role")) fields.push("role");
    if (cols.has("created_at")) fields.push("created_at");
    dbUsers = await query(
      `SELECT ${fields.join(", ")} FROM users ORDER BY id DESC`
    );
    return dbUsers;
  });

  const mapped = (dbUsers || []).map((u) => ({
    id: u.id,
    username: u.username,
    email: u.email || "—",
    role: u.role || "user",
    created_at: u.created_at || null,
    source: "database",
  }));

  const seen = new Set(mapped.map((u) => u.username.toLowerCase()));
  for (const du of demoAuth.listAllUsers()) {
    if (!seen.has(du.username.toLowerCase())) {
      mapped.push({ ...du, created_at: null });
    }
  }

  res.json({ users: mapped, demoMode: !!demoMode });
}

async function addCareerSkill(req, res) {
  const { career, skill, priority } = req.body;
  if (!career?.trim() || !skill?.trim()) {
    return res.status(400).json({ error: "career and skill required" });
  }

  const cols = await getTableColumns("career_skills");
  if (cols.has("priority")) {
    await query(
      "INSERT IGNORE INTO career_skills (career_name, skill_name, priority) VALUES (?, ?, ?)",
      [career.trim(), skill.trim(), priority || 99]
    );
  } else {
    await query(
      "INSERT IGNORE INTO career_skills (career_name, skill_name) VALUES (?, ?)",
      [career.trim(), skill.trim()]
    );
  }

  res.status(201).json({ message: "Skill linked to career" });
}

async function addCourse(req, res) {
  const { course, skill, provider, url, duration_hours, difficulty } = req.body;
  if (!course?.trim() || !skill?.trim()) {
    return res.status(400).json({ error: "course and skill required" });
  }

  const cols = await getTableColumns("courses");
  const fields = ["course_name", "skill_name"];
  const values = [course.trim(), skill.trim()];

  if (cols.has("provider")) {
    fields.push("provider");
    values.push(provider || "SkillPath");
  }
  if (cols.has("url")) {
    fields.push("url");
    values.push(url || null);
  }
  if (cols.has("duration_hours")) {
    fields.push("duration_hours");
    values.push(duration_hours || 4);
  }
  if (cols.has("difficulty")) {
    fields.push("difficulty");
    values.push(difficulty || "beginner");
  }

  const placeholders = fields.map(() => "?").join(", ");
  const result = await query(
    `INSERT INTO courses (${fields.join(", ")}) VALUES (${placeholders})`,
    values
  );

  res.status(201).json({ id: result.insertId, message: "Course added" });
}

async function deleteCourse(req, res) {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ error: "course id required" });
  }

  const result = await query("DELETE FROM courses WHERE id = ?", [id]);
  if (!result.affectedRows) {
    return res.status(404).json({ error: "Course not found" });
  }

  res.json({ message: "Course deleted" });
}

function careersFromRows(rows) {
  const map = {};
  for (const row of rows || []) {
    if (!map[row.career_name]) map[row.career_name] = { name: row.career_name, skills: [] };
    if (!map[row.career_name].skills.includes(row.skill_name)) {
      map[row.career_name].skills.push(row.skill_name);
    }
  }
  return Object.values(map).map((c) => ({
    name: c.name,
    skill_count: c.skills.length,
    skills: c.skills,
    source: "database",
  }));
}

function mergeWithDefaultCareers(dbCareers) {
  const map = {};
  for (const c of dbCareers || []) {
    map[c.name] = { ...c, skills: [...(c.skills || [])] };
  }
  for (const c of demo.listCareers()) {
    const skills = demo.getSkillNames(c.name);
    if (!map[c.name]) {
      map[c.name] = { name: c.name, skills, skill_count: skills.length, source: "built-in" };
    } else {
      const set = new Set([...map[c.name].skills, ...skills]);
      map[c.name].skills = [...set];
      map[c.name].skill_count = map[c.name].skills.length;
      map[c.name].source = map[c.name].source === "database" ? "database+built-in" : map[c.name].source;
    }
  }
  return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
}

function mergeCourses(dbCourses) {
  const byKey = new Map();
  for (const c of demo.getAllCourses()) {
    byKey.set(`${c.course_name}|||${c.skill_name}`, { ...c, source: "built-in" });
  }
  for (const c of dbCourses || []) {
    byKey.set(`${c.course_name}|||${c.skill_name}`, { ...c, source: "database" });
  }
  return [...byKey.values()].sort((a, b) =>
    `${a.skill_name}${a.course_name}`.localeCompare(`${b.skill_name}${b.course_name}`)
  );
}
async function listSkills(req, res) {
  const { data: rows, demoMode } = await tryDb(() =>
    query("SELECT DISTINCT skill_name FROM career_skills ORDER BY skill_name")
  );
  const dbSkills = (rows || []).map((s) => s.skill_name);
  const all = new Set([...dbSkills]);
  for (const c of demo.listCareers()) {
    demo.getSkillNames(c.name).forEach((s) => all.add(s));
  }
  if (demoMode && dbSkills.length === 0) {
    res.setHeader("X-Demo-Mode", "true");
  }
  res.json([...all].sort());
}

async function listAllCourses(req, res) {
  const { tryDb, demo } = require("../utils/queryWithDemo");
  const { data: courses, demoMode } = await tryDb(async () => {
    const cols = await getTableColumns("courses");
    const select = ["course_name", "skill_name"];
    if (cols.has("id")) select.unshift("id");
    if (cols.has("provider")) select.push("provider");
    if (cols.has("url")) select.push("url");
    if (cols.has("duration_hours")) select.push("duration_hours");
    if (cols.has("difficulty")) select.push("difficulty");
    return query(`SELECT ${select.join(", ")} FROM courses ORDER BY skill_name, course_name`);
  });
  if (demoMode || !courses?.length) {
    res.setHeader("X-Demo-Mode", "true");
    return res.json(demo.getAllCourses());
  }
  res.json(mergeCourses(courses));
}

async function listCareersAdmin(req, res) {
  const { data: rows, demoMode } = await tryDb(async () => {
    const csCols = await getTableColumns("career_skills");
    const order = csCols.has("priority")
      ? "career_name, priority, skill_name"
      : "career_name, skill_name";
    return query(
      `SELECT career_name, skill_name${csCols.has("priority") ? ", priority" : ""}
       FROM career_skills ORDER BY ${order}`
    );
  });

  if (demoMode || !rows?.length) {
    const careers = demo.listCareers().map((c) => ({
      name: c.name,
      skill_count: c.skillCount,
      skills: demo.getSkillNames(c.name),
      source: "built-in",
    }));
    return res.json(careers);
  }

  const dbCareers = careersFromRows(rows);
  res.json(mergeWithDefaultCareers(dbCareers));
}

async function addCareer(req, res) {
  const { career, skills } = req.body;
  if (!career?.trim()) {
    return res.status(400).json({ error: "career name required" });
  }

  const cols = await getTableColumns("career_skills");
  const skillList = skills?.length ? skills : [];

  for (let i = 0; i < skillList.length; i++) {
    if (cols.has("priority")) {
      await query(
        "INSERT IGNORE INTO career_skills (career_name, skill_name, priority) VALUES (?, ?, ?)",
        [career.trim(), skillList[i].trim(), i + 1]
      );
    } else {
      await query(
        "INSERT IGNORE INTO career_skills (career_name, skill_name) VALUES (?, ?)",
        [career.trim(), skillList[i].trim()]
      );
    }
  }

  if (skillList.length === 0) {
    if (cols.has("priority")) {
      await query(
        "INSERT IGNORE INTO career_skills (career_name, skill_name, priority) VALUES (?, 'General Skills', 1)",
        [career.trim()]
      );
    } else {
      await query(
        "INSERT IGNORE INTO career_skills (career_name, skill_name) VALUES (?, 'General Skills')",
        [career.trim()]
      );
    }
  }

  res.status(201).json({ message: "Career created" });
}

async function getRoadmap(req, res) {
  const { data, demoMode } = await tryDb(async () => {
    const careers = await query(
      "SELECT * FROM career_skills ORDER BY career_name, priority, skill_name"
    );
    const courses = await query("SELECT * FROM courses");
    return { careers, courses };
  });

  let careers;
  let courses;

  if (demoMode || !data?.careers?.length) {
    careers = [];
    for (const c of demo.listCareers()) {
      for (const skill of demo.getSkillNames(c.name)) {
        careers.push({ career_name: c.name, skill_name: skill, priority: 1 });
      }
    }
    courses = demo.getAllCourses();
  } else {
    const dbCareers = careersFromRows(data.careers);
    const merged = mergeWithDefaultCareers(dbCareers);
    careers = [];
    for (const c of merged) {
      for (const skill of c.skills) {
        careers.push({ career_name: c.name, skill_name: skill, priority: 1 });
      }
    }
    courses = mergeCourses(data.courses);
  }

  const roadmap = {};
  for (const cs of careers) {
    if (!roadmap[cs.career_name]) roadmap[cs.career_name] = [];
    const skillCourses = courses.filter((c) => c.skill_name === cs.skill_name);
    roadmap[cs.career_name].push({
      skill_name: cs.skill_name,
      priority: cs.priority || 1,
      courses: skillCourses.map((c) => ({
        id: c.id,
        course_name: c.course_name,
        provider: c.provider || "SkillPath",
        url: c.url || null,
        duration_hours: c.duration_hours,
        difficulty: c.difficulty,
      })),
    });
  }

  res.json(roadmap);
}

async function importDefaults(req, res) {
  try {
    const csCols = await getTableColumns("career_skills");
    let skillsAdded = 0;
    for (const row of demo.CAREER_SKILLS) {
      if (csCols.has("priority")) {
        const r = await query(
          "INSERT IGNORE INTO career_skills (career_name, skill_name, priority) VALUES (?, ?, ?)",
          [row.career, row.skill, row.priority]
        );
        skillsAdded += r.affectedRows || 0;
      } else {
        const r = await query(
          "INSERT IGNORE INTO career_skills (career_name, skill_name) VALUES (?, ?)",
          [row.career, row.skill]
        );
        skillsAdded += r.affectedRows || 0;
      }
    }

    const courseCols = await getTableColumns("courses");
    let coursesAdded = 0;
    for (const c of demo.getAllCourses()) {
      const fields = ["course_name", "skill_name"];
      const values = [c.course_name, c.skill_name];
      if (courseCols.has("provider")) {
        fields.push("provider");
        values.push(c.provider);
      }
      if (courseCols.has("url")) {
        fields.push("url");
        values.push(c.url);
      }
      if (courseCols.has("duration_hours")) {
        fields.push("duration_hours");
        values.push(c.duration_hours);
      }
      if (courseCols.has("difficulty")) {
        fields.push("difficulty");
        values.push(c.difficulty);
      }
      const ph = fields.map(() => "?").join(", ");
      const r = await query(
        `INSERT IGNORE INTO courses (${fields.join(", ")}) VALUES (${ph})`,
        values
      );
      coursesAdded += r.affectedRows || 0;
    }

    res.json({
      message: "Default careers and courses imported to database",
      skillsAdded,
      coursesAdded,
    });
  } catch (err) {
    if (demo.isDbUnavailable(err)) {
      return res.status(503).json({ error: "MySQL is off — defaults still show as built-in careers." });
    }
    throw err;
  }
}

module.exports = {
  getStats,
  listUsers,
  importDefaults,
  addCareerSkill,
  addCourse,
  deleteCourse,
  listSkills,
  listAllCourses,
  listCareersAdmin,
  addCareer,
  getRoadmap,
};
