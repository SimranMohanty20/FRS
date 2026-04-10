const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'fitness.db');

function initDB() {
  const db = new Database(DB_PATH);

  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER,
      weight REAL,
      height REAL,
      goal TEXT DEFAULT 'general',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      muscles_worked TEXT,
      calories_per_min REAL DEFAULT 5,
      difficulty TEXT DEFAULT 'beginner'
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      activity_id INTEGER NOT NULL,
      duration_min INTEGER NOT NULL,
      sets INTEGER,
      reps INTEGER,
      weight_used REAL,
      notes TEXT,
      workout_date TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (activity_id) REFERENCES activities(id)
    );

    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      target_value REAL,
      current_value REAL DEFAULT 0,
      unit TEXT,
      deadline TEXT,
      achieved INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Seed activities if empty
  const count = db.prepare('SELECT COUNT(*) as c FROM activities').get();
  if (count.c === 0) {
    const insert = db.prepare(`
      INSERT INTO activities (name, category, description, muscles_worked, calories_per_min, difficulty)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const activities = [
      // Cardio
      ['Running', 'Cardio', 'Outdoor or treadmill running', 'Legs, Core', 11, 'beginner'],
      ['Cycling', 'Cardio', 'Biking or stationary cycling', 'Legs, Glutes', 9, 'beginner'],
      ['Jump Rope', 'Cardio', 'Skipping rope exercise', 'Full Body', 12, 'beginner'],
      ['Swimming', 'Cardio', 'Pool or open water swimming', 'Full Body', 10, 'beginner'],
      ['HIIT', 'Cardio', 'High intensity interval training', 'Full Body', 14, 'intermediate'],
      ['Rowing', 'Cardio', 'Rowing machine or water rowing', 'Back, Arms, Legs', 8, 'intermediate'],

      // Strength
      ['Push-ups', 'Strength', 'Bodyweight chest press', 'Chest, Triceps, Shoulders', 7, 'beginner'],
      ['Pull-ups', 'Strength', 'Vertical pulling movement', 'Back, Biceps', 8, 'intermediate'],
      ['Squats', 'Strength', 'Lower body compound movement', 'Quads, Glutes, Hamstrings', 6, 'beginner'],
      ['Deadlift', 'Strength', 'Posterior chain compound lift', 'Back, Glutes, Hamstrings', 7, 'advanced'],
      ['Bench Press', 'Strength', 'Horizontal pushing with barbell', 'Chest, Triceps, Shoulders', 6, 'intermediate'],
      ['Overhead Press', 'Strength', 'Vertical pushing movement', 'Shoulders, Triceps', 6, 'intermediate'],
      ['Barbell Rows', 'Strength', 'Horizontal pulling with barbell', 'Back, Biceps', 6, 'intermediate'],
      ['Lunges', 'Strength', 'Single leg lower body exercise', 'Quads, Glutes', 5, 'beginner'],
      ['Plank', 'Strength', 'Core stabilization hold', 'Core, Shoulders', 4, 'beginner'],

      // Calisthenics
      ['Dips', 'Calisthenics', 'Parallel bar pressing movement', 'Chest, Triceps', 6, 'intermediate'],
      ['Muscle-up', 'Calisthenics', 'Advanced pull-up to dip transition', 'Back, Chest, Arms', 9, 'advanced'],
      ['L-sit', 'Calisthenics', 'Core compression hold', 'Core, Triceps', 5, 'advanced'],
      ['Handstand Push-up', 'Calisthenics', 'Inverted pressing movement', 'Shoulders, Triceps', 8, 'advanced'],
      ['Dragon Flag', 'Calisthenics', 'Advanced core exercise', 'Core', 7, 'advanced'],

      // Yoga
      ['Sun Salutation', 'Yoga', 'Full body yoga flow sequence', 'Full Body', 4, 'beginner'],
      ['Warrior Poses', 'Yoga', 'Standing strength yoga poses', 'Legs, Core', 3, 'beginner'],
      ['Downward Dog', 'Yoga', 'Hamstring and shoulder stretch', 'Shoulders, Hamstrings', 3, 'beginner'],

      // Sports
      ['Football', 'Sports', 'Team sport with running and kicking', 'Full Body', 9, 'intermediate'],
      ['Basketball', 'Sports', 'Team sport with running and jumping', 'Full Body', 8, 'intermediate'],
      ['Badminton', 'Sports', 'Racket sport', 'Arms, Legs', 7, 'beginner'],

      // Walking
      ['Walking', 'Cardio', 'Casual or brisk walking', 'Legs', 4, 'beginner'],
      ['Hiking', 'Cardio', 'Trail or mountain hiking', 'Legs, Core', 6, 'beginner'],
    ];
    const insertMany = db.transaction((acts) => {
      for (const a of acts) insert.run(...a);
    });
    insertMany(activities);
  }

  return db;
}

module.exports = { initDB, DB_PATH };
