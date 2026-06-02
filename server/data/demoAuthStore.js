const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const FILE = path.join(__dirname, "demoUsers.json");
let users = [];
let nextId = 1000;

function load() {
  try {
    if (fs.existsSync(FILE)) {
      const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
      users = data.users || [];
      nextId = data.nextId || 1000;
    }
  } catch {
    users = [];
  }
}

function save() {
  try {
    fs.writeFileSync(FILE, JSON.stringify({ users, nextId }, null, 2));
  } catch {
    /* ignore */
  }
}

load();

async function registerUser({ username, email, password, profileImage }) {
  const name = username.trim();
  const lower = name.toLowerCase();
  if (users.some((u) => u.usernameLower === lower)) {
    const err = new Error("Username already exists. Try another name or sign in.");
    err.status = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: nextId++,
    username: name,
    usernameLower: lower,
    email: email?.trim() || null,
    passwordHash,
    profile_image: profileImage || null,
    role: "user",
  };
  users.push(user);
  save();
  return user;
}

async function loginUser(username, password) {
  const lower = username.trim().toLowerCase();
  const user = users.find((u) => u.usernameLower === lower);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? user : null;
}

function getUserById(id) {
  return users.find((u) => u.id === id) || null;
}

function listAllUsers() {
  return users.map(({ id, username, email, role, profile_image }) => ({
    id,
    username,
    email: email || "—",
    role: role || "user",
    profile_image: profile_image || null,
    source: "demo",
  }));
}

module.exports = { registerUser, loginUser, getUserById, listAllUsers };
