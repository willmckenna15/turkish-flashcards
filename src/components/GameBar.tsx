import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GameState } from "../lib/gamify";

interface GameBarProps {
  game: GameState;
  streakDays: number;
  practisedToday: boolean;
  todayCount: number;
  // The session's right / wrong counter, shown between the goal and the XP.
  session?: ReactNode;
}

// The strip above the card: day streak, progress towards today's goal, and
// the live combo / XP, with a "+20" that floats up after each right answer.
export function GameBar({ game, streakDays, practisedToday, todayCount, session }: GameBarProps) {
  const { combo, multiplier, xp, goal, lastGain, best } = game;
  const progress = Math.min(1, todayCount / goal);
  const goalMet = todayCount >= goal;

  // Celebrate the moment the goal is crossed, not every render after it.
  const prevCount = useRef(todayCount);
  const [celebrating, setCelebrating] = useState(false);
  useEffect(() => {
    if (prevCount.current < goal && todayCount >= goal) {
      setCelebrating(true);
      const t = setTimeout(() => setCelebrating(false), 3500);
      prevCount.current = todayCount;
      return () => clearTimeout(t);
    }
    prevCount.current = todayCount;
  }, [todayCount, goal]);

  const hot = combo >= 5;

  return (
    <div className="relative w-full max-w-md">
      <div className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm shadow-sm shadow-neutral-900/5">
        <span
          className={`flex shrink-0 items-center gap-1 font-semibold tabular-nums ${
            practisedToday ? "text-orange-600" : "text-neutral-400"
          }`}
          title={
            practisedToday
              ? `${streakDays}-day streak — you've practised today`
              : streakDays > 0
                ? `${streakDays}-day streak — answer a card today to keep it going`
                : "Answer a card today to start a streak"
          }
        >
          <span aria-hidden="true" className={practisedToday ? "" : "grayscale"}>
            🔥
          </span>
          {streakDays}
          <span className="sr-only">day streak</span>
        </span>

        <button
          type="button"
          onClick={game.cycleGoal}
          title="Today's goal — tap to change it"
          className="flex min-w-0 flex-1 flex-col gap-1 text-left"
        >
          <span className="flex justify-between text-[11px] font-medium text-neutral-500 tabular-nums">
            <span>{goalMet ? "Goal done ✓" : "Today's goal"}</span>
            <span>
              {todayCount}/{goal}
            </span>
          </span>
          <span className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
            <span
              className={`block h-full rounded-full transition-[width] duration-500 ${
                goalMet ? "bg-emerald-500" : "bg-red-600"
              }`}
              style={{ width: `${progress * 100}%` }}
            />
          </span>
        </button>

        {session}

        <span
          className="flex shrink-0 flex-col items-end leading-tight"
          title={`Combo ${combo} (best ${best}) — every 5 in a row raises the multiplier`}
        >
          <span
            className={`text-xs font-semibold tabular-nums ${
              hot ? "text-amber-600" : combo > 0 ? "text-neutral-700" : "text-neutral-400"
            }`}
          >
            ⚡ {combo}
            {multiplier > 1 && <span className="ml-1 rounded bg-amber-100 px-1 text-amber-700">×{multiplier}</span>}
          </span>
          <span className="text-[11px] font-medium text-neutral-500 tabular-nums">{xp} XP</span>
        </span>
      </div>

      {lastGain?.correct && (
        <span
          key={lastGain.id}
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 right-4 animate-float-up text-sm font-bold text-emerald-600"
        >
          +{lastGain.points}
        </span>
      )}

      {lastGain?.levelUp && (
        <p
          key={`lvl-${lastGain.id}`}
          role="status"
          className="pointer-events-none absolute inset-x-0 -bottom-9 z-10 mx-auto w-fit animate-toast rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow-md"
        >
          {lastGain.combo} in a row — ×{lastGain.levelUp} points!
        </p>
      )}

      {celebrating && (
        <p
          role="status"
          className="pointer-events-none absolute inset-x-0 -bottom-9 z-10 mx-auto w-fit animate-toast rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-md"
        >
          🎉 Daily goal reached — {goal} words!
        </p>
      )}
    </div>
  );
}
