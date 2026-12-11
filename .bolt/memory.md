# Project memory

## Product intent & audience

- "Carga Certa" — workout tracking PWA (pt-BR): users log exercise sets with date, load (carga), and reps.
- It's a PWA: installable on mobile home screen and works offline.
- Audience: single-user / personal fitness use; no authentication in the app (by design so far).
- Originally used localStorage; migrated to Supabase for real persistence across devices/browsers.

## Brand personality & voice

- Portuguese (pt-BR) UI and user communication.
- App name: "Carga Certa".

## Visual design & UX direction

- Inferred screens: exercise management (default exercises seeded) and set logging (list of recorded series).
- Loading and error states expected in UI; `addExercise` flow is async and should surface failures to the user.

## Decisions, constraints & rationale

- Stack: Next.js + Supabase; Supabase credentials come from environment (.env not present locally; variables injected via environment).
- Data model: two tables — `exercises` (three seeded defaults with fixed IDs: Supino reto, Leg press, Remada baixa) and a `sets`/series table (date, load, reps) referencing exercises.
- Store rewritten to read/write Supabase while keeping the same interface used by screens (minimal component churn; async `addExercise`).
- RLS enabled with open (permissive) policies intentionally — no login exists; accepted trade-off flagged as expected linter warnings.
- Hardcoded demo data (Nov/Dec sample sets) removed intentionally; database starts empty.
- Build verified passing after migration and store rewrite.
- PWA capabilities (installability, offline) are an existing feature; changes must preserve them.

## Open questions & assumptions

- Should the old demo series data (Nov/Dec) be migrated into the database? Offered to the user; no answer yet.
- No auth — unclear if user will want accounts/RLS per user later.
- Exercise deletion/editing behavior and cascade rules between exercises and sets not yet specified.
- User asked to "modify the PWA" but hasn't yet specified what change they want (layout, feature like edit/delete series, name/icon, etc.).