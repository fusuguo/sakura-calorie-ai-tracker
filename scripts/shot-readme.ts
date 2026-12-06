/**
 * Generate the README screenshots from a running preview build.
 *
 *   node node_modules/vite/bin/vite.js build
 *   node node_modules/vite/bin/vite.js preview --port 4173 &
 *   npx tsx scripts/shot-readme.ts            # or: bun scripts/shot-readme.ts
 *
 * Seeds deterministic sample data into IndexedDB, then captures both
 * languages and the four main pages. No API key or network call is needed.
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE ?? "http://127.0.0.1:4173";
const OUT = "docs/screenshots";
const CHANNEL = process.env.PW_CHANNEL ?? "chrome";

type Lang = "en" | "zh";

/** Day offsets from today; -6 .. 0. */
const DAY_KCAL = [1720, 1980, 1830, 2110, 1760, 1930, 1450];

const COPY = {
  en: {
    meals: [
      {
        title: "Greek yogurt with berries",
        mealType: "breakfast",
        input: "Greek yogurt, blueberries and a handful of granola",
        items: [
          { name: "Greek yogurt", quantity: "150 g", kcal: 130, protein: 12, carbs: 8, fat: 4 },
          { name: "Blueberries", quantity: "80 g", kcal: 46, protein: 0.6, carbs: 12, fat: 0.3 },
          { name: "Granola", quantity: "30 g", kcal: 128, protein: 3, carbs: 18, fat: 5 },
        ],
        notes: "",
      },
      {
        title: "Chicken Caesar salad with iced coffee",
        mealType: "lunch",
        input: "A chicken caesar salad and an iced coffee",
        items: [
          { name: "Chicken Caesar salad", quantity: "1 large bowl", kcal: 320, protein: 25, carbs: 12, fat: 19 },
          { name: "Caesar dressing", quantity: "2 tbsp", kcal: 140, protein: 1, carbs: 2, fat: 15 },
          { name: "Croutons", quantity: "30 g", kcal: 120, protein: 3, carbs: 22, fat: 3 },
          { name: "Iced coffee", quantity: "350 ml", kcal: 35, protein: 0, carbs: 6, fat: 1 },
        ],
        notes: "Dressing on the side.",
      },
      {
        title: "Avocado toast with a boiled egg",
        mealType: "dinner",
        input: "Avocado toast and one boiled egg",
        items: [
          { name: "Sourdough toast", quantity: "2 slices", kcal: 180, protein: 6, carbs: 34, fat: 2 },
          { name: "Avocado", quantity: "half", kcal: 120, protein: 1.5, carbs: 6, fat: 11 },
          { name: "Boiled egg", quantity: "1", kcal: 78, protein: 6, carbs: 0.6, fat: 5 },
        ],
        notes: "",
      },
    ],
    note: "Felt good today — kept lunch light and went for a walk after dinner.",
    chat: [
      {
        role: "user" as const,
        text: "How did I do this week compared with my goal?",
      },
      {
        role: "assistant" as const,
        text: "You logged all 7 days and averaged **1,826 kcal**, about 8% under your 2,000 kcal goal. Protein averaged 94 g, a little short of 110 g — a Greek yogurt or a scoop of whey on two days would close the gap. Tuesday was your lightest day (1,720 kcal); Thursday ran 110 kcal over, mostly from the evening snack. Keep the rhythm and add one protein-rich snack a day.",
      },
    ],
    profileNotes: "Light strength training twice a week; walking most days.",
  },
  zh: {
    meals: [
      {
        title: "希腊酸奶配莓果",
        mealType: "breakfast",
        input: "希腊酸奶、蓝莓和一小把燕麦脆",
        items: [
          { name: "希腊酸奶", quantity: "150 克", kcal: 130, protein: 12, carbs: 8, fat: 4 },
          { name: "蓝莓", quantity: "80 克", kcal: 46, protein: 0.6, carbs: 12, fat: 0.3 },
          { name: "燕麦脆", quantity: "30 克", kcal: 128, protein: 3, carbs: 18, fat: 5 },
        ],
        notes: "",
      },
      {
        title: "凯撒鸡肉沙拉配冰咖啡",
        mealType: "lunch",
        input: "一份凯撒鸡肉沙拉和一杯冰咖啡",
        items: [
          { name: "凯撒鸡肉沙拉", quantity: "1 大碗", kcal: 320, protein: 25, carbs: 12, fat: 19 },
          { name: "沙拉酱", quantity: "2 汤匙", kcal: 140, protein: 1, carbs: 2, fat: 15 },
          { name: "面包丁", quantity: "30 克", kcal: 120, protein: 3, carbs: 22, fat: 3 },
          { name: "冰咖啡", quantity: "350 毫升", kcal: 35, protein: 0, carbs: 6, fat: 1 },
        ],
        notes: "沙拉酱单独放。",
      },
      {
        title: "牛油果吐司配水煮蛋",
        mealType: "dinner",
        input: "牛油果吐司和一个水煮蛋",
        items: [
          { name: "酸面包吐司", quantity: "2 片", kcal: 180, protein: 6, carbs: 34, fat: 2 },
          { name: "牛油果", quantity: "半个", kcal: 120, protein: 1.5, carbs: 6, fat: 11 },
          { name: "水煮蛋", quantity: "1 个", kcal: 78, protein: 6, carbs: 0.6, fat: 5 },
        ],
        notes: "",
      },
    ],
    note: "今天状态不错——午饭吃得清淡，晚饭后还散了步。",
    chat: [
      {
        role: "user" as const,
        text: "我这一周的目标完成得怎么样？",
      },
      {
        role: "assistant" as const,
        text: "你 7 天都有记录，日均 **1826 千卡**，比 2000 千卡的目标低约 8%。蛋白质日均 94 克，距离 110 克还差一点——两天各加一杯希腊酸奶或一勺乳清就能补上。周二最轻（1720 千卡），周四超出 110 千卡，主要来自晚间加餐。保持这个节奏，每天加一份高蛋白加餐即可。",
      },
    ],
    profileNotes: "每周两次轻量力量训练，其余日子多数会步行。",
  },
};

function dayKey(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const browser = await chromium.launch({ channel: CHANNEL });
await mkdir(OUT, { recursive: true });

for (const lang of ["en", "zh"] as Lang[]) {
  const ctx = await browser.newContext({
    viewport: { width: 1360, height: 940 },
    deviceScaleFactor: 2,
    locale: lang === "zh" ? "zh-CN" : "en-US",
  });
  const page = await ctx.newPage();
  // Keep the capture deterministic: no catalog fetches or model calls.
  await page.route(/^https?:\/\//, (route) => {
    const url = route.request().url();
    if (url.startsWith(BASE)) return route.continue();
    return route.abort();
  });

  const c = COPY[lang];

  // First load creates the IndexedDB schema; then seed it.
  await page.goto(BASE, { waitUntil: "load", timeout: 30000 });
  await page.evaluate(
    ({ c, lang, dayKcal }) => {
      const dayKey = (offset: number): string => {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      };
      const scale = (target: number, base: number) => {
        const meal = { ...c.meals[base % c.meals.length], items: c.meals[base % c.meals.length].items.map((i) => ({ ...i })) };
        const factor = target / meal.items.reduce((s, i) => s + i.kcal, 0);
        meal.items = meal.items.map((i) => ({
          ...i,
          kcal: Math.round(i.kcal * factor),
          protein: Math.round(i.protein * factor * 10) / 10,
          carbs: Math.round(i.carbs * factor * 10) / 10,
          fat: Math.round(i.fat * factor * 10) / 10,
        }));
        return meal;
      };
      return new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("calorie-ai-tracker");
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(["entries", "settings", "chat", "notes"], "readwrite");
          const entries = tx.objectStore("entries");
          const notes = tx.objectStore("notes");
          const chat = tx.objectStore("chat");

          for (let i = 0; i < 7; i++) {
            const date = dayKey(i - 6);
            const target = dayKcal[i];
            for (let m = 0; m < 3; m++) {
              const meal = scale(target * [0.28, 0.42, 0.3][m], i + m);
              const time = new Date(`${date}T${[8, 12, 19][m]}:30:00`).getTime();
              entries.put({
                id: `sample-${lang}-${i}-${m}`,
                date,
                time,
                mealType: meal.mealType,
                title: meal.title,
                input: meal.input,
                items: meal.items,
                source: "text",
                confidence: m === 1 ? "medium" : "high",
                notes: meal.notes,
                updated: time,
              });
            }
          }

          const today = dayKey(0);
          notes.put({
            id: `sample-note-${lang}`,
            date: today,
            text: c.note,
            time: new Date(`${today}T21:05:00`).getTime(),
            updated: Date.now(),
          });

          c.chat.forEach((m, i) => {
            chat.put({
              id: `sample-chat-${lang}-${i}`,
              role: m.role,
              text: m.text,
              time: Date.now() - (c.chat.length - i) * 60000,
            });
          });

          tx.objectStore("settings").put(
            {
              profile: {
                sex: "female",
                age: 30,
                heightCm: 168,
                weightKg: 65,
                activity: "light",
                objective: "maintain",
                notes: c.profileNotes,
              },
              goals: { kcal: 2000, protein: 110, carbs: 230, fat: 70 },
              body: {
                current: {
                  weightKg: 65,
                  shoulderCm: 39,
                  chestCm: 88,
                  waistCm: 71,
                  hipCm: 96,
                  bellyCm: 78,
                  thighCm: 56,
                  calfCm: 36,
                },
                target: {
                  weightKg: 62,
                  shoulderCm: 39,
                  chestCm: 86,
                  waistCm: 68,
                  hipCm: 94,
                  bellyCm: 72,
                  thighCm: 54,
                  calfCm: 35,
                },
              },
              updated: Date.now(),
            },
            "me",
          );
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
      });
    },
    { c, lang, dayKcal: DAY_KCAL },
  );

  // A custom local endpoint makes the Coach page think a model is connected,
  // without ever calling it. Labels are language-dependent, so use placeholders.
  await page.goto(`${BASE}/#/settings`, { waitUntil: "load" });
  await page.reload({ waitUntil: "load" });
  await page.locator("select").last().selectOption(lang);
  await page.getByRole("tab").nth(1).click();
  await page.locator('input[placeholder="http://localhost:11434/v1"]').fill("http://127.0.0.1:11434/v1");
  await page.locator('input[placeholder="llama3.2-vision"]').fill("sample-model");
  await page.getByRole("button", { name: lang === "en" ? "Save" : "保存", exact: true }).click();

  const shots: [string, string][] = [
    ["day", "day"],
    ["week", "week"],
    ["goals", "goals"],
    ["coach", "coach"],
  ];
  for (const [route, name] of shots) {
    await page.goto(`${BASE}/#/${route}`, { waitUntil: "load", timeout: 30000 });
    await page.reload({ waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${name}-${lang}.png`, fullPage: true });
    console.log(`saved ${OUT}/${name}-${lang}.png`);
  }
  await ctx.close();
}

await browser.close();
