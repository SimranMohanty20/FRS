# 🏋️ Fitness Record System (FRS)

A full-stack web application to log, track, and analyze your fitness activities.

## Tech Stack

| Layer    | Tech              |
|----------|-------------------|
| Frontend | React 18, Recharts|
| Backend  | Node.js, Express  |
| Database | SQLite (better-sqlite3) |

## Project Structure

```
frs/
├── frontend/        # React app
│   └── src/
│       ├── pages/   # Dashboard, Workouts, Goals, Progress, Activities, Users
│       ├── App.js
│       ├── api.js
│       └── index.css
└── backend/
    ├── server.js    # Express API
    ├── db/
    │   └── database.js  # SQLite setup + seeding
    └── fitness.db   # Created automatically on first run
```

## Quick Start

### 1. Start Backend

```bash
cd backend
npm install
npm start
# Runs on http://localhost:5000
```

### 2. Start Frontend

```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

## Features

- **Dashboard** — Stats overview, charts, recent workouts
- **Workouts** — Log, edit, delete workout sessions with date filtering
- **Progress** — Weekly & daily charts, category breakdown
- **Goals** — Set and track fitness goals with progress bars
- **Activity Library** — 28+ pre-loaded exercises across Cardio, Strength, Calisthenics, Yoga, Sports
- **Profiles** — Multi-user support with BMI display

## API Endpoints

```
GET    /api/users             - List all users
POST   /api/users             - Create user
PUT    /api/users/:id         - Update user
DELETE /api/users/:id         - Delete user

GET    /api/activities        - List activities (optional ?category=)
GET    /api/activities/categories

GET    /api/workouts          - List workouts (?user_id=&from=&to=)
POST   /api/workouts          - Add workout
PUT    /api/workouts/:id      - Update workout
DELETE /api/workouts/:id      - Delete workout

GET    /api/goals/:user_id    - List goals
POST   /api/goals             - Add goal
PUT    /api/goals/:id         - Update goal
DELETE /api/goals/:id         - Delete goal

GET    /api/stats/:user_id    - Dashboard stats
```
