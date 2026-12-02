import { createClient } from '@supabase/supabase-js'

// The one connection to our Supabase project. The URL and publishable key
// are public (they end up in the web page anyway); the database's row level
// security is what keeps each person's todos private.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
