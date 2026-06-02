const bcrypt = require("bcryptjs");
const { query } = require("../config/database");
const { getUserColumns } = require("../config/migrateUsers");
const { signToken } = require("../middleware/auth");
const { isDbUnavailable } = require("../data/demoData");
const demoAuth = require("../data/demoAuthStore");

function tokenUser(user) {
  return signToken({ id: user.id, username: user.username, role: user.role || "user" });
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email || null,
    role: user.role || "user",
    profile_image: user.profile_image || null,
  };
}

async function register(req, res) {
  const { username, email, password, profileImage } = req.body;

  if (!username?.trim() || !password || password.length < 6) {
    return res.status(400).json({
      error: "Username and password (min 6 characters) are required",
    });
  }

  try {
    const cols = await getUserColumns();
    const name = username.trim();
    const emailValue = email?.trim() || "";
    let existing;
    if (cols.has("email") && emailValue) {
      existing = await query(
        "SELECT id, username, email FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)",
        [name, emailValue]
      );
    } else {
      existing = await query(
        "SELECT id, username FROM users WHERE LOWER(username) = LOWER(?)",
        [name]
      );
    }

    if (existing.length > 0) {
      const usernameTaken = existing.some(
        (u) => (u.username || "").toLowerCase() === name.toLowerCase()
      );
      if (usernameTaken) {
        return res.status(409).json({ error: "Username already exists. Please sign in instead." });
      }
      return res.status(409).json({ error: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (cols.has("password_hash")) {
      const fields = ["username", "password_hash"];
      const values = [name, passwordHash];
      if (cols.has("email") && email?.trim()) {
        fields.push("email");
        values.push(email.trim());
      }
      if (cols.has("role")) {
        fields.push("role");
        values.push("user");
      }
      const placeholders = fields.map(() => "?").join(", ");
      const result = await query(
        `INSERT INTO users (${fields.join(", ")}) VALUES (${placeholders})`,
        values
      );
      return finishRegister(res, result.insertId, name, profileImage);
    }

    if (cols.has("password")) {
      const result = await query(
        "INSERT INTO users (username, password) VALUES (?, ?)",
        [name, passwordHash]
      );
      let userId = result.insertId;
      if (!userId && cols.has("id")) {
        const rows = await query("SELECT id FROM users WHERE username = ?", [name]);
        userId = rows[0]?.id;
      }
      return finishRegister(res, userId || name, name, profileImage);
    }

    return res.status(500).json({ error: "Database setup incomplete. Run database/schema.sql" });
  } catch (err) {
    if (!isDbUnavailable(err)) throw err;
    const user = await demoAuth.registerUser({ username, email, password, profileImage });
    const token = tokenUser(user);
    return res.status(201).json({
      message: "Account created (demo mode — MySQL off)",
      token,
      user: publicUser(user),
    });
  }
}

async function finishRegister(res, id, username, profileImage) {
  const userId = typeof id === "number" ? id : null;
  if (profileImage && userId) {
    try {
      await query(
        `INSERT INTO user_profiles (user_id, profile_image) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE profile_image = VALUES(profile_image)`,
        [userId, profileImage]
      );
    } catch {
      /* optional */
    }
  }
  const token = signToken({ id: userId || username, username, role: "user" });
  res.status(201).json({
    message: "Account created",
    token,
    user: {
      id: userId,
      username,
      role: "user",
      profile_image: profileImage || null,
    },
  });
}

async function login(req, res) {
  const { username, password } = req.body;
  const name = (username || "").trim();

  if (!name || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const adminUser = process.env.ADMIN_USERNAME || "admin";
  const adminPass = process.env.ADMIN_PASSWORD || "admin";

  if (name.toLowerCase() === adminUser.toLowerCase() && password === adminPass) {
    const token = signToken({ id: 0, username: adminUser, role: "admin" });
    return res.json({
      token,
      user: { id: 0, username: adminUser, role: "admin" },
    });
  }

  try {
    const cols = await getUserColumns();
    const selectCols = ["id", "username"];
    if (cols.has("email")) selectCols.push("email");
    if (cols.has("password_hash")) selectCols.push("password_hash");
    if (cols.has("password")) selectCols.push("password");
    if (cols.has("role")) selectCols.push("role");

    const users = await query(
      `SELECT ${selectCols.join(", ")} FROM users WHERE LOWER(username) = LOWER(?)`,
      [name]
    );

    if (users.length > 0) {
      const user = users[0];
      let valid = false;

      if (user.password_hash) {
        valid = await bcrypt.compare(password, user.password_hash);
      } else if (user.password) {
        valid = user.password.startsWith("$2")
          ? await bcrypt.compare(password, user.password)
          : password === user.password;
      }

      if (valid) {
        const role = user.role || "user";
        const token = signToken({ id: user.id, username: user.username, role });
        return res.json({ token, user: { id: user.id, username: user.username, email: user.email || null, role } });
      }
    }
  } catch (err) {
    if (!isDbUnavailable(err)) throw err;
  }

  const demoUser = await demoAuth.loginUser(name, password);
  if (demoUser) {
    const token = tokenUser(demoUser);
    return res.json({ token, user: publicUser(demoUser) });
  }

  return res.status(401).json({
    error: "Wrong username or password. New user? Register first. Admin: admin / admin",
  });
}

async function me(req, res) {
  if (req.user.role === "admin") {
    return res.json({ id: 0, username: req.user.username, role: "admin" });
  }

  const demoUser = demoAuth.getUserById(req.user.id);
  if (demoUser) {
    return res.json(publicUser(demoUser));
  }

  try {
    const cols = await getUserColumns();
    const selectCols = ["id", "username"];
    if (cols.has("email")) selectCols.push("email");
    if (cols.has("role")) selectCols.push("role");
    if (cols.has("created_at")) selectCols.push("created_at");

    const users = await query(
      `SELECT ${selectCols.join(", ")} FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json(users[0]);
  } catch (err) {
    if (isDbUnavailable(err) && req.user.username) {
      return res.json({ id: req.user.id, username: req.user.username, role: "user" });
    }
    throw err;
  }
}

module.exports = { register, login, me };
