import { VocabStats } from "./VocabStats";
import { useT } from "../lib/i18n";

// Its own tab, deliberately away from the study deck: the tally lists each
// word alongside its meaning, which would give the answers away mid-session.
export function StatsMode() {
  const t = useT();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm shadow-neutral-900/5">
        <h2 className="mb-1 text-sm font-medium text-neutral-700">{t("Words you get wrong", "Yanlış yaptığınız kelimeler")}</h2>
        <p className="mb-3 text-xs text-neutral-400">
          {t(
            "Every graded attempt counts — flip cards, typed answers and grammar sentences.",
            "Değerlendirilen her deneme sayılır — çevirmeli kartlar, yazılan cevaplar ve dilbilgisi cümleleri."
          )}
        </p>
        <VocabStats />
      </div>
    </div>
  );
}
