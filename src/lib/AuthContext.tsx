import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { authStorageKey, supabase } from "./supabaseClient";

// The session supabase-js persisted in localStorage, read directly.
//
// Access tokens last about an hour. When the app opens with an expired one,
// supabase-js tries to refresh it, and offline that refresh fails, so
// getSession() reports no session and the login screen would appear (where
// signing in can't work either). supabase-js keeps the stored session when a
// refresh fails for network reasons and deletes it only when the server
// rejects the refresh token, so whatever is still stored here is a session
// that just couldn't be renewed yet. Using it keeps Vocab Study (which runs
// off the local word mirror) usable offline; Supabase calls fail until a
// refresh succeeds, and the offline write queue already retries those.
function readStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(authStorageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session> | null;
    if (!parsed?.access_token || !parsed.refresh_token || !parsed.user?.id) return null;
    return parsed as Session;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Start from the stored session so the app opens immediately: offline,
  // getSession() keeps retrying the token refresh for up to ~30s before it
  // gives up, and there's no reason to sit on "Loading…" for that.
  const [session, setSession] = useState<Session | null>(readStoredSession);
  const [loading, setLoading] = useState(() => readStoredSession() === null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? readStoredSession());
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Only an explicit sign-out (including the server rejecting the refresh
      // token, which clears storage) ends the session; a null from a failed
      // offline refresh falls back to the stored one.
      setSession(newSession ?? (event === "SIGNED_OUT" ? null : readStoredSession()));
    });

    // Back online: renew the token straight away rather than waiting for the
    // next Supabase call. Success fires TOKEN_REFRESHED; a rejected refresh
    // token fires SIGNED_OUT and returns to the login screen.
    function handleOnline() {
      void supabase.auth.getSession();
    }
    window.addEventListener("online", handleOnline);

    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  async function signUp(email: string, password: string) {
    const { error } = await supabase.auth.signUp({ email, password });
    return error?.message ?? null;
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error?.message ?? null;
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, loading, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
