import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useLocalStorageState } from "./useLocalStorageState";

// The app's interface language. Every piece of UI text is written in both
// languages side by side at the point it's used — `t("Words", "Kelimeler")` —
// rather than through a key lookup, so each English string and its Turkish
// stays together and a missing translation can't slip through unnoticed.
//
// This is only the language of the app's own text. The words being studied
// (a Turkish term and its English meaning) are the learner's data and appear
// as they are in either language.

export type Lang = "en" | "tr";

const STORAGE_KEY = "turkish-flashcards:ui-lang";

function isLang(value: unknown): value is Lang {
  return value === "en" || value === "tr";
}

// A device set to Turkish starts in Turkish; anyone can switch.
function detectLang(): Lang {
  if (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("tr")) {
    return "tr";
  }
  return "en";
}

// For code outside the provider (the startup error screen).
export function storedLang(): Lang {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (isLang(parsed)) return parsed;
  } catch {
    // Fall through to the device language.
  }
  return detectLang();
}

export type Translate = <T>(en: T, tr: T) => T;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translate;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorageState<Lang>(STORAGE_KEY, detectLang(), isLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t: Translate = (en, tr) => (lang === "tr" ? tr : en);

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

export function useT(): Translate {
  return useLanguage().t;
}

// Turkish plural forms don't change with the number ("1 kart", "5 kart"), so
// only the English side needs a singular/plural pair.
export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}

// The EN / TR switch, shown in the header and on the sign-in screen.
export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  return (
    <div
      role="group"
      aria-label={lang === "tr" ? "Arayüz dili" : "Interface language"}
      className={`inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs font-semibold shadow-sm shadow-neutral-900/5 ${className}`}
    >
      {(["en", "tr"] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          title={code === "en" ? "English" : "Türkçe"}
          onClick={() => setLang(code)}
          className={`rounded px-2 py-0.5 transition ${
            lang === code ? "bg-red-700 text-white" : "text-neutral-500 hover:text-neutral-800"
          }`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
