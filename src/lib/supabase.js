import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qvdabcasmwhejqdnwvzm.supabase.co';

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_Wot9VHWYlf7tXMQDPIUpqw_40UG7gB0';

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('http') &&
  !SUPABASE_URL.includes('PASTE_YOUR') &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_ANON_KEY.includes('PASTE_YOUR');

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export function formatRupees(amount) {
  const numeric = Number(amount || 0);
  return `₹${numeric.toFixed(2)}`;
}
