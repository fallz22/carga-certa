/*
# Create workout tracking tables (single-tenant, no auth)

1. New Tables
- `exercises`
  - `id` (uuid, primary key, auto-generated)
  - `slug` (text, unique, not null) — stable identifier used in URLs, e.g. "supino-reto"
  - `name` (text, not null) — display name shown to the user, e.g. "Supino reto"
  - `is_default` (boolean, not null, default false) — marks the three built-in exercises
  - `created_at` (timestamp with time zone, default now())
- `workout_sets`
  - `id` (uuid, primary key, auto-generated)
  - `exercise_id` (uuid, not null, foreign key to `exercises.id`, cascade delete — removing an exercise removes its sets)
  - `performed_on` (date, not null) — the day the set was performed
  - `weight_kg` (numeric(6,2), not null) — load lifted in kilograms
  - `reps` (integer, not null, check > 0) — repetitions performed
  - `created_at` (timestamp with time zone, default now())

2. Indexes
- `workout_sets_exercise_id_idx` on `workout_sets (exercise_id, performed_on desc)` for history queries.
- `workout_sets_recent_idx` on `workout_sets (performed_on desc)` for latest-set lookups.

3. Security
- Enable RLS on both tables.
- Grant SELECT/INSERT/DELETE to `anon` + `authenticated` (no-auth app; data is intentionally shared on this device).
- Policies allow anon + authenticated full CRUD because the app has no sign-in.
- Note: no UPDATE policy/grant — recorded sets and exercises are immutable; corrections happen by deleting.

4. Notes
- Defaults are seeded in a follow-up migration with explicit fixed UUIDs so rebuilds are deterministic.
*/

CREATE TABLE IF NOT EXISTS exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workout_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id uuid NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  performed_on date NOT NULL,
  weight_kg numeric(6, 2) NOT NULL,
  reps integer NOT NULL CHECK (reps > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS workout_sets_exercise_id_idx
  ON workout_sets (exercise_id, performed_on DESC);

CREATE INDEX IF NOT EXISTS workout_sets_recent_idx
  ON workout_sets (performed_on DESC);

ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sets ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON exercises TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON workout_sets TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_exercises" ON exercises;
CREATE POLICY "anon_select_exercises" ON exercises
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_exercises" ON exercises;
CREATE POLICY "anon_insert_exercises" ON exercises
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_exercises" ON exercises;
CREATE POLICY "anon_delete_exercises" ON exercises
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_workout_sets" ON workout_sets;
CREATE POLICY "anon_select_workout_sets" ON workout_sets
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_workout_sets" ON workout_sets;
CREATE POLICY "anon_insert_workout_sets" ON workout_sets
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_workout_sets" ON workout_sets;
CREATE POLICY "anon_delete_workout_sets" ON workout_sets
FOR DELETE TO anon, authenticated USING (true);