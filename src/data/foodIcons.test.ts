import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  categoriesForIds,
  DEFAULT_ICON,
  FOOD_ICON_CATEGORIES,
  iconById,
  iconEmojiFor,
  iconFor,
  iconLabelFor,
  iconPath,
  iconsForNames,
  iconToneFor,
  MAX_GLYPHS,
  resolveIcon,
} from "./foodIcons";
import { FOODS } from "./foods";

const ICON_DIR = join(import.meta.dir, "../../public/icons/food");

describe("food icons", () => {
  test("every category has an SVG on disk, and nothing extra", () => {
    const missing = FOOD_ICON_CATEGORIES.filter(
      (c) => !existsSync(join(ICON_DIR, `${c.id}.svg`)),
    ).map((c) => c.id);
    expect(missing).toEqual([]);
    expect(existsSync(join(ICON_DIR, `${DEFAULT_ICON}.svg`))).toBe(true);
  });

  test("is a complete emoji library", () => {
    // The whole Unicode food & drink group is 132 glyphs; the rest of the set
    // covers edible animals, seafood, seasoning and kitchen kit.
    expect(FOOD_ICON_CATEGORIES.length).toBeGreaterThanOrEqual(180);
    const ids = FOOD_ICON_CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const emoji = FOOD_ICON_CATEGORIES.map((c) => c.emoji);
    expect(new Set(emoji).size).toBe(emoji.length);
    expect(FOOD_ICON_CATEGORIES.every((c) => c.keywords.length > 0)).toBe(true);
  });

  test("maps common Chinese foods to a sensible category", () => {
    expect(resolveIcon("米饭").id).toBe("rice");
    expect(resolveIcon("一碗白粥").id).toBe("congee");
    expect(resolveIcon("牛肉面").id).toBe("noodles");
    expect(resolveIcon("猪肉白菜饺子").id).toBe("dumpling");
    expect(resolveIcon("两个鸡蛋").id).toBe("egg");
    expect(resolveIcon("鸡胸肉").id).toBe("poultry");
    expect(resolveIcon("三文鱼").id).toBe("fish");
    expect(resolveIcon("基围虾").id).toBe("shrimp");
    expect(resolveIcon("一杯牛奶").id).toBe("milk");
    expect(resolveIcon("一杯酸奶").id).toBe("milk");
    expect(resolveIcon("苹果和香蕉").id).toBe("apple");
    expect(resolveIcon("草莓").id).toBe("strawberry");
    expect(resolveIcon("烤红薯").id).toBe("sweet-potato");
    expect(resolveIcon("宫保鸡丁").id).toBe("poultry");
    expect(resolveIcon("番茄炒蛋").id).toBe("fried-egg");
    expect(resolveIcon("麻辣火锅").id).toBe("hotpot");
    expect(resolveIcon("珍珠奶茶").id).toBe("bubble-tea");
    expect(resolveIcon("冰美式").id).toBe("coffee");
    expect(resolveIcon("红烧肉").id).toBe("pork");
    expect(resolveIcon("培根").id).toBe("bacon");
    expect(resolveIcon("猪肝").id).toBe("offal");
    expect(resolveIcon("西兰花").id).toBe("broccoli");
    expect(resolveIcon("大豆油").id).toBe("oil");
  });

  test("keeps near-miss keywords apart", () => {
    // 蛋糕 is not an egg, 面包 is not a noodle, 玉米 is not rice.
    expect(resolveIcon("生日蛋糕").id).toBe("birthday-cake");
    expect(resolveIcon("蛋糕").id).toBe("cake");
    expect(resolveIcon("全麦面包").id).toBe("bread");
    expect(resolveIcon("玉米").id).toBe("corn");
    // 牛奶 is not beef, 鸡尾酒 is not chicken, 糖醋排骨 is not candy.
    expect(resolveIcon("牛奶").id).toBe("milk");
    expect(resolveIcon("鸡尾酒").id).toBe("cocktail");
    expect(resolveIcon("糖醋排骨").id).toBe("pork");
    // 水果 is not water, 水饺 is not water, 油条 is not oil.
    expect(resolveIcon("水果").id).toBe("apple");
    expect(resolveIcon("水饺").id).toBe("dumpling");
    expect(resolveIcon("油条").id).toBe("baguette");
    // 番茄酱 is not a tomato, 沙拉酱 is not a salad, 大白菜 is a leafy green.
    expect(resolveIcon("番茄酱").id).toBe("sauce");
    expect(resolveIcon("沙拉酱").id).toBe("sauce");
    expect(resolveIcon("大白菜").id).toBe("leafy-green");
    expect(resolveIcon("花菜").id).toBe("broccoli");
    expect(resolveIcon("炒青菜").id).toBe("leafy-green");
  });

  test("matches English food names case-insensitively", () => {
    expect(resolveIcon("Chicken Breast").id).toBe("poultry");
    expect(resolveIcon("brown RICE").id).toBe("rice");
    expect(resolveIcon("a BANANA").id).toBe("banana");
    expect(resolveIcon("Greek Yogurt").id).toBe("milk");
    expect(resolveIcon("Grilled Salmon").id).toBe("fish");
  });

  test("falls back to the plate icon for empty or unknown input", () => {
    expect(resolveIcon("").id).toBe(DEFAULT_ICON);
    expect(resolveIcon(undefined).id).toBe(DEFAULT_ICON);
    expect(resolveIcon("没什么可吃的").id).toBe(DEFAULT_ICON);
  });

  test("labels and tints follow the category", () => {
    expect(iconLabelFor("米饭")).toBe("米饭");
    expect(iconLabelFor("")).toBe("餐食");
    expect(iconToneFor("米饭").bg).toContain("note-butter");
    expect(iconToneFor("鸡胸肉").bg).toContain("note-rose");
    expect(iconToneFor("苹果").bg).toContain("note-mint");
    expect(iconToneFor("冰美式").bg).toContain("note-sky");
    expect(iconToneFor("生日蛋糕").bg).toContain("note-lavender");
    expect(iconEmojiFor("米饭")).toBe("🍚");
    expect(iconEmojiFor("")).toBe("🍽️");
  });

  test("paths point into the local icons folder", () => {
    expect(iconPath("rice")).toBe("./icons/food/rice.svg");
    expect(iconFor("米饭")).toBe("./icons/food/rice.svg");
  });

  test("covers the built-in food table", () => {
    const missed = FOODS.filter(
      (f) => resolveIcon(`${f.name} ${f.aliases.join(" ")}`).id === DEFAULT_ICON,
    );
    expect(missed.map((f) => f.name)).toEqual([]);
  });

  test("gives a multi-food meal one picture per distinct dish", () => {
    expect(iconsForNames(["燕麦粥", "蓝莓"]).map((c) => c.id)).toEqual(["congee", "blueberry"]);
    expect(iconsForNames(["番茄炒蛋", "炒青菜", "米饭"]).map((c) => c.id)).toEqual([
      "fried-egg",
      "leafy-green",
      "rice",
    ]);
    // Order follows the plate, not the library.
    expect(iconsForNames(["苹果", "牛肉面"]).map((c) => c.id)).toEqual(["apple", "noodles"]);
  });

  test("collapses duplicates instead of repeating a picture", () => {
    expect(iconsForNames(["米饭", "炒饭", "白饭"]).map((c) => c.id)).toEqual(["rice"]);
    expect(iconsForNames(["牛肉面", "拉面"]).map((c) => c.id)).toEqual(["noodles"]);
  });

  test("caps the collage at four pictures", () => {
    const meal = ["米饭", "鸡胸肉", "西兰花", "苹果", "酸奶", "三文鱼"];
    const icons = iconsForNames(meal);
    expect(icons).toHaveLength(MAX_GLYPHS);
    expect(icons.map((c) => c.id)).toEqual(["rice", "poultry", "broccoli", "apple"]);
  });

  test("skips unknown foods so they do not eat a slot", () => {
    // "会员价" matches nothing; the real dishes still make it into the tile.
    expect(iconsForNames(["会员价", "米饭", "牛排"]).map((c) => c.id)).toEqual(["rice", "steak"]);
    expect(iconsForNames(["会员价", "随便"]).map((c) => c.id)).toEqual([DEFAULT_ICON]);
    expect(iconsForNames([]).map((c) => c.id)).toEqual([DEFAULT_ICON]);
  });

  test("looks a category up by id for a hand-picked override", () => {
    expect(iconById("rice")?.emoji).toBe("🍚");
    expect(iconById("soft-serve")?.label).toBe("甜筒/雪糕");
    expect(iconById("no-such-icon")).toBeUndefined();
  });

  test("resolves a saved icon override in pick order, capped and deduped", () => {
    expect(categoriesForIds(["soft-serve"])?.map((c) => c.id)).toEqual(["soft-serve"]);
    expect(categoriesForIds(["rice", "poultry", "broccoli"])?.map((c) => c.id)).toEqual([
      "rice",
      "poultry",
      "broccoli",
    ]);
    // Duplicates collapse, unknown ids drop, and the collage caps at four.
    expect(categoriesForIds(["rice", "rice", "nope", "steak"])?.map((c) => c.id)).toEqual([
      "rice",
      "steak",
    ]);
    expect(
      categoriesForIds(["rice", "poultry", "broccoli", "apple", "milk"])?.map((c) => c.id),
    ).toHaveLength(MAX_GLYPHS);
  });

  test("an empty or all-unknown override falls back to null", () => {
    expect(categoriesForIds(undefined)).toBeNull();
    expect(categoriesForIds([])).toBeNull();
    expect(categoriesForIds(["nope", "also-nope"])).toBeNull();
  });
});
