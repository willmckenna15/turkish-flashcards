import { useState } from "react";
import type { WordEvent } from "../types";
import { useLocalStorageState } from "./useLocalStorageState";

// The game layer over vocab study: a combo for consecutive right answers, XP
// that grows with the combo, a daily goal, and a streak of days practised.
//
// The streak and the daily count are read from the grade log, so they're the
// same on every device and include grammar practice. The combo and XP are
// local to this device: they're for fun, not a record worth syncing.

export const DAILY_GOAL_OPTIONS = [10, 20, 30, 50, 100, 150, 200];
export const DEFAULT_DAILY_GOAL = 100;

const BASE_POINTS = 10;

// x1 for the first four in a row, then one step up every five, capped at x4.
export function multiplierFor(combo: number): number {
  return Math.min(4, 1 + Math.floor(combo / 5));
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function todayKey(): string {
  return dayKey(new Date());
}

// How many days in a row, ending today, have at least one graded answer.
// A streak that last ran yesterday still counts (it's at risk, not broken)
// until today ends without practice.
export function practiceStreak(events: WordEvent[]): { days: number; practisedToday: boolean } {
  const days = new Set(events.map((e) => dayKey(new Date(e.createdAt))));
  const cursor = new Date();
  const practisedToday = days.has(dayKey(cursor));
  if (!practisedToday) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { days: count, practisedToday };
}

export function answeredToday(events: WordEvent[]): number {
  const today = todayKey();
  return events.filter((e) => dayKey(new Date(e.createdAt)) === today).length;
}

interface DailyXp {
  day: string;
  xp: number;
}

function isDailyXp(value: unknown): value is DailyXp {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as DailyXp).day === "string" &&
    typeof (value as DailyXp).xp === "number"
  );
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// What one answered card did to the game, for the floating "+20" and for
// putting things back on undo.
export interface GameGain {
  // Bumps on every answer so the same gain twice still re-animates.
  id: number;
  correct: boolean;
  points: number;
  combo: number;
  // Set when this answer moved the multiplier up a step.
  levelUp: number | null;
  // Restores the game to how it was before this answer.
  before: { combo: number; xp: DailyXp; best: number };
}

export function useGame(userId: string | undefined) {
  const prefix = `turkish-flashcards:game:${userId ?? "anon"}`;
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useLocalStorageState<number>(`${prefix}:best-combo`, 0, isNumber);
  const [storedXp, setXp] = useLocalStorageState<DailyXp>(
    `${prefix}:xp`,
    { day: todayKey(), xp: 0 },
    isDailyXp
  );
  // Stored under a new key (the old one held the earlier default of 20) so
  // everyone starts from the new default of 100.
  const [goal, setGoal] = useLocalStorageState<number>(
    `${prefix}:daily-goal-v2`,
    DEFAULT_DAILY_GOAL,
    isNumber
  );
  const [lastGain, setLastGain] = useState<GameGain | null>(null);

  // A new day starts from zero XP.
  const xp = storedXp.day === todayKey() ? storedXp : { day: todayKey(), xp: 0 };

  function recordCard(correct: boolean): GameGain {
    const before = { combo, xp, best };
    let gain: GameGain;
    if (correct) {
      const nextCombo = combo + 1;
      const points = BASE_POINTS * multiplierFor(combo);
      const stepped = multiplierFor(nextCombo) > multiplierFor(combo);
      setCombo(nextCombo);
      setXp({ day: xp.day, xp: xp.xp + points });
      if (nextCombo > best) setBest(nextCombo);
      gain = {
        id: Date.now(),
        correct,
        points,
        combo: nextCombo,
        levelUp: stepped ? multiplierFor(nextCombo) : null,
        before,
      };
    } else {
      setCombo(0);
      gain = { id: Date.now(), correct, points: 0, combo: 0, levelUp: null, before };
    }
    setLastGain(gain);
    return gain;
  }

  function undo(gain: GameGain) {
    setCombo(gain.before.combo);
    setXp(gain.before.xp);
    setBest(gain.before.best);
    setLastGain(null);
  }

  function cycleGoal() {
    const i = DAILY_GOAL_OPTIONS.indexOf(goal);
    setGoal(DAILY_GOAL_OPTIONS[(i + 1) % DAILY_GOAL_OPTIONS.length]);
  }

  return {
    combo,
    best,
    xp: xp.xp,
    multiplier: multiplierFor(combo),
    goal,
    cycleGoal,
    lastGain,
    recordCard,
    undo,
  };
}

export type GameState = ReturnType<typeof useGame>;
