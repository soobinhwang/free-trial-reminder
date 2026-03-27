import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('.env.local에 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY가 필요합니다')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
