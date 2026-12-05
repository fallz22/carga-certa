/*
# Seed default exercises

1. Data
- Inserts the three built-in exercises with fixed, explicit UUIDs so a database
  rebuild produces identical rows:
  - supino-reto ("Supino reto")
  - leg-press ("Leg press")
  - remada-baixa ("Remada baixa")
  - agachamento-livre example is NOT seeded; users add custom exercises in-app.

2. Security
- No changes; exercises table policies from the previous migration apply.

3. Notes
- Idempotent: ON CONFLICT (slug) DO NOTHING, safe to re-run.
*/

INSERT INTO exercises (id, slug, name, is_default) VALUES
  ('11111111-1111-4111-8111-111111111111', 'supino-reto', 'Supino reto', true),
  ('22222222-2222-4222-8222-222222222222', 'leg-press', 'Leg press', true),
  ('33333333-3333-4333-8333-333333333333', 'remada-baixa', 'Remada baixa', true)
ON CONFLICT (slug) DO NOTHING;