/**
 * A small, offline food-composition table used as a *reference* for the AI,
 * not as a calculator. Values are per 100 g edible portion (kcal, protein /
 * carbs / fat in grams), gathered from public sources:
 *   - China Food Composition Table (China CDC / nlc.chinanutri.cn)
 *   - HK Centre for Food Safety & USDA (fruit)
 *   - common Chinese home-cooking tables (CalZen, canteen menus)
 * Cooking varies a lot (especially oil), so these are guides, not truth.
 *
 * Only a handful of relevant rows are ever sent to the model — see
 * `findFoods()` and `foodReference()` — so the token cost stays tiny.
 *
 * Rows come from three places: this hand-checked base table, USDA SR Legacy
 * (public domain, see `foodsUsda.ts`) and standard-recipe estimates for Chinese
 * dishes (see `foodsDishes.ts`, which has no official source to borrow from).
 */

import { DISHES } from "./foodsDishes";
import { USDA_ROWS } from "./foodsUsda";

export interface FoodRow {
  /** Canonical Chinese name. */
  name: string;
  /** Alternative names (Chinese / English) used for matching. Comma separated. */
  aliases: string[];
  /** kcal per 100 g. */
  kcal: number;
  /** Grams per 100 g. */
  protein: number;
  carbs: number;
  fat: number;
  /** Typical portion hint, e.g. "1 egg ≈ 50 g". */
  portion?: string;
  /** Included in the small fallback table for photo input. */
  core?: boolean;
}

// name | aliases | kcal | protein | carbs | fat | portion? | core?
// `core` may occupy the 7th slot directly when there is no portion string.
export type Row = [
  string,
  string,
  number,
  number,
  number,
  number,
  (string | boolean | undefined)?,
  boolean?,
];

const BASE: Row[] = [
  // 主食 / 谷物（熟重）
  ["米饭(蒸)", "米饭,白米饭,大米饭,rice", 116, 2.6, 25.9, 0.3, "一小碗≈150g", true],
  ["白粥", "粥,稀饭,congee", 46, 1.1, 9.9, 0.2, "一碗≈250g"],
  ["小米粥", "小米粥,millet congee", 46, 1.4, 8.4, 0.7],
  ["馒头", "馒头,mantou,steamed bun", 223, 7.0, 47.0, 1.1, "一个≈100g", true],
  ["花卷", "花卷", 214, 6.4, 45.0, 1.0],
  ["面条(煮)", "面条,煮面,面,noodles", 110, 4.0, 21.0, 0.5, "一碗≈200g", true],
  ["挂面(干)", "挂面,干面条", 346, 11.0, 74.0, 1.0],
  ["包子(肉)", "包子,肉包,baozi", 210, 7.0, 33.0, 5.0, "一个≈80g", true],
  ["饺子", "饺子,水饺,jiaozi,dumpling", 185, 8.0, 22.0, 7.0, "一个≈20g", true],
  ["馄饨", "馄饨,云吞,wonton", 155, 7.0, 20.0, 5.0],
  ["小笼包", "小笼包,xiaolongbao", 195, 9.0, 22.0, 8.0],
  ["油条", "油条,youtiao", 386, 6.9, 51.0, 17.6, "一根≈50g"],
  ["吐司面包", "面包,吐司,bread,toast", 280, 8.0, 50.0, 5.0, "一片≈35g", true],
  ["燕麦粥(煮)", "燕麦,燕麦片,oatmeal,porridge", 71, 2.5, 12.0, 1.5],
  ["玉米(煮)", "玉米,corn", 112, 4.0, 22.8, 1.2, "一根可食≈150g", true],
  ["红薯(蒸)", "红薯,地瓜,番薯,sweet potato", 86, 1.6, 20.1, 0.2, "一个≈200g", true],
  ["土豆(蒸)", "土豆,马铃薯,potato", 86, 2.0, 17.2, 0.2, "一个≈150g", true],
  ["山药", "山药", 57, 1.9, 12.4, 0.2],

  // 肉 / 蛋
  ["鸡蛋(全)", "鸡蛋,蛋,eggs,egg", 144, 13.3, 2.8, 8.8, "一个≈50g", true],
  ["煎蛋", "煎蛋,荷包蛋,fried egg", 185, 13.0, 1.0, 14.0, "一个≈55g"],
  ["鸭蛋", "鸭蛋", 180, 12.6, 3.1, 13.0],
  ["鹌鹑蛋", "鹌鹑蛋", 160, 12.8, 2.1, 11.1, "一个≈10g"],
  ["鸡胸肉(生)", "鸡胸肉,鸡胸,chicken breast", 118, 24.6, 0.6, 1.9, true],
  ["鸡腿肉", "鸡腿,chicken thigh", 181, 18.0, 0, 12.0],
  ["鸡翅", "鸡翅,chicken wing", 194, 17.4, 0, 13.0, "一个≈50g"],
  ["猪瘦肉", "瘦肉,猪瘦肉,pork lean", 143, 20.3, 1.5, 6.2, true],
  ["猪肉(肥瘦)", "猪肉,五花肉,pork,belly", 395, 13.2, 0, 37.0],
  ["牛肉(瘦)", "牛肉,瘦牛肉,beef", 106, 20.2, 1.2, 2.3, true],
  ["羊肉(瘦)", "羊肉,lamb", 118, 20.5, 0.2, 3.9],
  ["猪肝", "猪肝", 129, 19.3, 5.0, 3.5],
  ["培根", "培根,bacon", 181, 22.3, 2.6, 9.0],
  ["火腿肠", "火腿肠,sausage", 212, 14.0, 15.0, 10.0],
  ["红烧肉", "红烧肉,hongshaorou", 275, 12.0, 6.0, 22.0, true],
  ["回锅肉", "回锅肉,hui guo rou", 230, 12.0, 5.0, 18.0],
  ["宫保鸡丁", "宫保鸡丁,kung pao chicken", 170, 15.0, 8.0, 9.0, true],
  ["鱼香肉丝", "鱼香肉丝,yu xiang rou si", 145, 10.0, 8.0, 8.0],
  ["糖醋排骨", "糖醋排骨", 320, 14.0, 20.0, 20.0],

  // 水产
  ["三文鱼", "三文鱼,鲑鱼,salmon", 208, 20.4, 0, 13.4, true],
  ["鲈鱼", "鲈鱼,sea bass", 105, 18.6, 0, 3.4],
  ["带鱼", "带鱼", 139, 18.1, 0, 7.4],
  ["鲫鱼", "鲫鱼", 108, 17.1, 0, 2.7],
  ["虾仁", "虾仁,虾,shrimp,prawn", 48, 10.6, 0.9, 0.4, true],
  ["鱿鱼", "鱿鱼,squid", 92, 17.0, 3.0, 1.6],
  ["金枪鱼(罐头)", "金枪鱼,tuna", 116, 26.0, 0, 1.0],

  // 豆 / 奶
  ["全脂牛奶", "牛奶,全脂牛奶,milk", 64, 3.3, 4.8, 3.6, "一杯≈250ml", true],
  ["脱脂牛奶", "脱脂牛奶,skim milk", 33, 3.4, 5.0, 0.2],
  ["酸奶(原味)", "酸奶,yogurt", 72, 2.5, 9.3, 2.7, "一杯≈150g", true],
  ["豆浆(无糖)", "豆浆,soy milk", 31, 3.0, 1.2, 1.6, "一杯≈250ml", true],
  ["北豆腐", "北豆腐,豆腐,tofu", 116, 12.2, 3.0, 6.3, true],
  ["南豆腐", "南豆腐,嫩豆腐", 87, 6.2, 2.4, 5.8],
  ["腐竹", "腐竹", 461, 44.6, 22.3, 21.7],
  ["黄豆(干)", "黄豆,大豆,soybean", 390, 35.0, 34.2, 16.0],

  // 蔬菜 / 家常菜
  ["西兰花(煮)", "西兰花,broccoli", 35, 2.8, 7.0, 0.4, true],
  ["菠菜", "菠菜,spinach", 24, 2.9, 3.6, 0.4],
  ["生菜", "生菜,lettuce", 15, 1.4, 2.9, 0.2],
  ["大白菜", "白菜,大白菜", 17, 1.5, 3.2, 0.1],
  ["番茄", "番茄,西红柿,tomato", 18, 0.9, 3.9, 0.2, "一个≈200g", true],
  ["黄瓜", "黄瓜,cucumber", 16, 0.8, 3.6, 0.2, "一根≈200g", true],
  ["胡萝卜", "胡萝卜,carrot", 41, 0.9, 9.6, 0.2],
  ["青椒", "青椒,彩椒,pepper", 22, 1.0, 5.0, 0.2],
  ["茄子", "茄子,eggplant", 23, 1.1, 4.9, 0.2],
  ["蘑菇", "蘑菇,香菇,mushroom", 26, 2.2, 5.2, 0.3],
  ["木耳(泡发)", "木耳", 27, 1.5, 6.0, 0.2],
  ["海带(泡发)", "海带,kelp", 13, 1.2, 2.1, 0.1],
  ["豆芽", "豆芽,绿豆芽", 18, 2.1, 2.9, 0.1],
  ["炒青菜", "炒青菜,青菜,蒜蓉生菜", 50, 2.0, 7.0, 2.0],
  ["番茄炒蛋", "番茄炒蛋,西红柿炒蛋,tomato egg", 99, 4.7, 3.5, 7.4, true],
  ["麻婆豆腐", "麻婆豆腐,mapo tofu", 130, 8.0, 7.0, 8.0, true],

  // 水果
  ["苹果", "苹果,apple", 52, 0.3, 13.8, 0.2, "一个中等≈200g", true],
  ["香蕉", "香蕉,banana", 89, 1.1, 22.9, 0.3, "一根可食≈120g", true],
  ["橙子", "橙子,橙,orange", 47, 0.9, 11.8, 0.1, "一个可食≈180g", true],
  ["橘子", "橘子,桔子,mandarin", 47, 0.7, 11.7, 0.3],
  ["葡萄", "葡萄,提子,grapes", 69, 0.7, 18.1, 0.2],
  ["西瓜", "西瓜,watermelon", 30, 0.6, 7.6, 0.2],
  ["草莓", "草莓,strawberry", 32, 0.7, 7.7, 0.3],
  ["蓝莓", "蓝莓,blueberry", 57, 0.7, 14.5, 0.3],
  ["猕猴桃", "猕猴桃,奇异果,kiwi", 61, 1.1, 14.7, 0.5, "一个≈80g"],
  ["芒果", "芒果,mango", 60, 0.8, 15.0, 0.3],
  ["梨", "梨,pear", 51, 0.4, 13.3, 0.2, "一个≈200g"],
  ["桃", "桃,桃子,peach", 39, 0.9, 9.5, 0.3],
  ["牛油果", "牛油果,鳄梨,avocado", 160, 2.0, 8.5, 14.7, "半个≈100g"],
  ["荔枝", "荔枝,lychee", 66, 0.8, 16.5, 0.4],
  ["葡萄干", "葡萄干,raisins", 299, 3.1, 79.2, 0.5],

  // 坚果 / 种子
  ["花生", "花生,peanut", 589, 21.7, 23.8, 48.0],
  ["杏仁", "杏仁,almond", 578, 21.2, 22.0, 49.4],
  ["核桃", "核桃,walnut", 646, 14.9, 19.1, 58.8],
  ["腰果", "腰果,cashew", 552, 17.3, 41.6, 36.7],
  ["芝麻酱", "芝麻酱,sesame paste", 618, 19.2, 22.7, 52.7],
  ["瓜子", "瓜子,葵花籽,sunflower seeds", 584, 20.0, 21.0, 51.0],

  // 饮品
  ["可乐", "可乐,cola,coke", 43, 0, 10.6, 0, "一罐330ml≈142kcal", true],
  ["雪碧", "雪碧,sprite", 40, 0, 10.0, 0],
  ["橙汁", "橙汁,orange juice", 45, 0.7, 10.4, 0.2],
  ["奶茶", "奶茶,milk tea", 70, 1.0, 14.0, 2.0, "一杯500ml≈350kcal", true],
  ["美式咖啡", "美式咖啡,黑咖啡,coffee", 2, 0.3, 0, 0],
  ["拿铁", "拿铁,latte", 55, 3.0, 5.0, 2.0, "一杯≈350ml"],
  ["啤酒", "啤酒,beer", 32, 0.4, 3.1, 0, "一罐330ml≈105kcal"],
  ["红酒", "红酒,葡萄酒,wine", 85, 0.1, 2.6, 0],

  // 快餐 / 其他
  ["炒饭", "炒饭,蛋炒饭,fried rice", 170, 5.0, 24.0, 6.0, true],
  ["汉堡", "汉堡,burger", 250, 13.0, 28.0, 10.0, "一个≈200g"],
  ["披萨", "披萨,pizza", 266, 11.0, 33.0, 10.0],
  ["薯条", "薯条,french fries", 312, 3.4, 41.0, 15.0],
  ["炸鸡", "炸鸡,fried chicken", 279, 20.0, 10.0, 18.0],
  ["火锅", "火锅,hotpot", 120, 8.0, 5.0, 7.0],

  // 油 / 调料 / 糖（估算时最容易被漏掉的热量）
  ["食用油", "食用油,油,植物油,oil", 884, 0, 0, 100, "一汤匙≈10g/90kcal", true],
  ["黄油", "黄油,butter", 717, 0.9, 0.1, 81.0],
  ["白砂糖", "白糖,糖,sugar", 400, 0, 100, 0, "一茶匙≈4g"],
  ["蜂蜜", "蜂蜜,honey", 304, 0.3, 82.4, 0],
  ["番茄酱", "番茄酱,ketchup", 81, 4.9, 16.9, 0.2],
  ["沙拉酱", "沙拉酱,mayonnaise", 680, 1.0, 3.0, 75.0],
];

/** Composite dishes: kcal follows from the macros (4/4/9) so they never drift. */
const DISH_ROWS: Row[] = DISHES.map(([name, aliases, protein, carbs, fat, portion]) => [
  name,
  aliases,
  Math.round(protein * 4 + carbs * 4 + fat * 9),
  protein,
  carbs,
  fat,
  portion,
]);

/** Imported rows only fill gaps: the hand-checked table wins on a name clash. */
const BASE_NAMES = new Set(BASE.map(([name]) => name));

/** Same food, different bracket: the base row wins unless it is a real state. */
const KEEP_STATE = new Set([
  "鸡胸肉(熟)",
  "鸡蛋(煮)",
  "鸡蛋(煎)",
  "牛肉(炖)",
  "黄豆(熟)",
  "木耳(干)",
]);

/** Also drop base duplicates the import restates almost word for word. */
const SAME_AS_BASE = new Set(["米饭(熟)", "甜玉米(煮)", "红薯(烤)", "土豆(煮)", "西兰花", "海带"]);

const BASE_KEYS = new Set(BASE.map(([name]) => name.replace(/\(.*?\)/g, "")));

const RAW: Row[] = [
  ...BASE,
  ...[...USDA_ROWS, ...DISH_ROWS].filter(
    ([name]) =>
      !BASE_NAMES.has(name) &&
      !SAME_AS_BASE.has(name) &&
      (!BASE_KEYS.has(name.replace(/\(.*?\)/g, "")) || KEEP_STATE.has(name)),
  ),
];

export const FOODS: FoodRow[] = RAW.map(
  ([name, aliases, kcal, protein, carbs, fat, seventh, eighth]) => {
    const portion = typeof seventh === "string" ? seventh : undefined;
    const core = seventh === true || eighth === true;
    return {
      name,
      aliases: aliases.split(",").filter(Boolean),
      kcal,
      protein,
      carbs,
      fat,
      ...(portion ? { portion } : {}),
      ...(core ? { core } : {}),
    };
  },
);

/** The compact fallback table for photo input (no text to match on). */
export const CORE_FOODS: FoodRow[] = FOODS.filter((f) => f.core);

/** Normalise for matching: case, spaces and punctuation. */
function norm(s: string): string {
  return s.toLowerCase().replace(/[\s，,。.!！?？、\-（）()]/g, "");
}

/**
 * Find the rows relevant to `query`. Chinese text has no spaces, so a simple
 * two-way substring match on names and aliases is enough and needs no library.
 * Scoring: whole-name match > query contains the name > a short query appears
 * inside a name.
 */
export function findFoods(query: string, limit = 14): FoodRow[] {
  const q = norm(query);
  if (q.length < 2) return [];
  const scored: { food: FoodRow; score: number }[] = [];
  for (const food of FOODS) {
    let score = 0;
    for (const alias of [food.name, ...food.aliases]) {
      const a = norm(alias);
      if (!a) continue;
      if (a === q) score = Math.max(score, 100 + a.length);
      else if (q.includes(a)) score = Math.max(score, 60 + a.length);
      else if (a.includes(q)) score = Math.max(score, 20 + q.length);
    }
    if (score > 0) scored.push({ food, score });
  }
  scored.sort((x, y) => y.score - x.score);
  // 生/熟 variants of one ingredient would only crowd out other dishes.
  const seen = new Set<string>();
  const picked: FoodRow[] = [];
  for (const { food } of scored) {
    const key = food.name.replace(/\(.*?\)/g, "");
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(food);
    if (picked.length === limit) break;
  }
  return picked;
}

/** Render rows as a compact reference block for the model's instructions. */
export function foodReference(rows: FoodRow[]): string {
  if (!rows.length) return "";
  const lines = rows.map((f) => {
    const portion = f.portion ? `; ${f.portion}` : "";
    return `- ${f.name}: ${f.kcal}kcal, P${f.protein} C${f.carbs} F${f.fat} /100g${portion}`;
  });
  return [
    "Local food-composition reference (per 100 g edible portion; P=protein, C=carbs, F=fat in grams):",
    ...lines,
    "When a food matches a line above, prefer these figures over your memory and scale them to the portion; cooking oil and sauces are extra items.",
  ].join("\n");
}
