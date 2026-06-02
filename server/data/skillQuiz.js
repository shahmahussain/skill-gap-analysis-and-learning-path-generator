/** 3 questions per skill for course verification quiz */
const SKILL_BANK = {
  HTML: [
    { q: "Which tag creates a clickable hyperlink?", options: ["<link>", "<a>", "<href>", "<nav>"], answer: 1 },
    { q: "Which attribute provides alternative text for images?", options: ["src", "alt", "title", "href"], answer: 1 },
    { q: "Which element is best for the main page heading?", options: ["<head>", "<h1>", "<header>", "<title>"], answer: 1 },
  ],
  CSS: [
    { q: "Which property adds space outside an element?", options: ["padding", "margin", "border", "gap"], answer: 1 },
    { q: "Flexbox layout uses which display value?", options: ["block", "flex", "grid", "inline"], answer: 1 },
    { q: "Which unit is relative to the root font size?", options: ["px", "em", "rem", "vh"], answer: 2 },
  ],
  JavaScript: [
    { q: "Which method adds an item to the end of an array?", options: ["push()", "append()", "add()", "insert()"], answer: 0 },
    { q: "Which keyword declares a block-scoped variable?", options: ["var", "let", "function", "static"], answer: 1 },
    { q: "What does === check?", options: ["Value only", "Value and type", "Reference only", "Type only"], answer: 1 },
  ],
  React: [
    { q: "Which hook stores component state?", options: ["useEffect", "useState", "useMemo", "useRef"], answer: 1 },
    { q: "What hook runs side effects after render?", options: ["useState", "useEffect", "useContext", "useReducer"], answer: 1 },
    { q: "JSX is closest to which language syntax?", options: ["HTML in JavaScript", "Python", "SQL", "CSS"], answer: 0 },
  ],
  Git: [
    { q: "Which command creates and switches to a new branch?", options: ["git branch", "git checkout -b", "git merge", "git clone"], answer: 1 },
    { q: "Which command saves staged changes?", options: ["git push", "git commit", "git fetch", "git log"], answer: 1 },
    { q: "git pull combines fetch with what?", options: ["merge", "delete", "reset", "stash"], answer: 0 },
  ],
  "Responsive Design": [
    { q: "Mobile-first CSS means styling for small screens first?", options: ["True", "False"], answer: 0 },
    { q: "Which CSS feature helps responsive layouts?", options: ["Media queries", "Comments", "Imports", "Keyframes only"], answer: 0 },
    { q: "Viewport meta tag helps on which devices?", options: ["Mobile/tablet", "Printers only", "Servers", "None"], answer: 0 },
  ],
  "Node.js": [
    { q: "Node.js runs JavaScript on which engine?", options: ["V8", "SpiderMonkey", "Chakra", "Java VM"], answer: 0 },
    { q: "npm is mainly used for?", options: ["Package management", "CSS styling", "Database queries", "Email"], answer: 0 },
    { q: "require() is used for?", options: ["Importing modules", "HTTP routing", "Styling", "Testing only"], answer: 0 },
  ],
  Express: [
    { q: "Express is a framework for?", options: ["Node.js web apps", "React UI", "MySQL", "Docker"], answer: 0 },
    { q: "Middleware in Express runs?", options: ["Between request and response", "Only on errors", "Never", "Only at startup"], answer: 0 },
    { q: "app.get() defines a?", options: ["GET route", "Database table", "CSS file", "Git branch"], answer: 0 },
  ],
  SQL: [
    { q: "Which clause filters rows?", options: ["WHERE", "SELECT", "FROM", "JOIN"], answer: 0 },
    { q: "PRIMARY KEY ensures?", options: ["Unique row identifier", "Faster CSS", "Encryption", "Backup"], answer: 0 },
    { q: "JOIN combines data from?", options: ["Multiple tables", "Two databases only", "JSON files", "Images"], answer: 0 },
  ],
  "REST APIs": [
    { q: "GET requests should be?", options: ["Read-only", "Always delete data", "Encrypted only", "File uploads only"], answer: 0 },
    { q: "HTTP 201 usually means?", options: ["Created", "Not found", "Server error", "Timeout"], answer: 0 },
    { q: "REST often uses which data format?", options: ["JSON", "Binary only", "HTML only", "Images"], answer: 0 },
  ],
  MongoDB: [
    { q: "MongoDB stores data as?", options: ["Documents (BSON/JSON-like)", "Spreadsheets", "XML only", "Flat files"], answer: 0 },
    { q: "NoSQL often means?", options: ["Non-relational database", "No security", "No queries", "No servers"], answer: 0 },
    { q: "find() in MongoDB is used to?", options: ["Query documents", "Delete database", "Style pages", "Send email"], answer: 0 },
  ],
  Authentication: [
    { q: "JWT is commonly used for?", options: ["Token-based auth", "CSS layouts", "SQL joins", "Git merge"], answer: 0 },
    { q: "Passwords should be stored?", options: ["Hashed", "Plain text", "In cookies only", "In URLs"], answer: 0 },
    { q: "Login verifies?", options: ["User identity", "HTML tags", "File size", "DNS records"], answer: 0 },
  ],
  Python: [
    { q: "How do you define a function?", options: ["def name():", "function name()", "fn name {}", "func name:"], answer: 0 },
    { q: "Which library is popular for data analysis?", options: ["pandas", "react", "express", "docker"], answer: 0 },
    { q: "Indentation in Python is?", options: ["Significant for blocks", "Optional always", "Ignored", "For comments only"], answer: 0 },
  ],
  Excel: [
    { q: "Pivot tables help with?", options: ["Summarizing data", "Sending email", "Running SQL", "Git commits"], answer: 0 },
    { q: "A cell is identified by?", options: ["Column + row", "Color only", "Font size", "Sheet name only"], answer: 0 },
    { q: "Charts in Excel visualize?", options: ["Data trends", "Network traffic", "Code bugs", "Passwords"], answer: 0 },
  ],
  Tableau: [
    { q: "Tableau is mainly for?", options: ["Data visualization", "Backend APIs", "Mobile apps", "Version control"], answer: 0 },
    { q: "Dashboards combine?", options: ["Multiple views", "Only text files", "Git repos", "Docker images"], answer: 0 },
    { q: "Filters in dashboards let users?", options: ["Explore subsets of data", "Delete databases", "Compile code", "Send SMS"], answer: 0 },
  ],
  Statistics: [
    { q: "Mean is the same as?", options: ["Average", "Median always", "Mode", "Range"], answer: 0 },
    { q: "Standard deviation measures?", options: ["Spread of data", "HTML structure", "API speed", "Memory usage"], answer: 0 },
    { q: "A sample represents?", options: ["Part of a population", "Entire universe always", "Only errors", "CSS rules"], answer: 0 },
  ],
  Linux: [
    { q: "ls command lists?", options: ["Directory contents", "Running processes only", "Users only", "Networks"], answer: 0 },
    { q: "chmod changes?", options: ["File permissions", "CPU speed", "Screen brightness", "Git branch"], answer: 0 },
    { q: "The shell is?", options: ["Command-line interface", "A database", "A browser", "A CSS framework"], answer: 0 },
  ],
  Docker: [
    { q: "A Docker image is?", options: ["Template for containers", "Running VM always", "SQL table", "Git commit"], answer: 0 },
    { q: "Dockerfile defines?", options: ["How to build an image", "HTML layout", "API routes", "Excel formulas"], answer: 0 },
    { q: "Containers share?", options: ["The host OS kernel", "Nothing ever", "Only GPUs", "Only databases"], answer: 0 },
  ],
  Kubernetes: [
    { q: "Kubernetes orchestrates?", options: ["Containers at scale", "Excel sheets", "Email servers", "CSS files"], answer: 0 },
    { q: "A Pod runs?", options: ["One or more containers", "Only databases", "Only static HTML", "Git only"], answer: 0 },
    { q: "kubectl is used to?", options: ["Control a cluster", "Edit photos", "Write SQL", "Style React"], answer: 0 },
  ],
  "CI/CD": [
    { q: "CI means?", options: ["Continuous Integration", "Central Index", "Code Import", "Client Interface"], answer: 0 },
    { q: "Pipelines often run?", options: ["Tests on each push", "Only manually yearly", "Never", "Only on Fridays"], answer: 0 },
    { q: "GitHub Actions is for?", options: ["Automation workflows", "Photo editing", "DNS hosting", "Word processing"], answer: 0 },
  ],
  AWS: [
    { q: "EC2 provides?", options: ["Virtual servers", "Email only", "CSS CDN", "Git hosting"], answer: 0 },
    { q: "S3 is mainly for?", options: ["Object storage", "Relational DB only", "React hosting only", "Linux shell"], answer: 0 },
    { q: "Cloud computing means?", options: ["On-demand resources over internet", "No internet needed", "Local files only", "Paper backups"], answer: 0 },
  ],
};

function genericQuestions(skill, count) {
  return Array.from({ length: count }, (_, i) => ({
    skill,
    q: `For ${skill}: which level best matches your understanding? (Q${i + 1})`,
    options: ["Expert — can teach others", "Intermediate — can build projects", "Beginner — learning basics", "Not yet started"],
    answer: 1,
  }));
}

function buildQuiz(skills = [], count = 3) {
  const skill = skills[0] || "General";
  const bank = SKILL_BANK[skill];
  const picked = bank ? bank.slice(0, count) : genericQuestions(skill, count);

  return picked.map((item, i) => ({
    id: i,
    skill,
    question: item.q,
    options: item.options,
    correctIndex: item.answer ?? 1,
  }));
}

function gradeQuiz(skillName, answers = [], count = 3) {
  const questions = buildQuiz([skillName], count);
  let correct = 0;
  const breakdown = questions.map((q) => {
    const a = answers.find((x) => x.questionId === q.id);
    const ok = a && Number(a.selectedIndex) === q.correctIndex;
    if (ok) correct += 1;
    return { questionId: q.id, correct: !!ok, question: q.question };
  });
  const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  return {
    questions,
    correct,
    total: questions.length,
    percent,
    passed: percent >= 60,
    breakdown,
    message:
      percent >= 60
        ? "Quiz passed — course marked complete!"
        : `Need at least 60%. You got ${percent}%. Review and try again.`,
  };
}

module.exports = { buildQuiz, gradeQuiz, SKILL_BANK };
