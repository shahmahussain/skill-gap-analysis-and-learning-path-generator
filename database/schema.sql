CREATE DATABASE IF NOT EXISTS skill;
USE skill;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(120) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS career_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  career_name VARCHAR(120) NOT NULL,
  skill_name VARCHAR(120) NOT NULL,
  priority INT DEFAULT 1,
  UNIQUE KEY unique_career_skill (career_name, skill_name)
);

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(200) NOT NULL,
  skill_name VARCHAR(120) NOT NULL,
  provider VARCHAR(120) DEFAULT 'SkillPath',
  url VARCHAR(500),
  duration_hours INT DEFAULT 4,
  difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  career_name VARCHAR(120) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS gap_analyses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  career_name VARCHAR(120) NOT NULL,
  skills_input JSON NOT NULL,
  result JSON NOT NULL,
  readiness_percent INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS user_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  completed TINYINT(1) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_course (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id INT PRIMARY KEY,
  target_career VARCHAR(120),
  bio TEXT,
  skills_cache JSON,
  target_date DATE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
