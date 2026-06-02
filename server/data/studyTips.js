const STUDY_TIPS = {
  HTML: "Start with semantic tags and forms on MDN. Build a small portfolio page.",
  CSS: "Practice Flexbox and Grid with real layouts. Use browser DevTools to debug.",
  JavaScript: "Focus on arrays, async/await, and DOM events before frameworks.",
  React: "Learn components, props, state, and hooks. Build one CRUD mini-app.",
  Git: "Commit daily on a practice repo. Learn branch, merge, and pull requests.",
  "Responsive Design": "Use mobile-first CSS and test on multiple screen widths.",
  "Node.js": "Build a REST API with Express and connect it to a database.",
  Express: "Practice routing, middleware, and error handling in a small API.",
  SQL: "Write SELECT/JOIN queries and design tables for a sample app.",
  "REST APIs": "Document endpoints with request/response examples (Postman).",
  MongoDB: "Model documents and practice CRUD with the official driver or Mongoose.",
  Authentication: "Implement register/login with hashed passwords and JWT sessions.",
  Python: "Use pandas for data cleaning and matplotlib for simple charts.",
  Excel: "Learn pivot tables, VLOOKUP/XLOOKUP, and basic dashboards.",
  Tableau: "Connect a CSV and build bar/line charts with filters.",
  Statistics: "Understand mean, median, variance, and hypothesis basics.",
  Linux: "Practice 20 essential shell commands and file permissions.",
  Docker: "Containerize a Node app with Dockerfile and docker-compose.",
  Kubernetes: "Deploy a sample app with kubectl apply on minikube or kind.",
  "CI/CD": "Set up a GitHub Action that runs tests on every push.",
  AWS: "Complete Cloud Practitioner labs for EC2, S3, and IAM basics.",
};

function getStudyTips(skillNames = []) {
  return skillNames.map((skill) => ({
    skill_name: skill,
    study_notes: STUDY_TIPS[skill] || `Review ${skill} fundamentals and complete one hands-on exercise this week.`,
    resource_type: "curated",
  }));
}

module.exports = { getStudyTips, STUDY_TIPS };
