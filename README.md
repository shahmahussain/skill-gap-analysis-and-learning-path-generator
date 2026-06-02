# SkillPath AI

Production-style **skill gap analysis** and **personalized learning path** platform.

## Features

- JWT authentication with bcrypt password hashing
- Smart skill matching (case-insensitive, partial matches)
- Career readiness score and resume score estimate
- Course recommendations grouped by skill with difficulty and duration
- Progress tracking and printable certificates
- Admin panel for careers, skills, and courses
- Mock interview prep module
- Dark / light theme

## Tech stack

| Layer    | Stack                                      |
|----------|--------------------------------------------|
| Frontend | React 19, React Router, Chart.js           |
| Backend  | Node.js, Express 5, JWT, mysql2            |
| Database | MySQL                                      |

## Quick start

### 1. Database

Create the database and seed data (MySQL must be running):

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

If you have an older `users` table with a `password` column, see `database/migrate-legacy.sql`.

### 2. Backend

```bash
cp .env.example .env
# Edit DB_PASSWORD and JWT_SECRET

npm install
npm run dev
```

API: http://127.0.0.1:5000/api/health

### 3. Frontend

```bash
cd frontend
npm install
npm install react-router-dom
npm start
```

App: http://localhost:3000

### Default admin

- Username: `admin`
- Password: `admin`

## API overview

| Method | Endpoint              | Description                |
|--------|-----------------------|----------------------------|
| POST   | `/api/auth/register`  | Create account             |
| POST   | `/api/auth/login`     | Login (returns JWT)        |
| GET    | `/api/careers`        | List career tracks         |
| POST   | `/api/gap/analyze`    | Full gap analysis          |
| GET    | `/api/learning-path`  | Courses for a career       |
| GET    | `/api/jobs`           | Job roles for a career     |
| GET    | `/api/admin/stats`    | Admin analytics            |

Legacy routes (`/user-gap`, `/learning`, `/register`) remain for backward compatibility.

## Project structure

```
skill/
├── server/           # API routes, controllers, middleware
├── database/         # schema.sql, seed.sql
├── frontend/src/
│   ├── api/          # HTTP client
│   ├── context/      # Auth, theme, analysis state
│   ├── pages/        # Route pages
│   └── components/   # Layout, shared UI
└── server.js         # Entry point
```

## License

ISC
