import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { useWords, type GradeReceipt } from "../lib/WordsContext";
import { useDeckPosition } from "../lib/useDeckPosition";
import { useLocalStorageState } from "../lib/useLocalStorageState";
import { groupByMeaning } from "../lib/wordGroups";
import {
  addedWindowCutoff,
  addedWindowOptions,
  isMissed,
  isWithinAddedWindow,
  latestGradeWrong,
  tallyWordEvents,
  timeFilterCutoff,
  timeFilterOptions,
  type AddedWindow,
} from "../lib/statsFilter";
import { useRound } from "../lib/useRound";
import { topMissedWords } from "../lib/roundStats";
import { answeredToday, practiceStreak, useGame, type GameGain } from "../lib/gamify";
import { EditWordDialog } from "./EditWordDialog";
import { plural, useLanguage, useT, type Translate } from "../lib/i18n";
import { FlashcardDeck } from "./FlashcardDeck";
import { GameBar } from "./GameBar";
import { RoundSummaryModal } from "./RoundSummaryModal";
import { ScopeToggle } from "./ScopeToggle";
import { VocabTypingPractice } from "./VocabTypingPractice";
import type { PracticeMode, StatsTimeFilter, Word } from "../types";

// "Only words I've got wrong at least N times in the past <window>".
// minWrong 0 means off.
interface WrongFilter {
  minWrong: number;
  window: StatsTimeFilter;
}

const defaultWrongFilter: WrongFilter = { minWrong: 0, window: "week" };

function isWrongFilter(value: unknown): value is WrongFilter {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.minWrong === "number" &&
    v.minWrong >= 0 &&
    typeof v.window === "string" &&
    timeFilterOptions.some((opt) => opt.value === v.window)
  );
}

// The slider always offers at least this many steps, so the filter is
// usable before any word has been missed that often.
const MIN_SLIDER_MAX = 5;

function isAddedWindow(value: unknown): value is AddedWindow {
  return typeof value === "string" && addedWindowOptions.some((o) => o.value === value);
}

// The most recent answer, kept so it can be undone: the grades it recorded,
// which card to return to, and how to describe it.
interface LastAnswer {
  receipts: GradeReceipt[];
  cardKey: string;
  summary: string;
  gain: GameGain;
}

function describeAnswer(grades: { word: Word; correct: boolean }[], t: Translate): string {
  const right = grades.filter((g) => g.correct).map((g) => g.word.term);
  const wrong = grades.filter((g) => !g.correct).map((g) => g.word.term);
  const parts: string[] = [];
  if (right.length > 0) parts.push(t(`${right.join(", ")} marked right`, `${right.join(", ")}: doğru`));
  if (wrong.length > 0) parts.push(t(`${wrong.join(", ")} marked wrong`, `${wrong.join(", ")}: yanlış`));
  return parts.join(" · ");
}

export function VocabMode() {
  const { user } = useAuth();
  const {
    words,
    loading: wordsLoading,
    wordEvents,
    sessionStart,
    settings,
    updateSettings,
    updateWord,
    gradeVocab,
    undoGrade,
  } = useWords();
  const game = useGame(user?.id);
  const t = useT();
  const { lang } = useLanguage();
  const streak = useMemo(() => practiceStreak(wordEvents), [wordEvents]);
  const todayCount = useMemo(() => answeredToday(wordEvents), [wordEvents]);
  const [editing, setEditing] = useState<Word | null>(null);
  const [practiceMode, setPracticeMode] = useLocalStorageState<PracticeMode>(
    `turkish-flashcards:practice-mode:${user?.id ?? "anon"}`,
    "flip",
    (v): v is PracticeMode => v === "flip" || v === "type"
  );
  const [lastAnswer, setLastAnswer] = useState<LastAnswer | null>(null);
  // Phones only: the filter sliders open in a bottom sheet.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [wrongFilter, setWrongFilter] = useLocalStorageState<WrongFilter>(
    `turkish-flashcards:wrong-filter:${user?.id ?? "anon"}`,
    defaultWrongFilter,
    isWrongFilter
  );

  const [addedWindow, setAddedWindow] = useLocalStorageState<AddedWindow>(
    `turkish-flashcards:added-window:${user?.id ?? "anon"}`,
    "all",
    isAddedWindow
  );
  const addedCutoff = useMemo(() => addedWindowCutoff(addedWindow), [addedWindow]);
  const addedFilterActive = addedWindow !== "all";
  const addedIndex = addedWindowOptions.findIndex((o) => o.value === addedWindow);

  // Derived from the grade log, not the stored flag — see isMissed.
  const latestWrong = useMemo(() => latestGradeWrong(wordEvents), [wordEvents]);
  const missedCount = useMemo(
    () => words.filter((w) => isMissed(w, latestWrong)).length,
    [words, latestWrong]
  );
  const deck = useMemo(
    () => (settings.studyScope === "missed" ? words.filter((w) => isMissed(w, latestWrong)) : words),
    [words, latestWrong, settings.studyScope]
  );
  // Typing English → Turkish collapses words that share a meaning into one
  // card with several accepted answers (see wordGroups.ts): only the
  // group's representative is shown, and any member is accepted. This is
  // done by hiding the other members rather than building a different deck,
  // so the saved order and position are the same ones every mode uses.
  //
  // Which word represents a group is decided within the scoped deck (so in
  // the "missed" scope the card shown is a missed word), but the answers a
  // card accepts come from the whole list — so a meaning still asks for
  // *every* Turkish word you have for it, even the ones you know. Grading
  // is per word, so getting them all right clears the card out of the
  // scope; missing one keeps it there.
  const grouped = practiceMode === "type" && settings.frontSide === "english";
  const deckGroups = useMemo(() => groupByMeaning(deck), [deck]);
  const allGroups = useMemo(() => groupByMeaning(words), [words]);
  const variantsFor = (card: Word) => (grouped ? (allGroups.members.get(card.id) ?? [card]) : [card]);

  // How many times each word has been got wrong within the chosen window.
  const wrongCounts = useMemo(() => {
    const cutoff = timeFilterCutoff(wrongFilter.window, sessionStart);
    const counts = new Map<string, number>();
    for (const [wordId, tally] of tallyWordEvents(wordEvents, cutoff)) counts.set(wordId, tally.wrong);
    return counts;
  }, [wordEvents, wrongFilter.window, sessionStart]);
  const maxWrong = useMemo(() => Math.max(0, ...wrongCounts.values()), [wrongCounts]);
  const filterActive = wrongFilter.minWrong > 0;

  // A grouped card counts if any of its variations has been missed enough.
  const isVisible = (card: Word) => {
    if (grouped && deckGroups.representativeOf.get(card.id) !== card.id) return false;
    if (addedFilterActive && !variantsFor(card).some((m) => isWithinAddedWindow(m, addedCutoff))) {
      return false;
    }
    if (!filterActive) return true;
    return variantsFor(card).some((m) => (wrongCounts.get(m.id) ?? 0) >= wrongFilter.minWrong);
  };

  // Per account and per scope, so "all" and "missed" each resume where they
  // left off (and switching between them doesn't scramble either one).
  // Grouping and the wrong-count filter are applied as visibility rather
  // than baked into the deck, so every mode shares one saved order and
  // position; a place saved on a word that's hidden in typing mode resolves
  // to its group's card.
  const { order, index, goTo, goToKey, shuffle, reset } = useDeckPosition(deck, (w) => w.id, {
    storageKey: user ? `turkish-flashcards:deck:${user.id}:${settings.studyScope}` : undefined,
    isVisible,
    canonicalKey: (key) => (grouped ? (deckGroups.representativeOf.get(key) ?? key) : key),
  });

  // A round covers the cards visible when you start answering, so it's
  // abandoned whenever the scope or the wrong-count filter changes the deck
  // out from under it.
  const deckKeys = useMemo(() => order.map((i) => deck[i].id), [order, deck]);
  const round = useRound({
    deckKeys,
    wordEvents,
    deckSignature: `${settings.studyScope}|${wrongFilter.minWrong}|${wrongFilter.window}|${addedWindow}`,
    storageKey: user ? `turkish-flashcards:round:${user.id}` : undefined,
    ready: !wordsLoading,
  });
  const [lastRoundPercent, setLastRoundPercent] = useLocalStorageState<number | null>(
    `turkish-flashcards:last-round:${user?.id ?? "anon"}`,
    null
  );
  // All-time, so this round's own misses are already counted in.
  const topMissed = useMemo(
    () => (round.view ? topMissedWords(words, wordEvents) : []),
    [round.view, words, wordEvents]
  );

  function recordAnswer(cardKey: string, grades: { word: Word; correct: boolean }[]) {
    const receipts = grades.map((g) => gradeVocab(g.word.id, g.correct));
    const gain = game.recordCard(grades.every((g) => g.correct));
    setLastAnswer({ receipts, cardKey, summary: describeAnswer(grades, t), gain });
    // `index` is the card being graded, so this is the last one in the order.
    round.recordAnswer(cardKey, grades, { reachedEnd: index >= order.length - 1 });
  }

  async function undoLastAnswer() {
    if (!lastAnswer) return;
    const { receipts, cardKey, gain } = lastAnswer;
    setLastAnswer(null);
    game.undo(gain);
    round.undoLast();
    goToKey(cardKey);
    await Promise.all(receipts.map((r) => undoGrade(r)));
  }

  // Closing a partial view returns you to the round; closing a finished one
  // ends it, and only then is the score kept for the next round's delta.
  function closeSummary() {
    if (round.view && !round.view.partial) setLastRoundPercent(round.view.summary.percent);
    round.close();
  }

  function endRound() {
    if (round.view) setLastRoundPercent(round.view.summary.percent);
    round.endRound();
  }

  // ⌘Z / Ctrl+Z undoes the last answer — unless focus is in a field with
  // text in it, where it should keep meaning "undo my typing".
  useEffect(() => {
    if (!lastAnswer || round.view) return;
    function onKeyDown(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z" || e.shiftKey) return;
      const el = document.activeElement;
      if (
        (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) &&
        el.value !== ""
      ) {
        return;
      }
      e.preventDefault();
      void undoLastAnswer();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastAnswer, round.view]);

  const windowOption = timeFilterOptions.find((opt) => opt.value === wrongFilter.window);
  const windowLabel = (windowOption ? t(windowOption.label, windowOption.labelTr) : "").toLocaleLowerCase(
    lang
  );
  const addedOption = addedWindowOptions[addedIndex];
  // English reads "Only words added today", Turkish "Yalnızca bugün eklenen
  // kelimeler", so each language keeps its own phrasing.
  const addedLabel = addedOption ? t(addedOption.label.toLowerCase(), addedOption.labelTr) : "";
  const emptyMessage = filterActive
    ? t(
        `No words got wrong ${wrongFilter.minWrong}+ times (${windowLabel}) in this scope.`,
        `Bu seçimde ${wrongFilter.minWrong}+ kez yanlış yapılan kelime yok (${windowLabel}).`
      )
    : addedFilterActive
      ? t(`No words ${addedLabel} in this scope.`, `Bu seçimde ${addedLabel} kelime yok.`)
    : settings.studyScope === "missed"
      ? t("No missed words right now — nice work.", "Şu anda yanlış yaptığınız kelime yok — harika.")
      : t("Add some words in the Words tab first.", "Önce Kelimeler sekmesinden birkaç kelime ekleyin.");

  const showTurkishFirst = settings.frontSide === "turkish";

  // Rendered twice: inline from `sm` up, and inside the phone filter sheet.
  function wrongFilterPanel(visibility: string, id: string) {
    return (
      <div className={`${visibility} w-full max-w-md flex-col gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm shadow-neutral-900/5`}>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={id} className="font-medium text-neutral-700">
            {filterActive ? (
              t(
                <>
                  Only words wrong{" "}
                  <span className="text-red-700">
                    {wrongFilter.minWrong}+ {wrongFilter.minWrong === 1 ? "time" : "times"}
                  </span>
                </>,
                <>
                  Yalnızca{" "}
                  <span className="text-red-700">{wrongFilter.minWrong}+ kez</span> yanlış
                  yapılanlar
                </>
              )
            ) : (
              t("Any number of mistakes", "Yanlış sayısı fark etmez")
            )}
          </label>
          {filterActive && (
            <button
              type="button"
              onClick={() => setWrongFilter({ ...wrongFilter, minWrong: 0 })}
              className="text-xs text-neutral-400 transition hover:text-neutral-600"
            >
              {t("Clear", "Temizle")}
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <input
            id={id}
            type="range"
            min={0}
            max={Math.max(MIN_SLIDER_MAX, maxWrong, wrongFilter.minWrong)}
            step={1}
            value={wrongFilter.minWrong}
            onChange={(e) => setWrongFilter({ ...wrongFilter, minWrong: Number(e.target.value) })}
            aria-valuetext={
              filterActive
                ? t(`wrong at least ${wrongFilter.minWrong} times`, `en az ${wrongFilter.minWrong} kez yanlış`)
                : t("all words", "tüm kelimeler")
            }
            className="flex-1 accent-red-700"
          />
          <select
            value={wrongFilter.window}
            onChange={(e) =>
              setWrongFilter({ ...wrongFilter, window: e.target.value as StatsTimeFilter })
            }
            aria-label={t("Time window for the wrong-count filter", "Yanlış sayısı filtresinin zaman aralığı")}
            className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-700 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
          >
            {timeFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.label, opt.labelTr)}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  // Rendered twice: inline from `sm` up, and inside the phone filter sheet.
  function addedFilterPanel(visibility: string, id: string) {
    return (
      <div className={`${visibility} w-full max-w-md flex-col gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm shadow-neutral-900/5`}>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={id} className="font-medium text-neutral-700">
            {addedFilterActive ? (
              t(
                <>
                  Only words <span className="text-red-700">{addedLabel}</span>
                </>,
                <>
                  Yalnızca <span className="text-red-700">{addedLabel}</span> kelimeler
                </>
              )
            ) : (
              t("Words added any time", "Eklenme tarihi fark etmez")
            )}
          </label>
          {addedFilterActive && (
            <button
              type="button"
              onClick={() => setAddedWindow("all")}
              className="text-xs text-neutral-400 transition hover:text-neutral-600"
            >
              {t("Clear", "Temizle")}
            </button>
          )}
        </div>
        <input
          id={id}
          type="range"
          min={0}
          max={addedWindowOptions.length - 1}
          step={1}
          value={addedIndex < 0 ? addedWindowOptions.length - 1 : addedIndex}
          onChange={(e) => setAddedWindow(addedWindowOptions[Number(e.target.value)].value)}
          aria-valuetext={addedLabel}
          className="w-full accent-red-700"
        />
        {/* Sliding right widens the window, so the newest words sit at the
            left-hand end where you start. */}
        <div className="flex justify-between text-[11px] text-neutral-400">
          <span>{t("Today", "Bugün")}</span>
          <span>{t("Week", "Hafta")}</span>
          <span>{t("Month", "Ay")}</span>
          <span>{t("3 mo", "3 ay")}</span>
          <span>{t("Year", "Yıl")}</span>
          <span>{t("All", "Tümü")}</span>
        </div>
      </div>
    );
  }



  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 sm:gap-6">
      {/* Phones: every option is one tap in a single compact row, and the
          two filters live in a sheet that slides over the card instead of
          pushing it down the screen. From `sm` up the full controls show. */}
      <div className="flex w-full max-w-md items-center gap-1.5 sm:hidden">
        <MiniToggle
          options={[
            { value: "flip", label: t("Flip", "Çevir") },
            { value: "type", label: t("Type", "Yaz") },
          ]}
          value={practiceMode}
          onChange={(mode) => setPracticeMode(mode)}
          label={t("Practice mode", "Çalışma şekli")}
        />
        <button
          type="button"
          onClick={() => updateSettings({ frontSide: showTurkishFirst ? "english" : "turkish" })}
          title={t("Swap which side you're shown", "Hangi tarafın gösterileceğini değiştir")}
          className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-sm shadow-neutral-900/5 active:bg-neutral-100"
        >
          {showTurkishFirst ? t("TR → EN", "TR → İNG") : t("EN → TR", "İNG → TR")}
          <span aria-hidden="true" className="text-neutral-400">
            ⇄
          </span>
        </button>
        <MiniToggle
          options={[
            { value: "all", label: t("All", "Tümü") },
            { value: "missed", label: t(`Missed ${missedCount}`, `Yanlışlar ${missedCount}`) },
          ]}
          value={settings.studyScope}
          onChange={(scope) => updateSettings({ studyScope: scope })}
          label={t("Which words", "Hangi kelimeler")}
        />
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          aria-label={
            filterActive || addedFilterActive ? t("Filters (on)", "Filtreler (açık)") : t("Filters", "Filtreler")
          }
          className={`relative rounded-lg border px-2.5 py-1.5 text-xs shadow-sm shadow-neutral-900/5 active:bg-neutral-100 ${
            filterActive || addedFilterActive
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-neutral-200 bg-white text-neutral-600"
          }`}
        >
          ⚙
          {(filterActive || addedFilterActive) && (
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-600" />
          )}
        </button>
      </div>

      <div className="hidden flex-wrap items-center justify-center gap-3 sm:flex">
        <ScopeToggle
          scope={settings.studyScope}
          missedCount={missedCount}
          onChange={(scope) => updateSettings({ studyScope: scope })}
        />

        <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-sm shadow-sm shadow-neutral-900/5">
          <button
            type="button"
            onClick={() => updateSettings({ frontSide: "turkish" })}
            className={`rounded px-3 py-1.5 font-medium transition ${
              showTurkishFirst ? "bg-red-700 text-white shadow-sm" : "text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {t("Turkish → English", "Türkçe → İngilizce")}
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ frontSide: "english" })}
            className={`rounded px-3 py-1.5 font-medium transition ${
              !showTurkishFirst ? "bg-red-700 text-white shadow-sm" : "text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {t("English → Turkish", "İngilizce → Türkçe")}
          </button>
        </div>

        <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-sm shadow-sm shadow-neutral-900/5">
          <button
            type="button"
            onClick={() => setPracticeMode("flip")}
            className={`rounded px-3 py-1.5 font-medium transition ${
              practiceMode === "flip" ? "bg-red-700 text-white shadow-sm" : "text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {t("Flip cards", "Çevirmeli kartlar")}
          </button>
          <button
            type="button"
            onClick={() => setPracticeMode("type")}
            className={`rounded px-3 py-1.5 font-medium transition ${
              practiceMode === "type" ? "bg-red-700 text-white shadow-sm" : "text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {t("Type answers", "Cevap yaz")}
          </button>
        </div>
      </div>

      {wrongFilterPanel("hidden sm:flex", "wrong-filter-slider")}


      {addedFilterPanel("hidden sm:flex", "added-window-slider")}

      <GameBar
        game={game}
        streakDays={streak.days}
        practisedToday={streak.practisedToday}
        todayCount={todayCount}
        session={<SessionCounter correct={round.correct} wrong={round.wrong} onClick={round.peek} />}
      />

      {practiceMode === "flip" ? (
        <FlashcardDeck<Word>
          cards={deck}
          order={order}
          index={index}
          onGoTo={goTo}
          onShuffle={shuffle}
          onReset={reset}
          getKey={(w) => w.id}
          renderFront={(w) => <span>{showTurkishFirst ? w.term : w.meaning}</span>}
          renderBack={(w) => <span>{showTurkishFirst ? w.meaning : w.term}</span>}
          onGrade={(word, correct) => recordAnswer(word.id, [{ word, correct }])}
          onEdit={setEditing}
          emptyMessage={emptyMessage}
        />
      ) : (
        <VocabTypingPractice
          cards={deck}
          frontSide={settings.frontSide}
          variantsFor={variantsFor}
          order={order}
          index={index}
          onGoTo={goTo}
          onShuffle={shuffle}
          onReset={reset}
          onAnswered={(card, grades) => recordAnswer(card.id, grades)}
          onEdit={setEditing}
          pointsForCorrect={10 * game.multiplier}
          onAddMeaning={(word, meaning) =>
            void updateWord(word.id, {
              term: word.term,
              meaning: `${word.meaning}, ${meaning.trim()}`,
            }).catch(() => {})
          }
          emptyMessage={emptyMessage}
        />
      )}

      {lastAnswer && (
        <div
          role="status"
          className="flex w-full max-w-md animate-pop-in items-center gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm shadow-sm shadow-neutral-900/5"
        >
          <span className="min-w-0 flex-1 truncate text-neutral-600">{lastAnswer.summary}</span>
          <button
            type="button"
            onClick={() => void undoLastAnswer()}
            className="shrink-0 font-medium text-red-700 transition hover:text-red-800"
          >
            {t("Undo", "Geri al")}
          </button>
          <kbd className="hidden shrink-0 rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[10px] text-neutral-400 sm:inline">
            ⌘Z
          </kbd>
        </div>
      )}

      {filtersOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end bg-neutral-900/30 sm:hidden"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("Filters", "Filtreler")}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full animate-sheet-up flex-col gap-3 rounded-t-2xl bg-neutral-50 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-2xl"
          >
            <span className="mx-auto h-1 w-10 rounded-full bg-neutral-300" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-800">{t("Filters", "Filtreler")}</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="rounded-md bg-red-700 px-3 py-1 text-xs font-medium text-white"
              >
                {t("Done", "Tamam")}
              </button>
            </div>
            {wrongFilterPanel("flex", "wrong-filter-slider-sheet")}
            {addedFilterPanel("flex", "added-window-slider-sheet")}
            <p className="text-center text-xs text-neutral-500">
              {t(
                `${order.length} ${plural(order.length, "card", "cards")} in this deck`,
                `Bu destede ${order.length} kart var`
              )}
            </p>
          </div>
        </div>
      )}

      {editing && <EditWordDialog word={editing} onClose={() => setEditing(null)} />}

      {round.view && (
        <RoundSummaryModal
          summary={round.view.summary}
          partial={round.view.partial}
          topMissed={topMissed}
          previousPercent={lastRoundPercent}
          onClose={closeSummary}
          onEndRound={round.view.partial ? endRound : undefined}
          onDrillMisses={
            !round.view.partial &&
            round.view.summary.incorrect > 0 &&
            settings.studyScope !== "missed"
              ? () => {
                  closeSummary();
                  void updateSettings({ studyScope: "missed" });
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

// A small two-way switch for the phone options row.
function MiniToggle<V extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 shadow-sm shadow-neutral-900/5"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold transition ${
            value === opt.value ? "bg-red-700 text-white shadow-sm" : "text-neutral-500"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// Right / wrong so far this session, always on screen. Tapping it opens the
// round's stats once there's something to show.
function SessionCounter({
  correct,
  wrong,
  onClick,
}: {
  correct: number;
  wrong: number;
  onClick: () => void;
}) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={correct + wrong === 0}
      title={t(
        "Right and wrong this session — tap for round stats",
        "Bu oturumdaki doğru ve yanlışlar — tur istatistikleri için dokunun"
      )}
      aria-label={t(
        `This session: ${correct} right, ${wrong} wrong`,
        `Bu oturum: ${correct} doğru, ${wrong} yanlış`
      )}
      className="flex shrink-0 flex-col items-center rounded-md px-1.5 py-0.5 text-xs font-bold leading-tight tabular-nums transition hover:bg-neutral-50 active:bg-neutral-100 disabled:cursor-default"
    >
      <span className="flex gap-2">
        <span key={`c${correct}`} className="animate-pop-in text-emerald-600">
          ✓ {correct}
        </span>
        <span key={`w${wrong}`} className="animate-pop-in text-rose-600">
          ✗ {wrong}
        </span>
      </span>
      <span className="text-[10px] font-medium text-neutral-400">{t("session", "oturum")}</span>
    </button>
  );
}
