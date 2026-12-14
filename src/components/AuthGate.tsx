import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "../lib/AuthContext";
import { LanguageToggle, useT, type Translate } from "../lib/i18n";

// Supabase's auth errors arrive in English; the usual ones get a translation
// (and a network failure a clearer message than "fetch failed").
function friendlyAuthError(message: string, t: Translate): string {
  const m = message.toLowerCase();
  if (/fetch|network|load failed/.test(m)) {
    return t(
      "Can't reach the server. Check your internet connection and try again.",
      "Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edip tekrar deneyin."
    );
  }
  if (m.includes("invalid login credentials")) {
    return t("Wrong email or password.", "E-posta veya şifre hatalı.");
  }
  if (m.includes("email not confirmed")) {
    return t(
      "Your email isn't confirmed yet — check your inbox for the link.",
      "E-posta adresiniz henüz onaylanmadı — gelen kutunuzdaki bağlantıya tıklayın."
    );
  }
  if (m.includes("already registered")) {
    return t("There's already an account with this email.", "Bu e-posta ile zaten bir hesap var.");
  }
  if (m.includes("password") && m.includes("6")) {
    return t("Password must be at least 6 characters.", "Şifre en az 6 karakter olmalı.");
  }
  return message;
}

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, signIn, signUp } = useAuth();
  const t = useT();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-neutral-400">{t("Loading…", "Yükleniyor…")}</div>;
  }

  if (user) return <>{children}</>;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    const fn = mode === "signin" ? signIn : signUp;
    const message = await fn(email, password);
    setSubmitting(false);
    if (message) {
      setError(friendlyAuthError(message, t));
    } else if (mode === "signup") {
      setInfo(
        t(
          "Account created. Check your email to confirm, then sign in.",
          "Hesap oluşturuldu. Onaylamak için e-postanızı kontrol edin, ardından giriş yapın."
        )
      );
      setMode("signin");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="relative w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-lg shadow-neutral-900/5">
        <LanguageToggle className="absolute right-5 top-5" />
        <img src="/icon.svg" alt="" className="mb-4 h-9 w-9 rounded-lg shadow-sm shadow-red-900/20" />
        <h1 className="mb-1 text-lg font-semibold tracking-tight text-neutral-900">Türkçe</h1>
        <p className="mb-6 text-sm text-neutral-500">
          {mode === "signin"
            ? t("Sign in to your word lists.", "Kelime listelerinize giriş yapın.")
            : t("Create an account to get started.", "Başlamak için bir hesap oluşturun.")}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder={t("Email", "E-posta")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-neutral-300 px-3 py-2 text-base outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder={t("Password", "Şifre")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-neutral-300 px-3 py-2 text-base outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
          />

          {error && <p className="text-sm text-rose-600">{error}</p>}
          {info && <p className="text-sm text-emerald-700">{info}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 rounded-md bg-red-700 px-3 py-2 text-sm font-medium text-white shadow-sm shadow-red-900/20 transition hover:bg-red-800 disabled:opacity-50"
          >
            {submitting
              ? t("Please wait…", "Lütfen bekleyin…")
              : mode === "signin"
                ? t("Sign in", "Giriş yap")
                : t("Sign up", "Kayıt ol")}
          </button>
        </form>

        <button
          type="button"
          className="mt-4 text-sm text-neutral-500 hover:text-neutral-800"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
            setInfo(null);
          }}
        >
          {mode === "signin"
            ? t("Need an account? Sign up", "Hesabınız yok mu? Kayıt olun")
            : t("Already have an account? Sign in", "Zaten hesabınız var mı? Giriş yapın")}
        </button>
      </div>
    </div>
  );
}
