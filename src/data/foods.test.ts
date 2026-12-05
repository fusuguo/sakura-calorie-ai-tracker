import { describe, expect, test } from "bun:test";
import { CORE_FOODS, FOODS, findFoods, foodReference } from "./foods";

describe("food table", () => {
  test("has plausible rows with consistent kcal vs macros", () => {
    expect(FOODS.length).toBeGreaterThan(80);
    for (const f of FOODS) {
      expect(f.kcal).toBeGreaterThanOrEqual(0);
      // Alcohol carries 7 kcal/g that the 4/4/9 macro formula does not count.
      if (f.name.includes("酒")) continue;
      const fromMacros = f.protein * 4 + f.carbs * 4 + f.fat * 9;
      // Component tables round independently; allow a generous band.
      expect(Math.abs(fromMacros - f.kcal)).toBeLessThan(Math.max(40, f.kcal * 0.25));
    }
  });

  test("matches Chinese food names in text", () => {
    const hits = findFoods("两个鸡蛋和一碗米饭");
    expect(hits.map((f) => f.name)).toContain("鸡蛋(全)");
    expect(hits.map((f) => f.name)).toContain("米饭(蒸)");
  });

  test("matches English aliases", () => {
    const hits = findFoods("chicken breast and rice");
    expect(hits.map((f) => f.name)).toContain("鸡胸肉(生)");
    expect(hits.map((f) => f.name)).toContain("米饭(蒸)");
  });

  test("caps the number of rows it returns", () => {
    expect(findFoods("鸡蛋 米饭 面条 牛奶 苹果 香蕉 番茄 土豆", 5).length).toBe(5);
  });

  test("returns nothing for a tiny or empty query", () => {
    expect(findFoods("")).toEqual([]);
    expect(findFoods("a")).toEqual([]);
  });

  test("reference is compact and labelled", () => {
    const ref = foodReference(findFoods("鸡蛋"));
    expect(ref).toContain("per 100 g");
    expect(ref).toContain("鸡蛋");
    expect(ref.split("\n").length).toBeLessThan(6);
  });

  test("the merged table has no duplicate names", () => {
    const names = FOODS.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    // Raw/cooked pairs (chicken breast, egg, tofu…) may share a base name.
    const keys = names.map((n) => n.replace(/\(.*?\)/g, ""));
    expect(keys.length - new Set(keys).size).toBeLessThanOrEqual(6);
  });

  test("covers both imported sources", () => {
    // USDA ingredients and Chinese dishes are both present…
    expect(FOODS.some((f) => f.name === "鸡胸肉(熟)" && f.kcal > 150)).toBe(true);
    expect(FOODS.some((f) => f.name === "扬州炒饭")).toBe(true);
    // …and the table grew well past the hand-written base.
    expect(FOODS.length).toBeGreaterThan(300);
  });

  test("core fallback table is small and marked", () => {
    expect(CORE_FOODS.length).toBeGreaterThan(10);
    expect(CORE_FOODS.length).toBeLessThan(50);
    expect(CORE_FOODS.every((f) => f.core)).toBe(true);
  });
});
