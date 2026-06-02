function normalizeSkill(skill) {
  return String(skill || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function normalizeSkills(skills = []) {
  return [...new Set(skills.map(normalizeSkill).filter(Boolean))];
}

function matchSkills(userSkills, requiredSkills) {
  const normalizedUser = normalizeSkills(userSkills);
  const normalizedRequired = requiredSkills.map((s) => ({
    original: s,
    normalized: normalizeSkill(s),
  }));

  const matched = [];
  const missing = [];

  for (const req of normalizedRequired) {
    const found = normalizedUser.some(
      (u) => u === req.normalized || u.includes(req.normalized) || req.normalized.includes(u)
    );
    if (found) matched.push(req.original);
    else missing.push(req.original);
  }

  const total = normalizedRequired.length;
  const readinessPercent =
    total === 0 ? 0 : Math.round((matched.length / total) * 100);

  return { matched, missing, readinessPercent, total };
}

function estimateResumeScore(readinessPercent) {
  if (readinessPercent >= 85) return 92;
  if (readinessPercent >= 70) return 80;
  if (readinessPercent >= 50) return 65;
  if (readinessPercent >= 30) return 50;
  return 38;
}

module.exports = {
  normalizeSkill,
  normalizeSkills,
  matchSkills,
  estimateResumeScore,
};
