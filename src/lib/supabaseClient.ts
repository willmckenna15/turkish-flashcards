import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in."
  );
}

// Same key supabase-js derives by default, spelled out so AuthContext can read
// the persisted session directly when the client can't refresh it offline.
export const authStorageKey = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;

export const supabase = createClient(url, anonKey, {
  auth: { storageKey: authStorageKey },
});
