/**
 * Built-in careers, skills, and courses when MySQL is unavailable (demo / submission).
 */

const ROADMAPS = {
  "Frontend Developer": ["HTML", "CSS", "JavaScript", "React", "Git", "Responsive Design"],
  "Backend Developer": ["Node.js", "Express", "SQL", "REST APIs", "MongoDB", "Authentication"],
  "Data Analyst": ["Python", "SQL", "Excel", "Tableau", "Statistics"],
  "DevOps Engineer": ["Linux", "Docker", "Kubernetes", "CI/CD", "AWS"],
};

const CAREER_SKILLS = [
  { career: "Frontend Developer", skill: "HTML", priority: 1 },
  { career: "Frontend Developer", skill: "CSS", priority: 2 },
  { career: "Frontend Developer", skill: "JavaScript", priority: 3 },
  { career: "Frontend Developer", skill: "React", priority: 4 },
  { career: "Frontend Developer", skill: "Git", priority: 5 },
  { career: "Frontend Developer", skill: "Responsive Design", priority: 6 },
  { career: "Backend Developer", skill: "Node.js", priority: 1 },
  { career: "Backend Developer", skill: "Express", priority: 2 },
  { career: "Backend Developer", skill: "SQL", priority: 3 },
  { career: "Backend Developer", skill: "REST APIs", priority: 4 },
  { career: "Backend Developer", skill: "MongoDB", priority: 5 },
  { career: "Backend Developer", skill: "Authentication", priority: 6 },
  { career: "Data Analyst", skill: "Python", priority: 1 },
  { career: "Data Analyst", skill: "SQL", priority: 2 },
  { career: "Data Analyst", skill: "Excel", priority: 3 },
  { career: "Data Analyst", skill: "Tableau", priority: 4 },
  { career: "Data Analyst", skill: "Statistics", priority: 5 },
  { career: "DevOps Engineer", skill: "Linux", priority: 1 },
  { career: "DevOps Engineer", skill: "Docker", priority: 2 },
  { career: "DevOps Engineer", skill: "Kubernetes", priority: 3 },
  { career: "DevOps Engineer", skill: "CI/CD", priority: 4 },
  { career: "DevOps Engineer", skill: "AWS", priority: 5 },
];

const COURSES = [
  { id: 1, course_name: "HTML5 Fundamentals", skill_name: "HTML", provider: "MDN", url: "https://developer.mozilla.org/en-US/docs/Learn/HTML", duration_hours: 6, difficulty: "beginner" },
  { id: 2, course_name: "CSS Layout Mastery", skill_name: "CSS", provider: "freeCodeCamp", url: "https://www.freecodecamp.org/learn", duration_hours: 10, difficulty: "beginner" },
  { id: 3, course_name: "JavaScript Algorithms", skill_name: "JavaScript", provider: "freeCodeCamp", url: "https://www.freecodecamp.org/learn", duration_hours: 40, difficulty: "intermediate" },
  { id: 4, course_name: "React – The Complete Guide", skill_name: "React", provider: "Udemy", url: "https://www.udemy.com/course/react-the-complete-guide/", duration_hours: 50, difficulty: "intermediate" },
  { id: 5, course_name: "Git & GitHub Crash Course", skill_name: "Git", provider: "YouTube", url: "https://www.youtube.com/results?search_query=git+crash+course", duration_hours: 4, difficulty: "beginner" },
  { id: 6, course_name: "Responsive Web Design", skill_name: "Responsive Design", provider: "freeCodeCamp", url: "https://www.freecodecamp.org/learn", duration_hours: 15, difficulty: "beginner" },
  { id: 7, course_name: "Node.js API Development", skill_name: "Node.js", provider: "Udemy", url: "https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/", duration_hours: 35, difficulty: "intermediate" },
  { id: 8, course_name: "Express.js Essentials", skill_name: "Express", provider: "MDN", url: "https://developer.mozilla.org/", duration_hours: 8, difficulty: "intermediate" },
  { id: 9, course_name: "SQL for Developers", skill_name: "SQL", provider: "Coursera", url: "https://www.coursera.org/", duration_hours: 20, difficulty: "beginner" },
  { id: 10, course_name: "REST API Design", skill_name: "REST APIs", provider: "YouTube", url: "https://www.youtube.com/", duration_hours: 6, difficulty: "intermediate" },
  { id: 11, course_name: "MongoDB University", skill_name: "MongoDB", provider: "MongoDB", url: "https://learn.mongodb.com/", duration_hours: 12, difficulty: "intermediate" },
  { id: 12, course_name: "Auth with JWT", skill_name: "Authentication", provider: "freeCodeCamp", url: "https://www.freecodecamp.org/", duration_hours: 5, difficulty: "intermediate" },
  { id: 13, course_name: "Python for Data Science", skill_name: "Python", provider: "Coursera", url: "https://www.coursera.org/", duration_hours: 30, difficulty: "beginner" },
  { id: 14, course_name: "Data Analysis with Excel", skill_name: "Excel", provider: "LinkedIn Learning", url: "https://www.linkedin.com/learning/", duration_hours: 12, difficulty: "beginner" },
  { id: 15, course_name: "Tableau Desktop", skill_name: "Tableau", provider: "Tableau", url: "https://www.tableau.com/learn", duration_hours: 15, difficulty: "intermediate" },
  { id: 16, course_name: "Statistics for Analysts", skill_name: "Statistics", provider: "Khan Academy", url: "https://www.khanacademy.org/", duration_hours: 20, difficulty: "beginner" },
  { id: 17, course_name: "Linux Command Line", skill_name: "Linux", provider: "Linux Foundation", url: "https://training.linuxfoundation.org/", duration_hours: 10, difficulty: "beginner" },
  { id: 18, course_name: "Docker Deep Dive", skill_name: "Docker", provider: "Docker", url: "https://docs.docker.com/get-started/", duration_hours: 8, difficulty: "intermediate" },
  { id: 19, course_name: "Kubernetes Basics", skill_name: "Kubernetes", provider: "CNCF", url: "https://kubernetes.io/docs/tutorials/", duration_hours: 16, difficulty: "advanced" },
  { id: 20, course_name: "CI/CD Pipelines", skill_name: "CI/CD", provider: "GitHub Actions", url: "https://docs.github.com/en/actions", duration_hours: 6, difficulty: "intermediate" },
  { id: 21, course_name: "AWS Cloud Practitioner", skill_name: "AWS", provider: "AWS", url: "https://aws.amazon.com/training/", duration_hours: 25, difficulty: "beginner" },
];

const JOBS = [
  { career: "Frontend Developer", title: "React Developer", description: "Build modern UIs with React" },
  { career: "Frontend Developer", title: "UI Engineer", description: "Bridge design and engineering" },
  { career: "Backend Developer", title: "Node.js Developer", description: "Build scalable APIs" },
  { career: "Data Analyst", title: "Business Analyst", description: "Turn data into insights" },
  { career: "DevOps Engineer", title: "Platform Engineer", description: "Infrastructure automation" },
];

function isDbUnavailable(err) {
  return (
    err?.status === 503 ||
    err?.code === "ECONNREFUSED" ||
    err?.code === "ER_BAD_DB_ERROR" ||
    err?.code === "ENOTFOUND"
  );
}

function listCareers() {
  const counts = {};
  for (const row of CAREER_SKILLS) {
    counts[row.career] = (counts[row.career] || 0) + 1;
  }
  return Object.entries(counts).map(([name, skillCount]) => ({
    name,
    skillCount,
    roadmap: ROADMAPS[name] || [],
  }));
}

function getSkillNames(career) {
  return CAREER_SKILLS.filter((r) => r.career === career)
    .sort((a, b) => a.priority - b.priority)
    .map((r) => r.skill);
}

function getCareerSkillsResponse(career) {
  return {
    career,
    skills: getSkillNames(career),
    roadmap: ROADMAPS[career] || [],
  };
}

function getCoursesForCareer(career) {
  const skills = new Set(getSkillNames(career));
  return COURSES.filter((c) => skills.has(c.skill_name));
}

function getAllCourses() {
  return COURSES.map((c) => ({ ...c }));
}

function getJobs(career) {
  return JOBS.filter((j) => j.career === career).map(({ title, description }) => ({
    title,
    description,
  }));
}

module.exports = {
  ROADMAPS,
  CAREER_SKILLS,
  isDbUnavailable,
  listCareers,
  getSkillNames,
  getCareerSkillsResponse,
  getCoursesForCareer,
  getAllCourses,
  getJobs,
};
