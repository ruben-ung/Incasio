import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** null until the project is connected to Supabase (env vars set in Vercel / .env.local). */
export const supabase = url && key ? createClient(url, key) : null;
