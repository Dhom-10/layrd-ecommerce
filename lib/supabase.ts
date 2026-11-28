import { createClient } from "@supabase/supabase-js";

/**
 * Browser-safe Supabase client.
 * The URL and publishable key are public by design (security comes from Row Level Security
 * in the database), so they have defaults here. Override them in .env.local if the project changes.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://isknpmkiecktdchfobhu.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_qmUKG7Rr3elrfT9STXC83w_bu_kpTai";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
