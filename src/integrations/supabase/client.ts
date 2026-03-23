import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/** False when .env is missing or empty — App shows setup instructions instead of a blank page. */
export const isSupabaseConfigured = Boolean(url && key);

// Placeholder values only used when !isSupabaseConfigured; App does not mount auth until real env is set.
const SUPABASE_URL = url ?? 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY =
  key ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiJ9.placeholder-not-configured';

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
