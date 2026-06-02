-- Run this once if auth still fails (MySQL / phpMyAdmin)
USE skill;

-- Add missing columns to your existing users table
ALTER TABLE users ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY FIRST;
-- If id already exists, skip the line above and run only what you need:

ALTER TABLE users ADD COLUMN email VARCHAR(120) NULL;
ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL;
ALTER TABLE users ADD COLUMN role ENUM('user', 'admin') DEFAULT 'user';
ALTER TABLE users ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NULL;

-- Optional: hash existing plain passwords (or ask users to re-register)
-- UPDATE users SET password_hash = password WHERE password_hash IS NULL;
