/**
 * The eating-trace calendar: one cell per day of a month. A logged day shows
 * one of its foods as an emoji — picked lunch first, then dinner, breakfast
 * and snacks, shuffled within the meal so it varies day to day — and repeats
 * are avoided across the month where the day offers a choice. A pink depth
 * shows how much of the goal was eaten.
 */
import { iconEmojiFor } from "./foodIcons";
import type { Entry, MealType } from "./model";

export type CalLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface CalCell {
  day: number;
  /** ISO date, what a click navigates to. */
  key: string;
  /** 0 = nothing logged; 1-5 = kcal depth against the goal. */
  level: CalLevel;
  /** After today: a dashed empty cell, never clickable. */
  future: boolean;
  today: boolean;
  emoji: string;
  kcal: number;
  meals: number;
}

/** Which meal an emoji is taken from first: lunch, then dinner, breakfast, snacks. */
const MEAL_PRIORITY: MealType[] = ["lunch", "dinner", "breakfast", "snack"];

/**
 * A small seeded shuffle, so a day keeps the same emoji between renders while
 * still reading as a random pick among that day's foods.
 */
function shuffled<T>(items: T[], seed: number): T[] {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * The day's emoji candidates, best meal first and shuffled inside each meal.
 * The caller then takes the first one the month has not used yet.
 */
export function emojiCandidates(day: Entry[], seed: number): string[] {
  const byMeal = new Map<MealType, string[]>();
  for (const e of day) {
    const list = byMeal.get(e.mealType);
    const names = e.items.map((i) => iconEmojiFor(i.name)).filter(Boolean);
    if (list) list.push(...names);
    else byMeal.set(e.mealType, names);
  }
  const order = [...MEAL_PRIORITY, ...[...byMeal.keys()].filter((t) => !MEAL_PRIORITY.includes(t))];
  const out: string[] = [];
  order.forEach((type, i) => {
    const names = byMeal.get(type);
    if (!names) return;
    for (const emoji of shuffled([...new Set(names)], seed + i)) {
      if (!out.includes(emoji)) out.push(emoji);
    }
  });
  return out;
}

/** Pink depth: the share of the day's goal that was eaten. */
export function kcalLevel(kcal: number, goal: number): CalLevel {
  if (kcal <= 0) return 0;
  const r = goal > 0 ? kcal / goal : 1;
  if (r < 0.4) return 1;
  if (r < 0.7) return 2;
  if (r < 1) return 3;
  if (r < 1.3) return 4;
  return 5;
}

/**
 * The month grid. Days are walked in order and each takes the first candidate
 * (lunch before dinner before breakfast before snacks) that no earlier day of
 * the month already took — so a month reads as a little menu without repeats,
 * unless a day has nothing new to offer.
 */
export function monthCells(
  entries: Entry[],
  y: number,
  m: number,
  goal: number,
  today: string,
): CalCell[] {
  const byDay = new Map<string, Entry[]>();
  for (const e of entries) {
    const list = byDay.get(e.date);
    if (list) list.push(e);
    else byDay.set(e.date, [e]);
  }
  const days = new Date(y, m + 1, 0).getDate();
  const used = new Set<string>();
  const cells: CalCell[] = [];
  for (let d = 1; d <= days; d++) {
    const key = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const list = byDay.get(key);
    const future = key > today;
    if (!list || list.length === 0) {
      cells.push({
        day: d,
        key,
        level: 0,
        future,
        today: key === today,
        emoji: "",
        kcal: 0,
        meals: 0,
      });
      continue;
    }
    const kcal = list.reduce((s, e) => s + e.items.reduce((t, i) => t + i.kcal, 0), 0);
    // The date is the shuffle seed, so a day keeps its pick across renders.
    const candidates = emojiCandidates(list, d * 2654435761);
    const emoji = candidates.find((c) => !used.has(c)) ?? candidates[0] ?? "";
    if (emoji) used.add(emoji);
    cells.push({
      day: d,
      key,
      // A logged day always leaves a trace, even at zero kcal.
      level: Math.max(1, kcalLevel(kcal, goal)) as CalLevel,
      future: false,
      today: key === today,
      emoji,
      kcal,
      meals: list.length,
    });
  }
  return cells;
}
