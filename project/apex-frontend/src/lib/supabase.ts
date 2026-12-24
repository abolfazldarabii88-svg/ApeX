import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// A harmless client keeps optional account/catalog screens from crashing in demo-only mode.
const clientUrl = supabaseUrl || "https://demo-apex.invalid";
const clientKey = supabaseAnonKey || "demo-anon-key-not-for-production";

const fetchWithTimeout = (url: RequestInfo | URL, options?: RequestInit) =>
  fetch(url, { ...options, signal: AbortSignal.timeout(2500) });

export const supabase = createClient<Database>(clientUrl, clientKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  global: { fetch: fetchWithTimeout },
});
