require("dotenv").config();
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "6mb" }));

app.use("/api", routes);

app.use(routes);

app.get("/", (req, res) => {
  res.json({
    message: "SkillPath API",
    docs: "/api/health",
    version: "2.0.0",
  });
});

app.use(errorHandler);

module.exports = app;
