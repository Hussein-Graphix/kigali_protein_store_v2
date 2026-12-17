import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isValidSupabaseUrl =
  /^https:\/\/.+/.test(supabaseUrl || '') ||
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(supabaseUrl || '');
const isValidAnonKey = Boolean(supabaseAnonKey && !supabaseAnonKey.startsWith('your-'));

export const isSupabaseConfigured = isValidSupabaseUrl && isValidAnonKey;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;
