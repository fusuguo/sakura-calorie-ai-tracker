/** Phone-sized check of the edit page: the wide table must scroll inside the
 *  card, never stretch the page. Seeds one six-item meal, then reloads. */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://127.0.0.1:4173";
const ID = "seed-edit";

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});

// Load once so the app creates the DB schema, then seed.
await page.goto(BASE, { waitUntil: "load", timeout: 30000 });
await page.evaluate(async (id) => {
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
  tx.objectStore("entries").put({
    id,
    date: key,
    time: today.setHours(12, 30, 0, 0),
    mealType: "lunch",
    title: "凯撒鸡肉沙拉配可乐",
    input: "中午吃了凯撒鸡肉沙拉，还有一罐可乐",
    items: [
      { name: "凯撒沙拉（鸡肉）", quantity: "1 大碗", kcal: 320, protein: 25, carbs: 12, fat: 19 },
      { name: "沙拉酱", quantity: "2 汤匙", kcal: 140, protein: 1, carbs: 2, fat: 15 },
      { name: "面包丁", quantity: "30 g", kcal: 120, protein: 3, carbs: 22, fat: 3 },
      { name: "帕玛森芝士", quantity: "15 g", kcal: 60, protein: 5, carbs: 1, fat: 4 },
      { name: "可乐", quantity: "330 ml", kcal: 139, protein: 0, carbs: 35, fat: 0 },
      { name: "樱桃番茄", quantity: "6 颗", kcal: 18, protein: 1, carbs: 4, fat: 0 },
    ],
    source: "text",
    confidence: "medium",
    notes: "沙拉酱按常见凯撒酱估算；可乐为普通含糖版本。",
    updated: Date.now(),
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
        notes: "",
      },
      goals: { kcal: 2000, protein: 110, carbs: 230, fat: 70 },
      updated: Date.now(),
    },
    "me",
  );
  await new Promise((r) => (tx.oncomplete = r));
}, ID);

// Hash-only goto does NOT remount the app: reload so it re-reads IndexedDB.
await page.goto(`${BASE}/#/edit/${ID}`, { waitUntil: "load", timeout: 30000 });
await page.reload({ waitUntil: "load", timeout: 30000 });
await page.getByText("编辑记录").waitFor({ timeout: 15000 });
await page.waitForTimeout(600);

const report = await page.evaluate(() => {
  const doc = document.documentElement;
  const scroller = document.querySelector<HTMLElement>("div.overflow-x-auto");
  const table = scroller?.querySelector("table");
  const save = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes("保存修改"),
  );
  const saveBox = save?.getBoundingClientRect();
  return {
    pageScrollW: doc.scrollWidth,
    pageClientW: doc.clientWidth,
    pageOverflows: doc.scrollWidth > doc.clientWidth,
    scrollerFound: !!scroller,
    scrollerClientW: scroller?.clientWidth ?? 0,
    scrollerScrollW: scroller?.scrollWidth ?? 0,
    tableW: table ? Math.round(table.getBoundingClientRect().width) : 0,
    hintVisible: !!document.querySelector("p.sm\\:hidden"),
    saveVisible: !!saveBox && saveBox.left >= 0 && saveBox.right <= doc.clientWidth,
    saveBox: saveBox ? { left: Math.round(saveBox.left), right: Math.round(saveBox.right) } : null,
  };
});
console.log(JSON.stringify(report, null, 2));

await page.screenshot({ path: ".tmp/edit-mobile-fixed.png", fullPage: true });

// Slide the table inside its card: the right-hand macro columns must appear.
await page.evaluate(() => {
  const s = document.querySelector<HTMLElement>("div.overflow-x-auto");
  if (s) s.scrollLeft = s.scrollWidth;
});
await page.waitForTimeout(300);
const after = await page.evaluate(() => {
  const s = document.querySelector<HTMLElement>("div.overflow-x-auto");
  const doc = document.documentElement;
  return {
    scrollLeft: s?.scrollLeft ?? -1,
    pageStillFits: doc.scrollWidth <= doc.clientWidth,
  };
});
console.log("after-slide", JSON.stringify(after));
await page.screenshot({ path: ".tmp/edit-mobile-slid.png", fullPage: true });

await browser.close();
