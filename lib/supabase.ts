import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://localhost:54321'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'local-build-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
})

export type ExerciseRow = { id: string; slug: string; name: string; is_default: boolean }
export type WorkoutSetRow = {
  id: string
  exercise_id: string
  performed_on: string
  weight_kg: number
  reps: number
}
