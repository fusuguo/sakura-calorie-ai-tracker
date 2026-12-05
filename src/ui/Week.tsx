/** The week: calories per day against the goal, averages, streak. */
import { useMemo } from "react";
import { addDays, dayKey, formatDay, parseDay, weekStart } from "../data/dates";
import { useI18n } from "../data/i18n";
import { streak, weekSummary } from "../data/stats";
import { Button, Icon, MacroLine, PageTitle } from "./kit";
import { go, href } from "./router";
import { useApp } from "./state";

/** A hand-cut pastel block (Figma), each tile slightly off-axis like collage. */
function Tile({
  label,
  value,
  hint,
  tone,
  tilt,
}: {
  label: string;
  value: string;
  hint?: string;
  tone: string;
  tilt: string;
}) {
  return (
    <div className={`block-cut ${tone} ${tilt}`}>
      <div className="label mb-0.5">{label}</div>
      <div className="num text-2xl font-semibold tracking-tight">{value}</div>
      {hint ? <div className="text-xs text-stone-600">{hint}</div> : null}
    </div>
  );
}

export function Week({ date }: { date?: string | undefined }) {
  const { entries, goals } = useApp();
  const { lang, t } = useI18n();
  const today = dayKey();
  const start = weekStart(date ?? today);
  const week = useMemo(() => weekSummary(entries, start, goals), [entries, start, goals]);
  const thisWeek = start === weekStart(today);
  const end = addDays(start, 6);
  const locale = lang === "zh" ? "zh-CN" : "en-US";
  const range = `${parseDay(start).toLocaleDateString(locale, { month: "long", day: "numeric" })} – ${parseDay(end).toLocaleDateString(locale, { month: "long", day: "numeric" })}`;

  const max = Math.max(goals.kcal * 1.3, ...week.days.map((d) => d.kcal));
  const pct = (kcal: number) => (kcal / max) * 100;
  const diff = Math.round(week.average.kcal - goals.kcal);

  return (
    <>
      <PageTitle title={range} subtitle={thisWeek ? t("本周", "This week") : t("该周", "That week")}>
        <div className="flex items-center gap-1">
          <a
            className="rounded-full border border-hairline bg-card p-2 transition hover:border-brand-400 hover:text-brand-700"
            href={href({ name: "week", date: addDays(start, -7) })}
            aria-label={t("上一周", "Previous week")}
          >
            <Icon name="left" />
          </a>
          {!thisWeek ? (
            <a className="chip" href={href({ name: "week" })}>
              {t("本周", "This week")}
            </a>
          ) : null}
          <a
            className={`rounded-full border border-hairline bg-card p-2 transition hover:border-brand-400 hover:text-brand-700 ${thisWeek ? "pointer-events-none opacity-30" : ""}`}
            href={href({ name: "week", date: addDays(start, 7) })}
            aria-label={t("下一周", "Next week")}
            aria-disabled={thisWeek}
          >
            <Icon name="right" />
          </a>
        </div>
      </PageTitle>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile
          label={t("日均热量", "Daily average")}
          value={week.logged ? `${Math.round(week.average.kcal)}` : "–"}
          hint={week.logged ? t(`${diff > 0 ? "+" : ""}${diff} 千卡，对比目标`, `${diff > 0 ? "+" : ""}${diff} kcal vs goal`) : t("千卡", "kcal")}
          tone="bg-block-lime"
          tilt="-rotate-[0.6deg]"
        />
        <Tile
          label={t("达标", "On target")}
          value={`${week.onTarget}/${week.logged}`}
          hint={t("在目标 ±25% 以内", "Within ±25% of goal")}
          tone="bg-block-mint"
          tilt="rotate-[0.5deg]"
        />
        <Tile
          label={t("已记录", "Logged")}
          value={`${week.logged}/7`}
          hint={t("天", "days")}
          tone="bg-block-pink"
          tilt="-rotate-[0.4deg]"
        />
        <Tile
          label={t("连续", "Streak")}
          value={`${streak(entries, today)}`}
          hint={t("连续天数", "days in a row")}
          tone="bg-block-lilac"
          tilt="rotate-[0.6deg]"
        />
      </div>

      <section className="card tape mt-6" aria-label={t("每日热量", "Daily calories")}>
        <div className="relative mt-5 h-48">
          {/* The goal line reads like a pen trace across the page. */}
          <div
            className="absolute inset-x-0 border-t-2 border-dashed border-brand-400/60"
            style={{ bottom: `${pct(goals.kcal)}%` }}
          >
            <span className="absolute right-0 bottom-1 text-xs text-stone-500">
              {t(`目标 ${goals.kcal}`, `Goal ${goals.kcal}`)}
            </span>
          </div>
          <div className="grid h-full grid-cols-7 gap-2 sm:gap-4">
            {week.days.map((d) => {
              const over = d.kcal > goals.kcal * 1.1;
              const color = over ? "bg-rose-400" : d.onTarget ? "bg-brand-500" : "bg-brand-200";
              return (
                <a
                  key={d.date}
                  href={href({ name: "day", date: d.date })}
                  title={t(`${formatDay(d.date, "long", lang)}：${Math.round(d.kcal)} 千卡`, `${formatDay(d.date, "long", lang)}: ${Math.round(d.kcal)} kcal`)}
                  className="flex h-full flex-col items-center justify-end"
                >
                  {d.meals > 0 ? (
                    <>
                      <span className="num mb-1 text-[11px] text-stone-500">
                        {Math.round(d.kcal)}
                      </span>
                      <span
                        className={`w-full max-w-12 rounded-t-lg rounded-b-sm transition-[height] duration-700 ${color}`}
                        style={{ height: `${pct(d.kcal)}%` }}
                      />
                    </>
                  ) : (
                    <span className="h-1 w-full max-w-12 rounded-full bg-paper-deep" />
                  )}
                </a>
              );
            })}
          </div>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-2 text-center text-xs sm:gap-4">
          {week.days.map((d) => (
            <span
              key={d.date}
              className={d.date === today ? "font-bold text-brand-700" : "text-stone-500"}
            >
              {formatDay(d.date, "short", lang)}
            </span>
          ))}
        </div>
      </section>

      <section className="card mt-4 py-1">
        <ul className="divide-y divide-dashed divide-hairline">
          {week.days.map((d) => (
            <li key={d.date}>
              <a
                href={href({ name: "day", date: d.date })}
                className="flex items-center justify-between gap-3 py-3 hover:opacity-80"
              >
                <div>
                  <div className="font-medium">{formatDay(d.date, "long", lang)}</div>
                  {d.meals > 0 ? (
                    <MacroLine n={d} />
                  ) : (
                    <span className="text-xs text-stone-400">{t("未记录", "No entry")}</span>
                  )}
                </div>
                <div className="num text-right">
                  <span className="font-semibold">{Math.round(d.kcal)}</span>
                  <span className="text-xs text-stone-500"> / {goals.kcal}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-5 flex justify-center">
        <Button
          variant="secondary"
          icon="spark"
          disabled={week.logged === 0}
          onClick={() =>
            go({
              name: "coach",
              ask: t(
                "复盘我这一周的饮食：哪些做得好，下周该做哪些调整？",
                "Review my week of meals: what went well and what should I adjust next week?",
              ),
            })
          }
        >
          {t("让教练分析本周", "Ask the coach to review this week")}
        </Button>
      </div>
    </>
  );
}
