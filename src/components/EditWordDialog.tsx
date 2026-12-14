import { useEffect, useState, type FormEvent } from "react";
import { useWords } from "../lib/WordsContext";
import type { Word } from "../types";
import { noAutocorrect } from "../lib/noAutocorrect";
import { useT } from "../lib/i18n";

// Edits a word from the study card itself, so a wrong or incomplete meaning
// can be fixed the moment it's noticed rather than after a trip to the Words
// tab.
export function EditWordDialog({ word, onClose }: { word: Word; onClose: () => void }) {
  const { updateWord, removeWord, findEntry } = useWords();
  const [term, setTerm] = useState(word.term);
  const [meaning, setMeaning] = useState(word.meaning);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const t = useT();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const canSave = term.trim() !== "" && meaning.trim() !== "";

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    if (term.trim() === word.term && meaning.trim() === word.meaning) {
      onClose();
      return;
    }
    const clash = findEntry(term.trim(), meaning.trim());
    if (clash && clash.id !== word.id) {
      setError(
        t(
          `Already in your list — ${clash.term} · ${clash.meaning}`,
          `Listenizde zaten var — ${clash.term} · ${clash.meaning}`
        )
      );
      return;
    }
    // Applied locally straight away; the sync to Supabase finishes (or
    // queues, offline) after the dialog has gone.
    void updateWord(word.id, { term, meaning }).catch(() => {});
    onClose();
  }

  const inputClass =
    "w-full rounded-md border border-neutral-300 px-3 py-2 text-base outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/20";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-neutral-900/40 p-4 pt-[15vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-word-title"
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-sm animate-pop-in flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl shadow-neutral-900/20"
      >
        <h2 id="edit-word-title" className="text-base font-semibold text-neutral-900">
          {t("Edit word", "Kelimeyi düzenle")}
        </h2>
        <label className="flex flex-col gap-1 text-xs font-medium text-neutral-500">
          {t("Turkish", "Türkçe")}
          <input
            {...noAutocorrect("edit-term")}
            autoFocus
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setError(null);
            }}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-neutral-500">
          {t("Meaning", "Anlamı")}
          <input
            {...noAutocorrect("edit-meaning")}
            value={meaning}
            onChange={(e) => {
              setMeaning(e.target.value);
              setError(null);
            }}
            className={inputClass}
          />
          <span className="font-normal text-neutral-400">
            {t(
              "Separate alternatives with commas — typing any one of them counts.",
              "Alternatifleri virgülle ayırın — herhangi birini yazmak doğru sayılır."
            )}
          </span>
        </label>
        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="flex items-center gap-2 pt-1">
          {confirmDelete ? (
            <button
              type="button"
              onClick={() => {
                void removeWord(word.id);
                onClose();
              }}
              className="rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
            >
              {t("Really delete?", "Silinsin mi?")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-md px-2 py-2 text-sm text-neutral-400 transition hover:text-rose-700"
            >
              {t("Delete", "Sil")}
            </button>
          )}
          <span className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-50"
          >
            {t("Cancel", "İptal")}
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-red-900/20 transition hover:bg-red-800 disabled:opacity-50"
          >
            {t("Save", "Kaydet")}
          </button>
        </div>
      </form>
    </div>
  );
}
