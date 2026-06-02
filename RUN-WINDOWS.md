# How to run SkillPath on Windows (PowerShell)

## Your errors explained

| Error | Meaning | Fix |
|-------|---------|-----|
| `ECONNREFUSED 127.0.0.1:3306` | MySQL is **not running** | Start MySQL (step 1 below) |
| `EADDRINUSE :::5000` | Backend already running twice | Close extra terminal or kill port 5000 |
| `user_progress doesn't exist` | Database not fully created | Run schema.sql after MySQL starts |
| `npm start` in project root | Wrong command for UI | Use `cd frontend` then `npm start` |

---

## Step 1 — Start MySQL (required for login/register)

Open **PowerShell as Administrator** and try one of these:

```powershell
net start MySQL80
```

If that fails, try:

```powershell
net start MySQL
```

Or open **Services** (`Win + R` → `services.msc`) → find **MySQL** → **Start**.

Check `.env` in project folder — default is:

```
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=skill
```

If your MySQL root has a password, set `DB_PASSWORD=yourpassword` in `.env`.

---

## Step 2 — Create database (first time only)

```powershell
cd C:\Users\hp\Desktop\skill
mysql -u root -p < database\schema.sql
mysql -u root -p < database\seed.sql
```

(Press Enter if password is empty, or type your MySQL password.)

---

## Step 3 — Install dependencies (first time only)

```powershell
cd C:\Users\hp\Desktop\skill
npm install

cd C:\Users\hp\Desktop\skill\frontend
npm install
```

---

## Step 4 — Run the app (2 terminals)

### Terminal 1 — Backend only

```powershell
cd C:\Users\hp\Desktop\skill
npm run dev
```

Wait until you see: `SkillPath API ... running on http://127.0.0.1:5000`

Do **not** run `npm start` here if `npm run dev` is already running.

### Terminal 2 — Frontend only

```powershell
cd C:\Users\hp\Desktop\skill\frontend
npm start
```

Browser opens: **http://localhost:3000**

---

## If port 5000 is busy

```powershell
netstat -ano | findstr :5000
```

Note the **PID** (last number), then:

```powershell
taskkill /PID 12345 /F
```

Replace `12345` with your PID.

---

## Admin login

- URL: http://localhost:3000/login  
- Username: `admin`  
- Password: `admin`

---

## Quick test

- API health: http://127.0.0.1:5000/api/health  
- App UI: http://localhost:3000
