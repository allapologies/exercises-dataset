-- ── exercises ────────────────────────────────────────────────────────────
-- One row per exercise, imported verbatim from data/exercises.json.
CREATE TABLE IF NOT EXISTS exercises (
  id                 TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  category           TEXT NOT NULL,
  body_part          TEXT NOT NULL,
  equipment          TEXT NOT NULL,
  target             TEXT NOT NULL,
  muscle_group       TEXT,
  secondary_muscles  TEXT,
  instructions_en    TEXT,
  instructions_es    TEXT,
  instructions_it    TEXT,
  instructions_tr    TEXT,
  instructions_ru    TEXT,
  instructions_zh    TEXT,
  steps_en           TEXT,
  steps_es           TEXT,
  steps_it           TEXT,
  steps_tr           TEXT,
  steps_ru           TEXT,
  steps_zh           TEXT,
  media_id           TEXT,
  created_at         TEXT
);
CREATE INDEX IF NOT EXISTS idx_exercises_category  ON exercises(category);
CREATE INDEX IF NOT EXISTS idx_exercises_equipment ON exercises(equipment);
CREATE INDEX IF NOT EXISTS idx_exercises_target    ON exercises(target);

-- ── workout_plans ────────────────────────────────────────────────────────
-- Single user => at most one "active" plan governs the calendar, but history
-- of older plans is kept rather than deleted.
CREATE TABLE IF NOT EXISTS workout_plans (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  goals           TEXT NOT NULL,
  equipment       TEXT NOT NULL,
  days_per_week   INTEGER NOT NULL,
  emphasis        TEXT,
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── plan_workout_days ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS plan_workout_days (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id         INTEGER NOT NULL REFERENCES workout_plans(id) ON DELETE CASCADE,
  day_index       INTEGER NOT NULL,
  label           TEXT NOT NULL,
  body_parts      TEXT NOT NULL,
  UNIQUE(plan_id, day_index)
);

-- ── plan_exercise_items ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS plan_exercise_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_workout_day_id INTEGER NOT NULL REFERENCES plan_workout_days(id) ON DELETE CASCADE,
  exercise_id         TEXT NOT NULL REFERENCES exercises(id),
  order_index         INTEGER NOT NULL,
  target_sets         INTEGER NOT NULL,
  target_reps         TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pei_day ON plan_exercise_items(plan_workout_day_id);

-- ── scheduled_workouts ───────────────────────────────────────────────────
-- Calendar instances: a plan_workout_day materialized onto a concrete date.
CREATE TABLE IF NOT EXISTS scheduled_workouts (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_workout_day_id INTEGER NOT NULL REFERENCES plan_workout_days(id) ON DELETE CASCADE,
  plan_id             INTEGER NOT NULL REFERENCES workout_plans(id) ON DELETE CASCADE,
  scheduled_date      TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'pending',
  completed_at        TEXT,
  UNIQUE(plan_id, scheduled_date)
);
CREATE INDEX IF NOT EXISTS idx_sched_date   ON scheduled_workouts(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_sched_status ON scheduled_workouts(status);
