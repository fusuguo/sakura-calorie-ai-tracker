/** One day: the calorie ring, macros, and the meals logged. */
import { useEffect, useMemo, useRef, useState } from "react";
import { dayKey, relativeDay } from "../data/dates";
import { useI18n } from "../data/i18n";
import {
  categoriesForIds,
  type FoodIconCategory,
  iconPath,
  iconsForNames,
  TONE_STYLES,
} from "../data/foodIcons";
import {
  type Entry,
  mealTypeLabel,
  MEAL_TYPES,
  type Note,
  newId,
} from "../data/model";
import { dayTotals, entryTotals } from "../data/stats";
import { Cal } from "./Cal";
import { type IconPick, IconPicker } from "./IconPicker";
import { IconZoom } from "./IconZoom";
import { Button, Icon, MacroBars, MacroLine, PageTitle, Ring } from "./kit";
import { go, href } from "./router";
import { useApp } from "./state";

/** Each meal family keeps its own washi-tape colour on its card. */
const TAPE: Record<(typeof MEAL_TYPES)[number], string> = {
  breakfast: "tape tape-butter",
  lunch: "tape",
  dinner: "tape tape-lavender",
  snack: "tape tape-rose",
};

/** The hanko seal character stamped beside each meal name. */
const SEAL: Record<(typeof MEAL_TYPES)[number], string> = {
  breakfast: "早",
  lunch: "午",
  dinner: "晚",
  snack: "加",
};

function Thumb({ photo }: { photo: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(photo);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);
  // A circular photo sticker (Mastercard) with a paper rim.
  return url ? (
    <img
      src={url}
      alt=""
      className="size-12 shrink-0 rounded-full object-cover ring-2 ring-card shadow-[0_2px_6px_rgb(216_140_160/0.25)]"
    />
  ) : null;
}

/** One Twemoji picture, with the raw emoji as a no-network fallback. */
function Glyph({
  category,
  className,
  emojiClass,
}: {
  category: FoodIconCategory;
  className: string;
  emojiClass: string;
}) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <span
        aria-hidden="true"
        className={`grid place-items-center leading-none ${className} ${emojiClass}`}
      >
        {category.emoji}
      </span>
    );
  }
  return (
    <img
      src={iconPath(category.id)}
      alt=""
      draggable={false}
      loading="lazy"
      className={className}
      onError={() => setBroken(true)}
    />
  );
}

/**
 * The collage inside one meal tile. One food gets one big sticker; two to four
 * foods are laid out inside the same 48px square — two side by side, three as a
 * wide one over a pair, four as a 2x2 grid — so a mixed plate reads at a glance
 * without taking up more room in the row. Shared by the auto collage and the
 * hand-picked icon override.
 */
function GlyphCollage({ categories }: { categories: FoodIconCategory[] }) {
  const [first, ...rest] = categories;
  const tone = TONE_STYLES[first?.tone ?? "neutral"];
  return (
    <div
      className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-full p-1 ring-2 ring-card shadow-[0_2px_6px_rgb(216_140_160/0.25)] ${tone.bg}`}
    >
      {!first ? null : rest.length === 0 ? (
        <Glyph category={first} className="size-7" emojiClass="text-xl" />
      ) : rest.length === 1 ? (
        <div className="flex items-center justify-center gap-0.5">
          <Glyph category={first} className="size-[19px]" emojiClass="text-sm" />
          <Glyph
            category={rest[0] as FoodIconCategory}
            className="size-[19px]"
            emojiClass="text-sm"
          />
        </div>
      ) : rest.length === 2 ? (
        <div className="grid place-items-center gap-0.5">
          <Glyph category={first} className="size-5" emojiClass="text-base" />
          <div className="flex items-center justify-center gap-1">
            <Glyph category={rest[0] as FoodIconCategory} className="size-4" emojiClass="text-xs" />
            <Glyph category={rest[1] as FoodIconCategory} className="size-4" emojiClass="text-xs" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 place-items-center gap-0.5">
          {categories.map((category) => (
            <Glyph
              key={category.id}
              category={category}
              className="size-4.5"
              emojiClass="text-[11px]"
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The tile for a meal: a hand-picked icon override wins, then the photo, then
 * the auto collage from the food names. A plain click zooms the sticker for a
 * closer look; long-press (touch), right-click or double-click (mouse) opens
 * the editor instead.
 */
function MealTile({
  entry,
  names,
  onEdit,
  onZoom,
}: {
  entry: Entry;
  names: string[];
  onEdit: () => void;
  onZoom: () => void;
}) {
  const { t: tr } = useI18n();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoomTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (zoomTimer.current) clearTimeout(zoomTimer.current);
    },
    [],
  );

  const clear = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const override = categoriesForIds(entry.icons);
  const label = tr(
    `${names.filter(Boolean).join("、") || "餐食"}：食物图标，点按放大，长按可编辑`,
    `${names.filter(Boolean).join(", ") || "Meal"}: food stickers, tap to enlarge, long-press to edit`,
  );

  return (
    <button
      type="button"
      aria-label={label}
      title={tr("点按放大 · 长按、右键或双击编辑", "Tap to enlarge · long-press, right-click or double-click to edit")}
      className="shrink-0 cursor-pointer select-none rounded-full focus-visible:outline-2 focus-visible:outline-brand-500"
      style={{ WebkitTouchCallout: "none" }}
      onContextMenu={(e) => {
        // Never show the browser menu on the sticker. With a mouse, right-click
        // opens the editor right away; touch keeps the long-press gesture.
        e.preventDefault();
        clear();
        // Browsers fire contextmenu as a PointerEvent; older Safari may not,
        // in which case touch users still have the long-press gesture.
        if ((e.nativeEvent as PointerEvent).pointerType === "mouse") onEdit();
      }}
      onPointerDown={(e) => {
        // Only the primary button arms the long-press; a right-click must not
        // leave a timer that would re-open the sheet after it was closed.
        if (e.button !== 0) return;
        fired.current = false;
        start.current = { x: e.clientX, y: e.clientY };
        clear();
        timer.current = setTimeout(() => {
          fired.current = true;
          onEdit();
        }, 450);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) clear();
      }}
      onPointerUp={clear}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onDoubleClick={() => {
        clear();
        if (zoomTimer.current) {
          clearTimeout(zoomTimer.current);
          zoomTimer.current = null;
        }
        onEdit();
      }}
      onClick={(e) => {
        // Swallow the click that ends a long-press so it never zooms or edits.
        if (fired.current) {
          e.preventDefault();
          e.stopPropagation();
          fired.current = false;
          return;
        }
        // Touch taps zoom at once. With a mouse, wait out the double-click
        // window first: the zoom overlay would otherwise swallow click #2.
        if (e.detail >= 2) return;
        if (zoomTimer.current) clearTimeout(zoomTimer.current);
        if (window.matchMedia("(pointer: fine)").matches) {
          zoomTimer.current = setTimeout(() => {
            zoomTimer.current = null;
            onZoom();
          }, 260);
        } else {
          onZoom();
        }
      }}
    >
      {override ? (
        <GlyphCollage categories={override} />
      ) : entry.photo ? (
        <Thumb photo={entry.photo} />
      ) : (
        <GlyphCollage categories={iconsForNames(names)} />
      )}
    </button>
  );
}

function MealRow({
  entry,
  onDelete,
  onEditIcon,
  onZoomIcon,
}: {
  entry: Entry;
  onDelete: () => void;
  onEditIcon: () => void;
  onZoomIcon: () => void;
}) {
  const { t: tr } = useI18n();
  const t = entryTotals(entry);
  const names = entry.items.length > 0 ? entry.items.map((i) => i.name) : [entry.title];
  // One journal row: dashed rule above, like a pen line on the page.
  return (
    <li className="flex items-center gap-3 border-t border-dashed border-hairline py-3 first:border-t-0">
      <MealTile entry={entry} names={names} onEdit={onEditIcon} onZoom={onZoomIcon} />
      <a
        href={href({ name: "edit", id: entry.id })}
        className="min-w-0 flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <div className="truncate font-medium">{entry.title}</div>
        <div className="truncate text-xs text-stone-500">
          {entry.items.map((i) => i.name).join(", ")}
        </div>
        <MacroLine n={t} />
      </a>
      <div className="num shrink-0 text-right text-lg font-semibold">
        {Math.round(t.kcal)}
        <span className="ml-0.5 font-sans text-xs font-normal text-stone-500">
          {tr("千卡", "kcal")}
        </span>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="rounded-full p-2 text-stone-400 transition hover:bg-note-rose hover:text-rose-700"
        aria-label={tr(`删除 ${entry.title}`, `Delete ${entry.title}`)}
      >
        <Icon name="trash" className="size-4" />
      </button>
    </li>
  );
}

/**
 * The cute bits that bounce behind the diary notes, picked fresh each visit.
 * Grouped by flavour — sweets and fruit, wagashi, flowers, little animals,
 * sky and sparkles, toys — so a stack of notes never reads the same twice.
 */
const DRIFT_EMOJI = [
  // sweets and fruit
  "🍓",
  "🍑",
  "🍒",
  "🍇",
  "🍉",
  "🍊",
  "🍋",
  "🍎",
  "🍰",
  "🧁",
  "🍩",
  "🍪",
  "🍬",
  "🍭",
  "🍫",
  "🍦",
  "🍨",
  "🍧",
  "🥐",
  "🥞",
  // wagashi and tea
  "🍡",
  "🍘",
  "🍙",
  "🍥",
  "🧇",
  "🍵",
  "🧋",
  "☕",
  // flowers and greenery
  "🌸",
  "🌷",
  "🌼",
  "🌻",
  "🌹",
  "🌺",
  "🪻",
  "🌿",
  "🍀",
  "🍃",
  "🌱",
  "🪴",
  // little animals
  "🐰",
  "🐱",
  "🐶",
  "🐻",
  "🐼",
  "🐨",
  "🐹",
  "🦊",
  "🐥",
  "🐤",
  "🦄",
  "🐳",
  "🐬",
  "🦋",
  // sky and sparkles
  "✨",
  "⭐",
  "🌟",
  "💫",
  "🌙",
  "🌈",
  "☁️",
  "❄️",
  "🫧",
  "💖",
  "💕",
  "💗",
  // toys and little things
  "🎈",
  "🎀",
  "🧸",
  "🎏",
  "🎐",
  "🏮",
  "🪁",
  "🎠",
  "🎡",
  "🪄",
  "🎁",
  "🧃",
];
const DRIFT_COUNT = 6;
/** How big a drifting bit may be, in px: small, so it stays backdrop. */
const DRIFT_MIN = 11;
const DRIFT_MAX = 16;

/**
 * A handful of tiny emoji bouncing inside the diary block, DVD-logo style:
 * straight lines, a turn at each edge of the block. Positions live in refs
 * and move by transform, so nothing re-renders while they float.
 */
function DriftField() {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const [bits] = useState(() =>
    Array.from({ length: DRIFT_COUNT }, (_, i) => ({
      emoji: DRIFT_EMOJI[Math.floor(Math.random() * DRIFT_EMOJI.length)] ?? "✨",
      size: DRIFT_MIN + Math.floor(Math.random() * (DRIFT_MAX - DRIFT_MIN + 1)),
      // Brighter than the paper: they read through the translucent notes.
      opacity: 0.55 + (i % 3) * 0.1,
    })),
  );

  useEffect(() => {
    const field = fieldRef.current;
    if (!field || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pad = 4;
    const parts = bits.map((b) => ({
      size: b.size,
      x: pad + Math.random() * Math.max(1, field.clientWidth - b.size - pad * 2),
      y: pad + Math.random() * Math.max(1, field.clientHeight - b.size - pad * 2),
      vx: (12 + Math.random() * 20) * (Math.random() < 0.5 ? -1 : 1),
      vy: (12 + Math.random() * 20) * (Math.random() < 0.5 ? -1 : 1),
    }));
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      parts.forEach((p, i) => {
        const maxX = Math.max(pad, field.clientWidth - p.size - pad);
        const maxY = Math.max(pad, field.clientHeight - p.size - pad);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x <= pad) {
          p.x = pad;
          p.vx = Math.abs(p.vx);
        } else if (p.x >= maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y <= pad) {
          p.y = pad;
          p.vy = Math.abs(p.vy);
        } else if (p.y >= maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy);
        }
        const el = refs.current[i];
        if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [bits]);

  return (
    <div ref={fieldRef} className="drift-field" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed-size decorative list
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="drift-bit"
          style={{ fontSize: b.size, opacity: b.opacity }}
        >
          {b.emoji}
        </span>
      ))}
    </div>
  );
}

/**
 * One diary line as a pasted-in sticky note: translucent paper tints and a
 * slight tilt, so the bouncing emoji backdrop shows through and a stack of
 * notes reads like a journal page.
 */
function NoteRow({
  note,
  index,
  onEdit,
  onDelete,
}: {
  note: Note;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t: tr } = useI18n();
  const at = new Date(note.time);
  const stamp = `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
  const tilt = index % 2 === 0 ? "-rotate-[0.4deg]" : "rotate-[0.35deg]";
  const paper = index % 2 === 0 ? "bg-note-butter/55" : "bg-note-rose/45";
  return (
    <div className={`relative overflow-hidden rounded-lg px-3 py-2 shadow-sm ${paper} ${tilt}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm whitespace-pre-wrap">{note.text}</p>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full p-1.5 text-stone-400 transition hover:bg-card hover:text-ink"
            aria-label={tr("修改这条笔记", "Edit this note")}
          >
            <Icon name="edit" className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="rounded-full p-1.5 text-stone-400 transition hover:bg-note-rose hover:text-rose-700"
            aria-label={tr("删除这条笔记", "Delete this note")}
          >
            <Icon name="trash" className="size-3.5" />
          </button>
        </div>
      </div>
      <div className="num mt-1.5 flex items-center justify-end gap-1 text-[10px] text-stone-500">
        {stamp}
        <span aria-hidden="true">🪨</span>
      </div>
    </div>
  );
}

export function Day({ date }: { date?: string | undefined }) {
  const { entries, notes, goals, removeEntry, saveEntry, saveNote, removeNote } = useApp();
  const { lang, t: tr } = useI18n();
  const today = dayKey();
  const day = date ?? today;
  const mine = useMemo(() => entries.filter((e) => e.date === day), [entries, day]);
  const dayNotes = useMemo(() => notes.filter((n) => n.date === day), [notes, day]);
  // The meal whose sticker is being re-dressed; null while the sheet is shut.
  const [iconEdit, setIconEdit] = useState<Entry | null>(null);
  // The meal whose sticker is zoomed in for a closer look; null while shut.
  const [zoomEntry, setZoomEntry] = useState<Entry | null>(null);
  const applyIcon = (pick: IconPick | null) => {
    const target = iconEdit;
    setIconEdit(null);
    if (!target) return;
    if (pick === null) {
      // "恢复自动": drop both the override and the photo, back to the collage.
      const { photo: _photo, icons: _icons, ...rest } = target;
      void saveEntry(rest);
      return;
    }
    if (pick.photo) {
      const { icons: _icons, ...rest } = target;
      void saveEntry({ ...rest, photo: pick.photo });
      return;
    }
    if (pick.icons) void saveEntry({ ...target, icons: pick.icons });
  };
  // The little stone's input: null while shut, the draft (and the note being
  // rewritten) while open. It shuts again when the day changes.
  const [stone, setStone] = useState<{ id?: string; text: string } | null>(null);
  const [stoneBusy, setStoneBusy] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: day is the trigger, not a read
  useEffect(() => setStone(null), [day]);
  // Meals actually logged today, in order: the tape alternates their sides.
  const shown = useMemo(() => MEAL_TYPES.filter((t) => mine.some((e) => e.mealType === t)), [mine]);
  const totals = useMemo(() => dayTotals(entries, day), [entries, day]);
  // The calendar: open when this day has nothing to read yet, and whenever
  // the past is being looked back on; mini once today has entries.
  const [calOpen, setCalOpen] = useState(() => mine.length === 0 || day !== today);
  // Coming back to today keeps the calendar exactly as it was — no snap.
  const prevDay = useRef(day);
  useEffect(() => {
    if (prevDay.current === day) return;
    prevDay.current = day;
    if (day !== today) setCalOpen(true);
  }, [day, today]);

  return (
    <>
      <PageTitle title={relativeDay(day, today, lang)} />

      <section className="card tape flex flex-col gap-6">
        {/* Mini: the month sits beside the ring, like the lab's calrow. */}
        <Cal
          open={calOpen}
          onToggle={setCalOpen}
          day={day}
          side={
            <Ring
              value={totals.kcal}
              goal={goals.kcal}
              size={132}
              className="size-[132px] sm:size-[190px]"
            />
          }
        />
        {/* The day's diary: little stones, between the month and the bars.
            Its own backdrop: cute bits bouncing inside the notes block. */}
        {dayNotes.length > 0 ? (
          <div className="relative grid w-full gap-2">
            <DriftField />
            {dayNotes.map((n, i) => (
              <NoteRow
                key={n.id}
                note={n}
                index={i}
                onEdit={() => setStone({ id: n.id, text: n.text })}
                onDelete={() => void removeNote(n.id)}
              />
            ))}
          </div>
        ) : null}
        <div className="w-full">
          {/* Open calendar: the ring steps aside, so the goal rides here. */}
          <MacroBars totals={totals} goals={goals} kcalOpen={calOpen} />
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button
              icon="plus"
              onClick={() => go({ name: "log", ...(day !== today ? { date: day } : {}) })}
            >
              {tr("记录一餐", "Log a meal")}
            </Button>
            {/* The diary stays on this page: the button only opens its input,
                and sits right beside the meal button on every screen. */}
            <Button
              variant="secondary"
              aria-pressed={stone !== null}
              onClick={() => setStone(stone ? null : { text: "" })}
            >
              {tr("小石头🪨", "Pebble🪨")}
            </Button>
          </div>
          <div className={`fold-y ${stone ? "open mt-3" : ""}`}>
            {/* inert while shut: the clipped form must stay out of the tab
                order and the accessibility tree. */}
            <form
              className="flex items-start gap-2"
              inert={stone === null}
              onSubmit={(e) => {
                e.preventDefault();
                const text = stone?.text.trim();
                if (!text) return;
                const editing = dayNotes.find((n) => n.id === stone?.id);
                setStoneBusy(true);
                void saveNote({
                  id: stone?.id ?? newId(),
                  date: day,
                  text,
                  time: editing?.time ?? Date.now(),
                }).finally(() => {
                  setStoneBusy(false);
                  setStone(null);
                });
              }}
            >
              <textarea
                className="input min-h-16 flex-1 resize-y"
                placeholder={tr("给今天留一句话…", "Leave a line for today…")}
                value={stone?.text ?? ""}
                onChange={(e) => setStone((s) => (s ? { ...s, text: e.target.value } : s))}
                aria-label={tr("今天的笔记", "Today's note")}
              />
              <Button type="submit" busy={stoneBusy} disabled={!stone?.text.trim()}>
                {tr("记一笔", "Save")}
              </Button>
            </form>
          </div>
        </div>
      </section>

      <section className="mt-7 flex flex-col gap-6">
        {mine.length === 0 ? (
          <div className="card tape tape-butter text-center text-sm text-stone-500">
            <p className="text-base font-medium text-ink">
              {day === today
                ? tr("今天还没有记录", "Nothing logged today")
                : tr("这一天还没有记录", "Nothing logged on this day")}
              .
            </p>
            <p className="mt-1">
              {tr("打字或拍照：“一碗燕麦粥加香蕉，再来一杯咖啡”。", 'Type or snap a photo: "a bowl of oatmeal with banana and a coffee".')}
            </p>
            {entries.length === 0 ? (
              <p className="mt-3">
                <a
                  className="font-medium text-brand-700 underline underline-offset-2"
                  href="./demo.mp4"
                  target="_blank"
                  rel="noreferrer"
                >
                  {tr("观看 30 秒演示", "Watch a 30-second demo")}
                </a>
              </p>
            ) : null}
          </div>
        ) : (
          MEAL_TYPES.map((type) => {
            const list = mine.filter((e) => e.mealType === type);
            if (list.length === 0) return null;
            const kcal = list.reduce((s, e) => s + entryTotals(e).kcal, 0);
            const odd = shown.indexOf(type) % 2 === 1;
            return (
              <div key={type}>
                {/* The meal heading sits on the page, like a journal label. */}
                <div className="flex items-baseline justify-between px-1 pt-1">
                  <h2 className="flex items-center gap-1.5 text-base font-semibold">
                    <span className="hanko" aria-hidden="true">
                      {SEAL[type]}
                    </span>
                    🌸 {mealTypeLabel(type, lang)}
                  </h2>
                  <span className="num text-sm text-stone-500">
                    {Math.round(kcal)} {tr("千卡", "kcal")}
                  </span>
                </div>
                {/* One taped paper card per meal; tape alternates sides. */}
                <div className={`card mt-3 py-1 ${odd ? "tape-right" : ""} ${TAPE[type]}`}>
                  <ul>
                    {list.map((e) => (
                      <MealRow
                        key={e.id}
                        entry={e}
                        onDelete={() => void removeEntry(e.id)}
                        onEditIcon={() => setIconEdit(e)}
                        onZoomIcon={() => setZoomEntry(e)}
                      />
                    ))}
                  </ul>
                </div>
              </div>
            );
          })
        )}
      </section>

      {iconEdit ? (
        <IconPicker
          entry={iconEdit}
          names={iconEdit.items.length > 0 ? iconEdit.items.map((i) => i.name) : [iconEdit.title]}
          onApply={applyIcon}
          onClose={() => setIconEdit(null)}
        />
      ) : null}

      {zoomEntry ? (
        <IconZoom
          entry={zoomEntry}
          names={
            zoomEntry.items.length > 0 ? zoomEntry.items.map((i) => i.name) : [zoomEntry.title]
          }
          onClose={() => setZoomEntry(null)}
        />
      ) : null}
    </>
  );
}
