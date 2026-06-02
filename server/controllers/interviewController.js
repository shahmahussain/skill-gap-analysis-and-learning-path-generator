const { getInterviewQuestions } = require("../data/interviewQuestions");
const geminiService = require("../services/geminiService");

async function listQuestions(req, res) {
  const career = req.query.career || "General";
  try {
    if (process.env.GEMINI_API_KEY) {
      const questions = await geminiService.generateQuestions(career);
      if (questions && questions.length > 0) {
        return res.json({ career, count: questions.length, questions, source: "gemini" });
      }
    }
  } catch (err) {
    console.error("Gemini failed, falling back to static questions", err);
  }

  const questions = getInterviewQuestions(career);
  res.json({ career, count: questions.length, questions, source: "curated" });
}

function gradeAnswersStatic(answers, readinessPercent = 50) {
  const graded = answers.map((a) => {
    const text = (a.answer || "").trim();
    const len = text.length;
    let points = 0;
    if (len === 0) points = 0;
    else if (len > 200) points = 100;
    else if (len > 100) points = 80;
    else if (len > 50) points = 60;
    else if (len > 20) points = 40;
    else points = 10;
    return { questionId: a.questionId, points, wordCount: text.split(/\s+/).filter(Boolean).length };
  });
  const avg = graded.length
    ? graded.reduce((s, g) => s + g.points, 0) / graded.length
    : 0;
  const overall = Math.min(100, Math.round(avg * 0.7 + readinessPercent * 0.3));
  return { overall, breakdown: graded };
}

async function submitInterview(req, res) {
  const { career, answers, questions, readinessPercent } = req.body;
  
  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ error: "answers array required" });
  }

  try {
    if (process.env.GEMINI_API_KEY && questions && questions.length > 0) {
      const breakdown = await geminiService.evaluateAnswers(career || "General", answers, questions);
      const avg = breakdown.reduce((s, g) => s + g.points, 0) / breakdown.length;
      const rp = readinessPercent || 50;
      const overall = Math.min(100, Math.round(avg * 0.7 + rp * 0.3));
      return res.json({ career: career || "General", overall, breakdown, gradingMode: "ai" });
    }
  } catch (err) {
    console.error("Gemini eval failed, falling back to static grading", err);
  }

  const result = gradeAnswersStatic(answers, readinessPercent || 50);
  res.json({ career: career || "General", ...result, gradingMode: "rubric" });
}

module.exports = { listQuestions, submitInterview };

