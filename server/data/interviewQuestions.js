const COMMON = [
  {
    q: "Tell me about yourself and why you want this role.",
    hint: "2–3 min pitch: background, motivation, fit",
    category: "Behavioral",
  },
  {
    q: "Describe a challenging project you completed. What was your role?",
    hint: "STAR method: Situation, Task, Action, Result",
    category: "Behavioral",
  },
  {
    q: "How do you handle tight deadlines and conflicting priorities?",
    hint: "Prioritization, communication, trade-offs",
    category: "Behavioral",
  },
];

const BY_CAREER = {
  "Frontend Developer": [
    { q: "Explain the difference between let, const, and var in JavaScript.", hint: "Scope, hoisting, reassignment", category: "Technical" },
    { q: "What is the virtual DOM and how does React use it?", hint: "Reconciliation, diffing, performance", category: "Technical" },
    { q: "How would you make a website responsive without frameworks?", hint: "Media queries, flexbox, grid, mobile-first", category: "Technical" },
    { q: "Explain CSS specificity and how to avoid specificity wars.", hint: "Inline, IDs, classes, elements, !important", category: "Technical" },
    { q: "What are React hooks? When would you use useEffect vs useMemo?", hint: "Side effects, dependencies, memoization", category: "Technical" },
    { q: "How do you optimize Core Web Vitals (LCP, FID, CLS)?", hint: "Lazy loading, fonts, layout shift", category: "Technical" },
    { q: "Describe accessibility (a11y) practices you follow.", hint: "ARIA, semantic HTML, keyboard nav, contrast", category: "Technical" },
    { q: "What is CORS and how have you dealt with it?", hint: "Same-origin policy, proxies, headers", category: "Technical" },
    { q: "Compare state management: Context vs Redux vs Zustand.", hint: "When each fits, boilerplate, devtools", category: "Technical" },
    { q: "How do you test React components?", hint: "Jest, React Testing Library, E2E", category: "Technical" },
  ],
  "Backend Developer": [
    { q: "Explain REST vs GraphQL. When would you choose each?", hint: "Over/under-fetching, caching, complexity", category: "Technical" },
    { q: "What is middleware in Express? Give examples.", hint: "auth, logging, error handling, body parser", category: "Technical" },
    { q: "How do you design database schemas for scalability?", hint: "Normalization, indexes, relationships", category: "Technical" },
    { q: "Explain JWT authentication flow and security concerns.", hint: "Access/refresh tokens, storage, expiry", category: "Technical" },
    { q: "What is SQL injection and how do you prevent it?", hint: "Parameterized queries, ORMs, validation", category: "Technical" },
    { q: "Describe microservices vs monolith trade-offs.", hint: "Deployment, communication, consistency", category: "Technical" },
    { q: "How would you cache API responses?", hint: "Redis, TTL, cache invalidation", category: "Technical" },
    { q: "Explain ACID properties in databases.", hint: "Atomicity, Consistency, Isolation, Durability", category: "Technical" },
    { q: "How do you handle file uploads securely?", hint: "Validation, size limits, storage, virus scan", category: "Technical" },
    { q: "What is rate limiting and how do you implement it?", hint: "Token bucket, sliding window, 429 responses", category: "Technical" },
  ],
  "Data Analyst": [
    { q: "Walk through a data analysis project from raw data to insight.", hint: "Clean, explore, visualize, recommend", category: "Technical" },
    { q: "Explain the difference between mean, median, and when to use each.", hint: "Outliers, skewed distributions", category: "Technical" },
    { q: "What is a JOIN in SQL? Explain INNER vs LEFT JOIN.", hint: "Matching rows across tables", category: "Technical" },
    { q: "How do you detect and handle missing data?", hint: "Imputation, deletion, flags", category: "Technical" },
    { q: "Describe a dashboard you built. What metrics mattered?", hint: "KPIs, audience, tools used", category: "Technical" },
    { q: "What is correlation vs causation? Give an example.", hint: "Spurious correlations, experiments", category: "Technical" },
    { q: "Explain A/B testing basics.", hint: "Hypothesis, sample size, significance", category: "Technical" },
    { q: "How do you use Python pandas for data cleaning?", hint: "DataFrames, groupby, merge", category: "Technical" },
    { q: "What visualization would you use for time-series trends?", hint: "Line charts, seasonality, annotations", category: "Technical" },
    { q: "How do you communicate technical findings to non-technical stakeholders?", hint: "Storytelling, visuals, action items", category: "Technical" },
  ],
  "DevOps Engineer": [
    { q: "Explain CI/CD pipeline stages you have implemented.", hint: "Build, test, deploy, rollback", category: "Technical" },
    { q: "What is Docker? Difference between image and container?", hint: "Layers, Dockerfile, registry", category: "Technical" },
    { q: "How does Kubernetes orchestrate containers?", hint: "Pods, services, deployments, scaling", category: "Technical" },
    { q: "Describe infrastructure as code. Tools you have used?", hint: "Terraform, Ansible, CloudFormation", category: "Technical" },
    { q: "How do you monitor production systems?", hint: "Metrics, logs, traces, alerting", category: "Technical" },
    { q: "What is blue-green vs canary deployment?", hint: "Risk reduction, traffic shifting", category: "Technical" },
    { q: "Explain Linux permissions (chmod, chown).", hint: "rwx, users, groups", category: "Technical" },
    { q: "How do you secure secrets in deployment pipelines?", hint: "Vault, env vars, rotation", category: "Technical" },
    { q: "What is DNS and how does load balancing work?", hint: "Records, health checks, round robin", category: "Technical" },
    { q: "Describe an incident you resolved. Post-mortem process?", hint: "Root cause, prevention, blameless", category: "Technical" },
  ],
};

const GENERAL_TECH = [
  { q: "Explain OOP concepts: encapsulation, inheritance, polymorphism.", hint: "Real examples from your stack", category: "Technical" },
  { q: "What is Git workflow you follow in team projects?", hint: "Branches, PRs, merge strategies", category: "Technical" },
  { q: "How do you debug a production issue under pressure?", hint: "Logs, reproduce, isolate, fix, document", category: "Technical" },
  { q: "Describe agile/scrum ceremonies you participate in.", hint: "Sprint planning, standups, retros", category: "Technical" },
];

function getInterviewQuestions(career) {
  const specific = BY_CAREER[career] || [];
  const combined = [...COMMON, ...specific, ...GENERAL_TECH];
  const seen = new Set();
  return combined.filter((item) => {
    if (seen.has(item.q)) return false;
    seen.add(item.q);
    return true;
  });
}

module.exports = { getInterviewQuestions };
