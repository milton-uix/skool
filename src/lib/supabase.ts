// src/lib/supabase.ts
// Supabase client for the Skool app (frontend)
// Uses anon key only; service‑role key lives in Edge Functions.
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Export the auth helper for Edge Functions (will be used via RPC)
export type SupabaseClient = typeof supabase;
