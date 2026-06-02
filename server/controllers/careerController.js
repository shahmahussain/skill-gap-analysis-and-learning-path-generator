const { query } = require("../config/database");
const { getTableColumns, careerSkillsOrderBy } = require("../utils/schema");
const { tryDb, demo } = require("../utils/queryWithDemo");

const ROADMAPS = {
  "Frontend Developer": ["HTML", "CSS", "JavaScript", "React", "Git"],
  "Backend Developer": ["SQL", "Node.js", "Express", "REST APIs", "MongoDB"],
  "Data Analyst": ["Excel", "SQL", "Python", "Statistics", "Tableau"],
  "DevOps Engineer": ["Linux", "Docker", "CI/CD", "Kubernetes", "AWS"],
  "Mobile App Developer": ["Java/Kotlin", "Swift", "React Native", "Mobile UI/UX", "APIs"],
  "Cybersecurity Analyst": ["Networking", "Linux", "Ethical Hacking", "Cryptography", "Risk Management"]
};

async function listCareers(req, res) {
  const { data: rows, demoMode } = await tryDb(() =>
    query(
      `SELECT career_name AS name, COUNT(*) AS skillCount
       FROM career_skills
       GROUP BY career_name
       ORDER BY career_name`
    )
  );

  let careers;
  if (demoMode || !rows?.length) {
    careers = demo.listCareers();
    res.setHeader("X-Demo-Mode", "true");
  } else {
    careers = rows.map((r) => ({
      name: r.name,
      skillCount: r.skillCount,
      roadmap: ROADMAPS[r.name] || [],
    }));
  }

  res.json(careers);
}

async function getCareerSkills(req, res) {
  const { career } = req.params;
  const { data: skills, demoMode } = await tryDb(async () => {
    const csCols = await getTableColumns("career_skills");
    const orderBy = careerSkillsOrderBy(csCols);
    const skillSelect = csCols.has("priority") ? "skill_name, priority" : "skill_name";
    return query(
      `SELECT ${skillSelect} FROM career_skills WHERE career_name = ? ORDER BY ${orderBy}`,
      [career]
    );
  });

  if (demoMode) {
    const payload = demo.getCareerSkillsResponse(career);
    if (!payload.skills.length) {
      return res.status(404).json({ error: `Career not found: ${career}` });
    }
    return res.json({ ...payload, demoMode: true });
  }

  res.json({
    career,
    skills: skills.map((s) => s.skill_name),
    roadmap: ROADMAPS[career] || [],
    demoMode: false,
  });
}

async function getJobs(req, res) {
  const { career } = req.query;
  if (!career) {
    return res.status(400).json({ error: "career query parameter required" });
  }
  const { data: jobs, demoMode } = await tryDb(() =>
    query("SELECT title, description FROM job_roles WHERE career_name = ?", [career])
  );
  if (demoMode) {
    return res.json(demo.getJobs(career));
  }
  return res.json(jobs);
}

async function getLiveFeed(req, res) {
  try {
    const response = await fetch("https://remotive.com/api/remote-jobs?category=software-dev&limit=15");
    const data = await response.json();
    res.json({ jobs: data.jobs });
  } catch (error) {
    console.error("Failed to fetch live jobs:", error);
    res.status(500).json({ error: "Failed to fetch live jobs" });
  }
}

async function compareCareers(req, res) {
  const { careerA, careerB } = req.query;
  if (!careerA?.trim() || !careerB?.trim()) {
    return res.status(400).json({ error: "careerA and careerB query params required" });
  }

  const fetchSkills = async (name) => {
    const rows = await query(
      "SELECT skill_name FROM career_skills WHERE career_name = ?",
      [name.trim()]
    );
    return rows.map((r) => r.skill_name);
  };

  const skillsA = await fetchSkills(careerA);
  const skillsB = await fetchSkills(careerB);

  if (skillsA.length === 0 || skillsB.length === 0) {
    return res.status(404).json({ error: "One or both careers not found in database" });
  }

  const norm = (s) => s.trim().toLowerCase();
  const setB = new Set(skillsB.map(norm));

  const shared = skillsA.filter((s) => setB.has(norm(s)));
  const onlyA = skillsA.filter((s) => !setB.has(norm(s)));
  const onlyB = skillsB.filter((s) => !skillsA.map(norm).includes(norm(s)));

  const overlapPercent = Math.round(
    (shared.length / Math.max(skillsA.length, skillsB.length, 1)) * 100
  );

  res.json({
    careerA: careerA.trim(),
    careerB: careerB.trim(),
    skillsA,
    skillsB,
    shared,
    onlyA,
    onlyB,
    overlapPercent,
    recommendation:
      overlapPercent >= 60
        ? `High overlap — skills transfer well between ${careerA} and ${careerB}.`
        : `Distinct paths — focus on unique skills in each track.`,
  });
}

module.exports = { listCareers, getCareerSkills, getJobs, getLiveFeed, compareCareers };
