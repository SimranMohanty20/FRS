const express = require('express');
const cors = require('cors');
const { initDB } = require('./db/database');

const app = express();
const db = initDB();

app.use(cors());
app.use(express.json());

// ─── USERS ───────────────────────────────────────────────────────────────────
app.get('/api/users', (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.post('/api/users', (req, res) => {
  const { name, age, weight, height, goal } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const result = db.prepare(
    'INSERT INTO users (name, age, weight, height, goal) VALUES (?, ?, ?, ?, ?)'
  ).run(name, age || null, weight || null, height || null, goal || 'general');
  res.status(201).json({ id: result.lastInsertRowid, name, age, weight, height, goal });
});

app.put('/api/users/:id', (req, res) => {
  const { name, age, weight, height, goal } = req.body;
  db.prepare(
    'UPDATE users SET name=?, age=?, weight=?, height=?, goal=? WHERE id=?'
  ).run(name, age, weight, height, goal, req.params.id);
  res.json({ success: true });
});

app.delete('/api/users/:id', (req, res) => {
  db.prepare('DELETE FROM workouts WHERE user_id=?').run(req.params.id);
  db.prepare('DELETE FROM goals WHERE user_id=?').run(req.params.id);
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ─── ACTIVITIES ───────────────────────────────────────────────────────────────
app.get('/api/activities', (req, res) => {
  const { category } = req.query;
  let activities;
  if (category) {
    activities = db.prepare('SELECT * FROM activities WHERE category=? ORDER BY name').all(category);
  } else {
    activities = db.prepare('SELECT * FROM activities ORDER BY category, name').all();
  }
  res.json(activities);
});

app.get('/api/activities/categories', (req, res) => {
  const cats = db.prepare('SELECT DISTINCT category FROM activities ORDER BY category').all();
  res.json(cats.map(c => c.category));
});

// ─── WORKOUTS ────────────────────────────────────────────────────────────────
app.get('/api/workouts', (req, res) => {
  const { user_id, from, to } = req.query;
  let query = `
    SELECT w.*, a.name as activity_name, a.category, a.calories_per_min,
           u.name as user_name,
           ROUND(w.duration_min * a.calories_per_min) as calories_burned
    FROM workouts w
    JOIN activities a ON w.activity_id = a.id
    JOIN users u ON w.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (user_id) { query += ' AND w.user_id=?'; params.push(user_id); }
  if (from)    { query += ' AND w.workout_date>=?'; params.push(from); }
  if (to)      { query += ' AND w.workout_date<=?'; params.push(to); }
  query += ' ORDER BY w.workout_date DESC, w.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

app.post('/api/workouts', (req, res) => {
  const { user_id, activity_id, duration_min, sets, reps, weight_used, notes, workout_date } = req.body;
  if (!user_id || !activity_id || !duration_min || !workout_date)
    return res.status(400).json({ error: 'user_id, activity_id, duration_min, workout_date required' });
  const result = db.prepare(`
    INSERT INTO workouts (user_id, activity_id, duration_min, sets, reps, weight_used, notes, workout_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(user_id, activity_id, duration_min, sets || null, reps || null, weight_used || null, notes || '', workout_date);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put('/api/workouts/:id', (req, res) => {
  const { activity_id, duration_min, sets, reps, weight_used, notes, workout_date } = req.body;
  db.prepare(`
    UPDATE workouts SET activity_id=?, duration_min=?, sets=?, reps=?, weight_used=?, notes=?, workout_date=?
    WHERE id=?
  `).run(activity_id, duration_min, sets, reps, weight_used, notes, workout_date, req.params.id);
  res.json({ success: true });
});

app.delete('/api/workouts/:id', (req, res) => {
  db.prepare('DELETE FROM workouts WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ─── GOALS ───────────────────────────────────────────────────────────────────
app.get('/api/goals/:user_id', (req, res) => {
  const goals = db.prepare('SELECT * FROM goals WHERE user_id=? ORDER BY created_at DESC').all(req.params.user_id);
  res.json(goals);
});

app.post('/api/goals', (req, res) => {
  const { user_id, title, target_value, unit, deadline } = req.body;
  if (!user_id || !title) return res.status(400).json({ error: 'user_id and title required' });
  const result = db.prepare(
    'INSERT INTO goals (user_id, title, target_value, unit, deadline) VALUES (?, ?, ?, ?, ?)'
  ).run(user_id, title, target_value || null, unit || '', deadline || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put('/api/goals/:id', (req, res) => {
  const { title, target_value, current_value, unit, deadline, achieved } = req.body;
  db.prepare(`
    UPDATE goals SET title=?, target_value=?, current_value=?, unit=?, deadline=?, achieved=?
    WHERE id=?
  `).run(title, target_value, current_value, unit, deadline, achieved ? 1 : 0, req.params.id);
  res.json({ success: true });
});

app.delete('/api/goals/:id', (req, res) => {
  db.prepare('DELETE FROM goals WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ─── STATS ───────────────────────────────────────────────────────────────────
app.get('/api/stats/:user_id', (req, res) => {
  const uid = req.params.user_id;
  const totalWorkouts = db.prepare('SELECT COUNT(*) as c FROM workouts WHERE user_id=?').get(uid).c;
  const totalMinutes = db.prepare('SELECT COALESCE(SUM(duration_min),0) as s FROM workouts WHERE user_id=?').get(uid).s;
  const totalCalories = db.prepare(`
    SELECT COALESCE(SUM(w.duration_min * a.calories_per_min),0) as s
    FROM workouts w JOIN activities a ON w.activity_id=a.id WHERE w.user_id=?
  `).get(uid).s;
  const thisWeek = db.prepare(`
    SELECT COUNT(*) as c FROM workouts
    WHERE user_id=? AND workout_date >= date('now','-7 days')
  `).get(uid).c;
  const categoryBreakdown = db.prepare(`
    SELECT a.category, COUNT(*) as count, SUM(w.duration_min) as total_min
    FROM workouts w JOIN activities a ON w.activity_id=a.id
    WHERE w.user_id=? GROUP BY a.category ORDER BY count DESC
  `).all(uid);
  const recentWorkouts = db.prepare(`
    SELECT w.workout_date, a.name as activity, w.duration_min,
           ROUND(w.duration_min * a.calories_per_min) as calories
    FROM workouts w JOIN activities a ON w.activity_id=a.id
    WHERE w.user_id=? ORDER BY w.workout_date DESC LIMIT 7
  `).all(uid);
  const streak = calculateStreak(uid);
  res.json({ totalWorkouts, totalMinutes, totalCalories: Math.round(totalCalories), thisWeek, categoryBreakdown, recentWorkouts, streak });
});

function calculateStreak(uid) {
  const dates = db.prepare(
    "SELECT DISTINCT workout_date FROM workouts WHERE user_id=? ORDER BY workout_date DESC"
  ).all(uid).map(r => r.workout_date);
  if (!dates.length) return 0;
  let streak = 0;
  let current = new Date(); current.setHours(0,0,0,0);
  for (const d of dates) {
    const wd = new Date(d); wd.setHours(0,0,0,0);
    const diff = Math.round((current - wd) / 86400000);
    if (diff > 1) break;
    streak++;
    current = wd;
  }
  return streak;
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FRS Backend running on http://localhost:${PORT}`));
