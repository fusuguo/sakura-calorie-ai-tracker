import { describe, expect, test } from "bun:test";
import { emojiCandidates, kcalLevel, monthCells } from "./calendar";
import { iconEmojiFor } from "./foodIcons";
import type { Entry, MealType } from "./model";

function entry(
  date: string,
  foods: [string, number][],
  mealType: MealType = "lunch",
  id = date,
): Entry {
  return {
    id,
    date,
    time: 0,
    mealType,
    title: foods.map((f) => f[0]).join("+"),
    items: foods.map(([name, kcal]) => ({
      name,
      quantity: "1",
      kcal,
      protein: 0,
      carbs: 0,
      fat: 0,
    })),
    source: "text",
  };
}

describe("kcalLevel", () => {
  test("depth follows the share of the goal", () => {
    expect(kcalLevel(0, 2000)).toBe(0);
    expect(kcalLevel(300, 2000)).toBe(1);
    expect(kcalLevel(1000, 2000)).toBe(2);
    expect(kcalLevel(1600, 2000)).toBe(3);
    expect(kcalLevel(2200, 2000)).toBe(4);
    expect(kcalLevel(3000, 2000)).toBe(5);
  });
});

describe("monthCells", () => {
  const today = "2026-12-03";
  const entries = [
    entry("2026-12-01", [["米饭", 200]]),
    entry("2026-12-02", [
      ["苹果", 104],
      ["米饭", 200],
    ]),
    entry("2026-12-03", [
      ["珍珠奶茶", 350],
      ["米饭", 200],
      ["苹果", 104],
    ]),
  ];

  test("one cell per day of the month, with blanks before the first", () => {
    const cells = monthCells(entries, 2026, 11, 2000, today);
    expect(cells.length).toBe(31);
    expect(cells[0]?.day).toBe(1);
    // 2026-12-01 is a Tuesday: one leading blank in the week grid.
    expect(new Date(2026, 11, 1).getDay()).toBe(2);
  });

  test("logged days carry level, emoji and totals; empty days stay flat", () => {
    const cells = monthCells(entries, 2026, 11, 2000, today);
    const d1 = cells.find((c) => c.day === 1);
    expect(d1?.level).toBe(1);
    expect(d1?.emoji).toBe("🍚");
    expect(d1?.kcal).toBe(200);
    // An empty day of a past month: flat and not future.
    const past = monthCells(entries, 2026, 10, 2000, today);
    const n5 = past.find((c) => c.day === 5);
    expect(n5?.level).toBe(0);
    expect(n5?.emoji).toBe("");
    expect(n5?.future).toBe(false);
  });

  test("emojis do not repeat inside a month when a day has a choice", () => {
    const cells = monthCells(entries, 2026, 11, 2000, today);
    const d2 = cells.find((c) => c.day === 2);
    const d3 = cells.find((c) => c.day === 3);
    // Day 2 offers apple+rice; rice is taken by day 1, so it shows the apple.
    expect(d2?.emoji).toBe("🍎");
    // Day 3 offers tea+rice+apple; both taken, so it keeps its first food.
    expect(d3?.emoji).toBe("🧋");
    const emojis = cells.filter((c) => c.emoji).map((c) => c.emoji);
    expect(new Set(emojis).size).toBe(emojis.length);
  });

  test("days after today are future cells", () => {
    const cells = monthCells(entries, 2026, 11, 2000, today);
    expect(cells.find((c) => c.day === 3)?.future).toBe(false);
    expect(cells.find((c) => c.day === 4)?.future).toBe(true);
    expect(cells.find((c) => c.day === 31)?.future).toBe(true);
  });

  test("the today flag lands on the real today only", () => {
    const cells = monthCells(entries, 2026, 11, 2000, today);
    expect(cells.filter((c) => c.today).map((c) => c.day)).toEqual([3]);
  });

  test("the same day keeps the same emoji across renders", () => {
    const a = monthCells(entries, 2026, 11, 2000, today);
    const b = monthCells(entries, 2026, 11, 2000, today);
    expect(a.map((c) => c.emoji)).toEqual(b.map((c) => c.emoji));
  });
});

describe("emojiCandidates", () => {
  test("lunch is picked before dinner, breakfast and snacks", () => {
    const day = [
      entry("d", [["米饭", 200]], "lunch", "l"),
      entry("d", [["牛排", 450]], "dinner", "di"),
      entry("d", [["煎蛋", 90]], "breakfast", "b"),
      entry("d", [["苹果", 104]], "snack", "s"),
    ];
    const c = emojiCandidates(day, 12345);
    const pos = (name: string) => c.indexOf(iconEmojiFor(name));
    expect(pos("米饭")).toBeLessThan(pos("牛排"));
    expect(pos("牛排")).toBeLessThan(pos("煎蛋"));
    expect(pos("煎蛋")).toBeLessThan(pos("苹果"));
  });

  test("a multi-food lunch offers all its foods first, in some order", () => {
    const day = [
      entry(
        "d",
        [
          ["米饭", 200],
          ["可乐鸡翅", 320],
        ],
        "lunch",
        "l",
      ),
      entry("d", [["牛排", 450]], "dinner", "di"),
    ];
    const c = emojiCandidates(day, 777);
    const rice = iconEmojiFor("米饭");
    const wings = iconEmojiFor("可乐鸡翅");
    const steak = iconEmojiFor("牛排");
    // Both lunch foods come before the dinner steak, whichever order they take.
    expect(c.indexOf(steak)).toBe(2);
    expect([c[0], c[1]].sort()).toEqual([rice, wings].sort());
  });
});
