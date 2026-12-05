/**
 * Download the food icon set: for every category in `src/data/foodIcons.ts`,
 * fetch its emoji as a Twemoji SVG and save it as
 * `public/icons/food/<category id>.svg`.
 *
 * Run it after editing the category table:
 *
 *   bun scripts/fetch-food-emoji.ts
 *
 * Icons are committed, so the app itself never touches the network; this is a
 * maintenance script. Twemoji is CC-BY 4.0 — see ATTRIBUTION.txt next to the
 * icons.
 */
import { existsSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { FOOD_ICON_CATEGORIES } from "../src/data/foodIcons.ts";

const PIN = "17.0.3";
const CDN = `https://cdn.jsdelivr.net/gh/jdecked/twemoji@${PIN}/assets/svg`;
const OUT = join(import.meta.dir, "../public/icons/food");

/** Twemoji filenames: lowercase hex codepoints, `-` joined, no U+FE0F. */
function fileName(emoji: string): string {
  return [...emoji]
    .map((c) => c.codePointAt(0) ?? 0)
    .filter((cp) => cp !== 0xfe0f)
    .map((cp) => cp.toString(16))
    .join("-");
}

const missing: string[] = [];
const wanted = new Set<string>();

for (const [i, category] of FOOD_ICON_CATEGORIES.entries()) {
  const file = `${fileName(category.emoji)}.svg`;
  const target = join(OUT, `${category.id}.svg`);
  wanted.add(`${category.id}.svg`);

  const response = await fetch(`${CDN}/${file}`);
  const svg = await response.text();
  if (!response.ok || !svg.trimStart().startsWith("<svg")) {
    missing.push(`${category.id} (${category.emoji} → ${file}, HTTP ${response.status})`);
    continue;
  }
  await Bun.write(target, svg);
  process.stdout.write(`\r${i + 1}/${FOOD_ICON_CATEGORIES.length} ${category.id}          `);
}

// Drop icons whose category no longer exists.
for (const name of readdirSync(OUT)) {
  if (name.endsWith(".svg") && !wanted.has(name)) {
    unlinkSync(join(OUT, name));
    console.log(`\nremoved stale ${name}`);
  }
}

await Bun.write(
  join(OUT, "ATTRIBUTION.txt"),
  `Food category icons
====================

Every SVG in this folder is a Twemoji glyph (Twitter's open-source emoji art),
downloaded from https://github.com/jdecked/twemoji at version ${PIN} and renamed
after the food category it represents (e.g. 1f35a.svg → rice.svg, the bowl of
rice).

Twemoji — https://github.com/jdecked/twemoji
Graphics license: CC-BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Code license: MIT

The set covers the whole Unicode "Food & Drink" emoji group plus the edible
animals, seafood, grains, seasoning and kitchen kit that a food log needs, so
the app can illustrate a meal without any AI call or network request. Icons are
regenerated with \`bun scripts/fetch-food-emoji.ts\` from the category table in
src/data/foodIcons.ts.
`,
);

console.log(
  `\n${FOOD_ICON_CATEGORIES.length - missing.length}/${FOOD_ICON_CATEGORIES.length} icons written`,
);
if (missing.length) {
  console.log(`missing:\n  ${missing.join("\n  ")}`);
  process.exitCode = 1;
}
console.log(`total svg files: ${readdirSync(OUT).filter((f) => f.endsWith(".svg")).length}`);
if (!existsSync(OUT)) console.log("output folder was missing");
