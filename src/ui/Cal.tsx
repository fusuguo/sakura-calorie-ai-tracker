/**
 * The eating-trace calendar: a month of little cells, one emoji per logged
 * day, pink depth for how much was eaten. Mini sits beside the ring; open it
 * and the ring steps aside while the goal joins the macro bars below.
 */
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { type CalCell, monthCells } from "../data/calendar";
import { dayKey } from "../data/dates";
import { useI18n } from "../data/i18n";
import { go } from "./router";
import { useApp } from "./state";

const WEEK = { zh: ["日", "一", "二", "三", "四", "五", "六"], en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] };

/** Pink depth, lightest to deepest (the sakura scale). */
const LEVEL_BG: Record<number, string> = {
  1: "bg-brand-100",
  2: "bg-brand-200",
  3: "bg-brand-400",
  4: "bg-brand-600",
  5: "bg-brand-800",
};

function Cell({
  cell,
  selected,
  onPick,
}: {
  cell: CalCell;
  /** The day the page is showing, ringed so you know where you are. */
  selected: boolean;
  onPick: (c: CalCell) => void;
}) {
  const { t } = useI18n();
  // The cell takes its size and type size from the --cell custom property
  // (see styles.css), so opening and folding the month is one smooth morph.
  const base = "cal-cell relative grid place-items-center rounded-[6px]";
  if (cell.future) {
    return <div className={`${base} border border-dashed border-hairline/70`} aria-hidden="true" />;
  }
  if (cell.level === 0 && !cell.today) {
    return (
      <div
        className={`${base} bg-paper-deep/50`}
        title={t(`${cell.day} 日 · 未记录`, `${cell.day} · no entry`)}
        aria-label={t(`${cell.day} 日，未记录`, `${cell.day}, no entry`)}
      />
    );
  }
  // Today is always a way back, even before anything is logged: a blank
  // today still renders as its ringed button instead of a dead cell.
  const blank = cell.level === 0;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onPick(cell);
      }}
      title={
        blank
          ? t(`${cell.day} 日 · 今天 · 未记录`, `${cell.day} · today · no entry`)
          : t(`${cell.day} 日 · ${Math.round(cell.kcal)} 千卡 · ${cell.meals} 笔`, `${cell.day} · ${Math.round(cell.kcal)} kcal · ${cell.meals} entries`)
      }
      aria-label={
        blank
          ? t(`${cell.day} 日，今天，未记录，点开回到今天`, `${cell.day}, today, no entry, tap to return to today`)
          : t(`${cell.day} 日，${Math.round(cell.kcal)} 千卡，${cell.meals} 笔记录，点开查看`, `${cell.day}, ${Math.round(cell.kcal)} kcal, ${cell.meals} entries, tap to view`)
      }
      className={`${base} ${blank ? "bg-paper-deep/50" : LEVEL_BG[cell.level]} ${
        !blank && cell.level >= 4 ? "text-white" : "text-ink"
      } hover:scale-110 ${
        cell.today
          ? "ring-2 ring-brand-600 ring-offset-1 ring-offset-card"
          : selected
            ? "ring-2 ring-ink ring-offset-1 ring-offset-card"
            : ""
      }`}
    >
      <span className="leading-none">{cell.emoji}</span>
    </button>
  );
}

export function Cal({
  open,
  onToggle,
  day,
  side,
}: {
  open: boolean;
  onToggle: (open: boolean) => void;
  /** The day the page is showing: tapping its own cell just folds the month. */
  day: string;
  /** Shown beside the mini grid while folded (the ring), hidden when open. */
  side?: ReactNode;
}) {
  const { entries, goals } = useApp();
  const { lang, t } = useI18n();
  const today = dayKey();
  const [ym, setYm] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  // Arriving from elsewhere (the week list, a deep link): show the month the
  // day being read belongs to. Clicks inside the grid already match it.
  useEffect(() => {
    const [yy, mm] = day.split("-").map(Number);
    if (!yy || !mm) return;
    setYm((cur) => (cur.y === yy && cur.m === mm - 1 ? cur : { y: yy, m: mm - 1 }));
  }, [day]);
  const cells = useMemo(
    () => monthCells(entries, ym.y, ym.m, goals.kcal, today),
    [entries, ym, goals.kcal, today],
  );
  const now = new Date();
  const atCurrent = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const atFloor = ym.y === now.getFullYear() && ym.m === 0;
  const first = new Date(ym.y, ym.m, 1).getDay();
  const logged = cells.filter((c) => c.level > 0).length;

  const shift = (n: number) => {
    setYm(({ y, m }) => {
      const next = m + n;
      if (next < 0) return { y: y - 1, m: 11 };
      if (next > 11) return { y: y + 1, m: 0 };
      return { y, m: next };
    });
  };

  const pick = (cell: CalCell) => {
    // Already on that day: the tap just folds or opens the month.
    if (cell.key === day) {
      onToggle(!open);
      return;
    }
    // Blank and future cells carry no handler of their own: their clicks
    // bubble to the wrapper, which folds the open month instead of jumping
    // to a page with nothing on it.
    go({ name: "day", date: cell.key });
  };

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={() => shift(-1)}
            disabled={atFloor}
            aria-label={t("上一月", "Previous month")}
            className="grid size-6 shrink-0 place-items-center rounded-full border border-hairline bg-card text-stone-500 transition hover:border-brand-400 hover:text-brand-700 disabled:opacity-30"
          >
            ‹
          </button>
          <h3 className={`truncate font-semibold ${open ? "text-sm" : "text-xs"}`}>
            {t(`${ym.y}年${ym.m + 1}月`, `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][ym.m]} ${ym.y}`)}
          </h3>
          <button
            type="button"
            onClick={() => shift(1)}
            disabled={atCurrent}
            aria-label={t("下一月", "Next month")}
            className="grid size-6 shrink-0 place-items-center rounded-full border border-hairline bg-card text-stone-500 transition hover:border-brand-400 hover:text-brand-700 disabled:opacity-30"
          >
            ›
          </button>
          {/* Beside the month it belongs to; on phones the mini grid itself
              is the way in, so the button only shows once open (or on desktop). */}
          <button
            type="button"
            onClick={() => onToggle(!open)}
            aria-pressed={open}
            className={`chip ml-1 ${open ? "" : "hidden sm:inline-flex"}`}
          >
            {open ? t("收起", "Collapse") : t("放大", "Expand")}
          </button>
        </div>
        {open ? (
          <span className="num shrink-0 text-xs text-stone-500">
            {t(`已记录 ${logged} 天`, `${logged} days logged`)}
          </span>
        ) : null}
      </div>

      {/* Folded: the little month sits left; whatever `side` brings (the ring)
          centres itself in the space that is left, never glued to the grid.
          Tapping the mini grid opens it. */}
      <div className={`flex items-center ${open ? "" : "gap-4"}`}>
        {/* fit-content both ways: the wrapper hugs the grid, so it grows and
            shrinks in step with the --cell morph instead of jumping. */}
        {/* Mini: the pocket grid is the way in. Open: any blank spot in it
            (an empty day, the margins) folds it back — logged cells stop the
            click, so only true blank space collapses. */}
        <div className="w-fit min-w-0 cursor-pointer" onClick={() => onToggle(!open)}>
          {/* Weekday header: folds away with the month, eases back on open. */}
          <div className={`fold-y ${open ? "open mb-1" : ""}`}>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-stone-400">
              {WEEK[lang].map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
          </div>

          <div className={`cal-grid ${open ? "cal-open" : "cal-mini"}`}>
            {Array.from({ length: first }, (_, i) => (
              <div key={`b${i}`} aria-hidden="true" />
            ))}
            {cells.map((c) => (
              <Cell key={c.day} cell={c} selected={c.key === day} onPick={pick} />
            ))}
          </div>
        </div>
        {/* The ring's berth: always mounted so it can fade in and out with the
            fold instead of popping; it stops taking space once gone. */}
        {side ? (
          <div
            className={`side-slot grid min-w-0 place-items-center ${open ? "gone" : ""}`}
            style={{ flexGrow: open ? 0 : 1, flexBasis: "0%" }}
            aria-hidden={open}
          >
            {side}
          </div>
        ) : null}
      </div>
    </div>
  );
}
