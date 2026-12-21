import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// A password reset link should open /reset-password. If that address isn't in
// Supabase's Redirect URLs list, Supabase opens the home page instead, already
// logged in, and the user would never be asked for a new password. So send any
// reset link to the right page. This must run before createClient, which reads
// the login token from the address and then removes it.
if (window.location.hash.includes('type=recovery') && window.location.pathname !== '/reset-password') {
  window.history.replaceState(null, '', `/reset-password${window.location.hash}`)
}

// <Database> lets TypeScript check table and column names in every query.
export const supabase = createClient<Database>(supabaseUrl, supabaseKey)

