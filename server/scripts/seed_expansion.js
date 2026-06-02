require("dotenv").config({ path: require('path').resolve(__dirname, "../../.env") });
const { query, pool } = require("../config/database");

async function runSQL() {
  const careers = [
    { name: 'Mobile App Developer', skills: ['Java/Kotlin', 'Swift', 'React Native', 'Mobile UI/UX', 'APIs'] },
    { name: 'Cybersecurity Analyst', skills: ['Networking', 'Linux', 'Ethical Hacking', 'Cryptography', 'Risk Management'] }
  ];

  try {
    await query(`
      CREATE TABLE IF NOT EXISTS career_skills (
        id INT AUTO_INCREMENT PRIMARY KEY,
        career_name VARCHAR(120) NOT NULL,
        skill_name VARCHAR(120) NOT NULL,
        priority INT DEFAULT 1,
        UNIQUE KEY unique_career_skill (career_name, skill_name)
      );
    `);
    
    await query(`
      CREATE TABLE IF NOT EXISTS job_roles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        career_name VARCHAR(120) NOT NULL,
        title VARCHAR(200) NOT NULL,
        description VARCHAR(500)
      );
    `);

    for (const c of careers) {
      let p = 1;
      for (const s of c.skills) {
        await query(`INSERT IGNORE INTO career_skills (career_name, skill_name, priority) VALUES (?, ?, ?)`, [c.name, s, p++]);
      }
    }
    
    await query(`INSERT IGNORE INTO job_roles (career_name, title, description) VALUES (?, ?, ?)`, ['Mobile App Developer', 'iOS Developer', 'Build native apps for Apple ecosystems']);
    await query(`INSERT IGNORE INTO job_roles (career_name, title, description) VALUES (?, ?, ?)`, ['Cybersecurity Analyst', 'Security Engineer', 'Protect digital infrastructure and data']);
    
    console.log("Success: Careers expansion seeded into database.");
  } catch (err) {
    console.error("Failed to insert expansion seed.", err);
  } finally {
    if(pool && pool.end) pool.end();
  }
}
runSQL();
