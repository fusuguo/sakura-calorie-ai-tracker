import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://127.0.0.1:4173";

const ITEMS = [
  ["breakfast", "珍珠奶茶（大杯）", [["珍珠奶茶", 320]]],
  [
    "breakfast",
    "燕麦粥配蓝莓",
    [
      ["燕麦粥", 180],
      ["蓝莓", 20],
    ],
  ],
  [
    "breakfast",
    "煎蛋 + 吐司 + 牛油果",
    [
      ["煎蛋", 90],
      ["全麦吐司", 140],
      ["牛油果", 120],
    ],
  ],
  [
    "lunch",
    "四菜一汤",
    [
      ["宫保鸡丁", 260],
      ["番茄炒蛋", 180],
      ["清炒西兰花", 90],
      ["米饭", 200],
    ],
  ],
  [
    "lunch",
    "六样小食",
    [
      ["牛肉面", 380],
      ["卤蛋", 70],
      ["凉拌黄瓜", 40],
      ["草莓", 30],
      ["酸奶", 90],
      ["苹果", 60],
    ],
  ],
  ["dinner", "麻辣火锅", [["麻辣火锅", 900]]],
];

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL ?? "chrome",
});
const page = await browser.newPage({
  viewport: { width: 430, height: 1400 },
  deviceScaleFactor: 2,
});
await page.goto(BASE, { waitUntil: "load", timeout: 30000 });

await page.evaluate(async (items) => {
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
    today.getDate(),
  ).padStart(2, "0")}`;
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("calorie-ai-tracker", 2);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const tx = db.transaction(["entries", "settings"], "readwrite");
  const store = tx.objectStore("entries");
  items.forEach(([mealType, title, foods], i) => {
    store.put({
      id: `seed-${i}`,
      date: key,
      time: today.setHours(8 + i, 0, 0, 0),
      mealType,
      title,
      items: (foods as [string, number][]).map(([name, kcal]) => ({
        name,
        quantity: "1 份",
        kcal,
        protein: 10,
        carbs: 20,
        fat: 8,
      })),
      source: "text",
      confidence: "medium",
      updated: Date.now(),
    });
  });
  tx.objectStore("settings").put({ version: 1 }, "goals");
  await new Promise((r) => (tx.oncomplete = r));
}, ITEMS);

await page.reload({ waitUntil: "load", timeout: 30000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: ".tmp/day.png", fullPage: true });
await page.screenshot({
  path: ".tmp/day-zoom.png",
  clip: { x: 0, y: 495, width: 430, height: 620 },
});
const tiles = page.locator("div[role=img]");
const n = await tiles.count();
for (let i = 0; i < n; i++) await tiles.nth(i).screenshot({ path: `.tmp/tile-${i}.png` });
console.log("tiles", n);
console.log("shot .tmp/day.png", await page.title());
await browser.close();
