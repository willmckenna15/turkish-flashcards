import type { ReactNode } from "react";
import { useAuth } from "../lib/AuthContext";
import { useWords } from "../lib/WordsContext";
import { LanguageToggle, useT } from "../lib/i18n";

export type Tab = "words" | "vocab" | "grammar" | "stats";

interface LayoutProps {
  tab: Tab;
  onTabChange: (tab: Tab) => void;
  children: ReactNode;
}

// `short` is used on phones, where the full labels wrap the tabs onto a
// second row.
const tabs: { id: Tab; label: [string, string]; short: [string, string] }[] = [
  { id: "words", label: ["Words", "Kelimeler"], short: ["Words", "Kelimeler"] },
  { id: "vocab", label: ["Vocab study", "Kelime çalış"], short: ["Vocab", "Çalış"] },
  { id: "grammar", label: ["Grammar practice", "Dilbilgisi alıştırması"], short: ["Grammar", "Dilbilgisi"] },
  { id: "stats", label: ["Vocab stats", "Kelime istatistikleri"], short: ["Stats", "İstatistik"] },
];

function SyncStatus() {
  const { isOnline, pendingWriteCount, syncBlockedReason } = useWords();
  const t = useT();

  if (isOnline && pendingWriteCount === 0) return null;

  // A blocked queue isn't slow, it's stuck — saying "Syncing…" forever just
  // leaves you watching a spinner that will never finish.
  const blocked = isOnline && syncBlockedReason !== null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        blocked
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : isOnline
            ? "border-amber-200 bg-amber-50 text-amber-700"
            : "border-neutral-200 bg-neutral-100 text-neutral-500"
      }`}
      title={
        blocked
          ? syncBlockedReason
          : isOnline
            ? t(
                `Syncing ${pendingWriteCount} change${pendingWriteCount === 1 ? "" : "s"}…`,
                `${pendingWriteCount} değişiklik eşitleniyor…`
              )
            : t(
                "Offline — changes are saved on this device and will sync once you're back online.",
                "Çevrimdışı — değişiklikler bu cihaza kaydedilir ve tekrar çevrimiçi olunca eşitlenir."
              )
      }
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          blocked ? "bg-rose-500" : isOnline ? "bg-amber-500" : "bg-neutral-400"
        }`}
      />
      {blocked
        ? t(`${pendingWriteCount} can't sync`, `${pendingWriteCount} eşitlenemiyor`)
        : isOnline
          ? t(`Syncing ${pendingWriteCount}…`, `${pendingWriteCount} eşitleniyor…`)
          : pendingWriteCount > 0
            ? t(`Offline · ${pendingWriteCount} pending`, `Çevrimdışı · ${pendingWriteCount} bekliyor`)
            : t("Offline", "Çevrimdışı")}
    </span>
  );
}

export function Layout({ tab, onTabChange, children }: LayoutProps) {
  const { signOut } = useAuth();
  const t = useT();

  return (
    <div className="min-h-screen">
      <header className="border-b border-neutral-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <img src="/icon.svg" alt="" className="h-7 w-7 shrink-0 rounded-lg shadow-sm shadow-red-900/20" />
              <h1 className="text-base font-semibold tracking-tight text-neutral-900">Türkçe</h1>
              <SyncStatus />
            </div>
            <div className="flex items-center gap-3 sm:hidden">
              <LanguageToggle />
              <button
                type="button"
                onClick={signOut}
                className="text-sm text-neutral-400 transition hover:text-neutral-700"
              >
                {t("Sign out", "Çıkış yap")}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <nav className="flex flex-wrap gap-1">
              {tabs.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onTabChange(entry.id)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    tab === entry.id
                      ? "bg-red-700 text-white shadow-sm shadow-red-900/20"
                      : "text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  <span className="sm:hidden">{t(...entry.short)}</span>
                  <span className="hidden sm:inline">{t(...entry.label)}</span>
                </button>
              ))}
            </nav>
            <div className="hidden shrink-0 sm:block">
              <LanguageToggle />
            </div>
            <button
              type="button"
              onClick={signOut}
              className="hidden shrink-0 text-sm text-neutral-400 transition hover:text-neutral-700 sm:block"
            >
              {t("Sign out", "Çıkış yap")}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-3 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
