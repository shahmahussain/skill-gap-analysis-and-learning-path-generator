const { GoogleGenerativeAI } = require("@google/generative-ai");

let genAI = null;

if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

function extractJsonArray(text) {
  const match = text.match(/\[.*\]/s);
  if (match) {
    return JSON.parse(match[0]);
  }
  const jsonStr = text.replace(/```json/i, "").replace(/```/g, "").trim();
  return JSON.parse(jsonStr);
}

/**
 * Generates 5 dynamic interview questions based on the candidate's career track.
 */
async function generateQuestions(career) {
  if (!genAI) throw new Error("Gemini API key is not configured.");
  
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  
  const prompt = `You are an expert technical interviewer. 
Generate 5 mock interview questions for a candidate applying for the role of "${career}".
Provide a mix of technical and behavioral questions (at least 3 technical).
Format the output EXACTLY as a JSON array of objects, where each object has:
- "q" (string): the question.
- "hint" (string): a short hint for the candidate.
- "category" (string): either "Technical" or "Behavioral".
Example:
[
  { "q": "What is closure?", "hint": "Lexical scope", "category": "Technical" }
]
Output nothing else but the JSON array.`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  try {
    return extractJsonArray(responseText);
  } catch (err) {
    console.error("Failed to parse Gemini output for questions", err);
    throw err;
  }
}

/**
 * Evaluates the candidate's answers and provides grades/feedback.
 */
async function evaluateAnswers(career, answers, questions) {
  if (!genAI) throw new Error("Gemini API key is not configured.");
  
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  
  const payload = questions.map((q, i) => ({
    question: q.q,
    candidateAnswer: answers.find(a => a.questionId === i)?.answer || ""
  }));

  const prompt = `You are an expert technical interviewer for a "${career}" role. 
Please evaluate the following candidate answers. If an answer is blank or too short to evaluate, grade it severely.
Candidate Q&A:
${JSON.stringify(payload, null, 2)}

Provide an evaluation EXACTLY as a JSON array of objects, one for each question, in the same order.
Each object must have:
- "questionId" (number): matching the index (0, 1, 2...).
- "points" (number): 0 to 100 representing the quality of the answer.
- "feedback" (string): your specific, constructive feedback (2-3 sentences max).

Example:
[
  { "questionId": 0, "points": 85, "feedback": "Good explanation but missed edge cases." }
]
Output nothing else but the JSON array.`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  try {
    return extractJsonArray(responseText);
  } catch (err) {
    console.error("Failed to parse Gemini output for evaluation", err);
    throw err;
  }
}

/**
 * Generates an AI learning path syllabus with YouTube channels and study notes for each skill.
 */
async function generateLearningPath(career, requiredSkills) {
  if (!genAI) throw new Error("Gemini API key is not configured.");
  
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  
  const prompt = `You are an expert career counselor and programming tutor.
For the career "${career}", the student needs to learn these skills: ${requiredSkills.join(", ")}.
For each skill, provide:
1. "skill_name": the exact name of the skill.
2. "study_notes": 1-2 sentences of key concepts they must master.
3. "youtube_channel": the best YouTube channel or specific search term to learn it.

Output EXACTLY as a JSON array of objects.
Example:
[
  { "skill_name": "React", "study_notes": "Master useState, useEffect and the component lifecycle.", "youtube_channel": "Web Dev Simplified" }
]
Output nothing else but the JSON array.`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  try {
    return extractJsonArray(responseText);
  } catch (err) {
    console.error("Failed to parse Gemini output for learning path", err);
    throw err;
  }
}

module.exports = {
  generateQuestions,
  evaluateAnswers,
  generateLearningPath
};
