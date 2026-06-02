const express = require("express");
const { asyncHandler } = require("../middleware/errorHandler");
const { authRequired, optionalAuth, adminRequired } = require("../middleware/auth");

const auth = require("../controllers/authController");
const careers = require("../controllers/careerController");
const gap = require("../controllers/gapController");
const learning = require("../controllers/learningController");
const progress = require("../controllers/progressController");
const admin = require("../controllers/adminController");
const profile = require("../controllers/profileController");
const resume = require("../controllers/resumeController");
const interview = require("../controllers/interviewController");
const leaderboard = require("../controllers/leaderboardController");
const quiz = require("../controllers/quizController");
const notifications = require("../controllers/notificationController");
const planner = require("../controllers/plannerController");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", service: "SkillPath API", version: "2.0.0" });
});

router.post("/auth/register", asyncHandler(auth.register));
router.post("/auth/login", asyncHandler(auth.login));
router.get("/auth/me", authRequired, asyncHandler(auth.me));

router.get("/profile", authRequired, asyncHandler(profile.getProfile));
router.get("/notifications", authRequired, asyncHandler(notifications.getNotifications));
router.post("/notifications/read", authRequired, asyncHandler(notifications.markRead));
router.get("/planner", authRequired, asyncHandler(planner.getPlanner));
router.put("/planner", authRequired, asyncHandler(planner.savePlanner));
router.get("/leaderboard", asyncHandler(leaderboard.getLeaderboard));
router.put("/profile", authRequired, asyncHandler(profile.updateProfile));
router.post("/profile/password", authRequired, asyncHandler(profile.changePassword));
router.post("/profile/interview-score", authRequired, asyncHandler(profile.saveInterviewScore));

router.post("/resume/analyze", optionalAuth, asyncHandler(resume.analyzeResume));

router.get("/interview/questions", asyncHandler(interview.listQuestions));
router.post("/interview/submit", optionalAuth, asyncHandler(interview.submitInterview));

router.get("/careers", asyncHandler(careers.listCareers));
router.get("/careers/compare", asyncHandler(careers.compareCareers));
router.get("/careers/:career/skills", asyncHandler(careers.getCareerSkills));
router.get("/quiz", asyncHandler(quiz.getQuiz));
router.get("/jobs", asyncHandler(careers.getJobs));
router.get("/jobs/live-feed", asyncHandler(careers.getLiveFeed));
router.get("/courses", asyncHandler(admin.listAllCourses));

router.post("/gap/analyze", optionalAuth, asyncHandler(gap.analyzeGap));
router.get("/gap/history", authRequired, asyncHandler(gap.getHistory));

router.get("/learning-path", optionalAuth, asyncHandler(learning.getLearningPath));
router.get("/progress", authRequired, asyncHandler(progress.getProgress));
router.post("/progress", authRequired, asyncHandler(progress.toggleProgress));
router.post("/course/verify-quiz", authRequired, asyncHandler(progress.verifyCourseQuiz));

router.post("/admin/import-defaults", authRequired, adminRequired, asyncHandler(admin.importDefaults));
router.get("/admin/users", authRequired, adminRequired, asyncHandler(admin.listUsers));
router.get("/admin/careers-list", authRequired, adminRequired, asyncHandler(admin.listCareersAdmin));
router.get("/admin/stats", authRequired, adminRequired, asyncHandler(admin.getStats));
router.get("/admin/courses", authRequired, adminRequired, asyncHandler(admin.listAllCourses));
router.get("/admin/skills", authRequired, adminRequired, asyncHandler(admin.listSkills));
router.post("/admin/career-skill", authRequired, adminRequired, asyncHandler(admin.addCareerSkill));
router.post("/admin/course", authRequired, adminRequired, asyncHandler(admin.addCourse));
router.delete("/admin/course/:id", authRequired, adminRequired, asyncHandler(admin.deleteCourse));
router.get("/admin/roadmap", authRequired, adminRequired, asyncHandler(admin.getRoadmap));
router.post("/admin/career", authRequired, adminRequired, asyncHandler(admin.addCareer));

router.post("/user-gap", optionalAuth, asyncHandler(gap.legacyGap));
router.get("/learning", optionalAuth, asyncHandler(learning.legacyLearning));
router.post("/register", asyncHandler(auth.register));
router.post("/login", asyncHandler(auth.login));

router.get("/users-count", authRequired, adminRequired, async (req, res) => {
  const { query } = require("../config/database");
  const [row] = await query("SELECT COUNT(*) AS total FROM users");
  res.json(row);
});
router.get("/careers-count", authRequired, adminRequired, async (req, res) => {
  const { query } = require("../config/database");
  const [row] = await query(
    "SELECT COUNT(DISTINCT career_name) AS total FROM career_skills"
  );
  res.json(row);
});
router.get("/courses-count", authRequired, adminRequired, async (req, res) => {
  const { query } = require("../config/database");
  const [row] = await query("SELECT COUNT(*) AS total FROM courses");
  res.json(row);
});
router.post("/add-career-skill", authRequired, adminRequired, asyncHandler(admin.addCareerSkill));
router.post("/add-course", authRequired, adminRequired, asyncHandler(admin.addCourse));

module.exports = router;
