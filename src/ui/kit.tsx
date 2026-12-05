/** Small building blocks shared by the views. */
import { type ButtonHTMLAttributes, type ReactNode, useId } from "react";
import { useI18n } from "../data/i18n";
import type { Nutrients } from "../data/model";

const ICONS = {
  today:
    "M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  week: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  plus: "M12 5v14M5 12h14",
  target:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.5 7.5 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.5 7.5 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z",
  camera:
    "M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Zm8 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  mic: "M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm7-3a7 7 0 0 1-14 0m7 7v3",
  text: "M4 6h16M4 12h16M4 18h10",
  trash: "M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3",
  edit: "m4 20 4-1 11-11-3-3L5 16l-1 4Zm10-13 3 3",
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  spark:
    "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
  stop: "M7 7h10v10H7z",
  close: "M6 6l12 12M18 6 6 18",
  send: "M4 12 20 4l-4 16-4-7-8-1Z",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  check: "m5 12 5 5L20 7",
  retry: "M20 12a8 8 0 1 1-2.3-5.7L20 8.6M20 3v5.6h-5.6",
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  // The decisive ink pill (Lovable), pressed into the paper.
  primary: "btn-ink bg-ink text-paper hover:bg-stone-800 active:opacity-80",
  secondary:
    "border border-stone-400/60 bg-card text-ink hover:border-stone-500 hover:bg-paper active:opacity-80",
  ghost: "text-stone-600 hover:bg-paper-deep/60 hover:text-ink",
  danger: "text-rose-700 hover:bg-note-rose",
};

export function Button({
  variant = "primary",
  busy = false,
  icon,
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  busy?: boolean;
  icon?: IconName;
}) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    >
      {busy ? <Spinner /> : icon ? <Icon name={icon} className="size-4" /> : null}
      {children}
    </button>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`animate-spin ${className}`} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".25"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error" | "warn";
  children: ReactNode;
}) {
  // Sticky notes (Notion tints), each slightly off-axis like a real note.
  const tones = {
    info: "bg-note-mint text-emerald-900 -rotate-[0.4deg]",
    warn: "bg-note-butter text-amber-900 rotate-[0.4deg]",
    error: "bg-note-rose text-rose-900 -rotate-[0.4deg]",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg px-3 py-2 text-sm shadow-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

export function PageTitle({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[26px] font-medium tracking-tight">{title}</h1>
        {subtitle ? <p className="mt-0.5 text-sm text-stone-500">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

/**
 * A calorie ring: eaten against the goal, rose past it. A dashed hand-drawn
 * orbit (Mastercard) circles outside the progress track like a pen trace.
 */
export function Ring({
  value,
  goal,
  size = 176,
  className = "",
}: {
  value: number;
  goal: number;
  size?: number;
  className?: string;
}) {
  const stroke = 14;
  const r = (size - stroke) / 2 - 7;
  const c = 2 * Math.PI * r;
  const ratio = goal > 0 ? value / goal : 0;
  const over = ratio > 1;
  const left = Math.round(goal - value);
  // The ring scales like the bars: the solid arc runs to the goal, and the
  // rest of the circle carries the overage as a dashed rose arc.
  const fillFrac = Math.min(ratio, ratio > 0 ? 1 / ratio : 0);
  const fillLen = c * fillFrac;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t } = useI18n();
  return (
    <div
      className={`relative grid place-items-center ${className}`}
      style={className ? undefined : { width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90 h-full w-full" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 2}
          fill="none"
          strokeWidth={1.2}
          strokeDasharray="5 7"
          className="stroke-brand-400/70"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-paper-deep"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - fillLen}
          className={`transition-[stroke-dashoffset] duration-700 ${over ? "stroke-rose-400" : "stroke-brand-500"}`}
        />
        {over ? (
          <>
            {/* Window mask: only the circle past the goal shows the dashes. */}
            <mask id={`om${uid}`}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="#fff"
                strokeWidth={stroke}
                strokeDasharray={`${c - fillLen} ${c}`}
                strokeDashoffset={-fillLen}
              />
            </mask>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              strokeWidth={stroke}
              strokeDasharray="5 6"
              className="stroke-rose-400"
              mask={`url(#om${uid})`}
            />
          </>
        ) : null}
      </svg>
      <div className="absolute text-center">
        <div className="num text-2xl font-medium tracking-tight sm:text-3xl">
          {Math.round(value)}
        </div>
        <div className="text-[10px] text-stone-500 sm:text-xs">
          {t(`目标 ${goal} 千卡`, `Goal ${goal} kcal`)}
        </div>
        <div
          className={`num mt-1 text-[10px] font-semibold sm:text-xs ${over ? "text-rose-700" : "text-brand-700"}`}
        >
          {over ? t(`超出 ${-left}`, `${-left} over`) : t(`剩余 ${left}`, `${left} left`)}
        </div>
      </div>
    </div>
  );
}

type MacroRow = { key: keyof Nutrients; label: { zh: string; en: string }; bar: string; unit: string };

const MACROS: MacroRow[] = [
  { key: "protein", label: { zh: "蛋白质", en: "Protein" }, bar: "bg-protein-bar", unit: "g" },
  { key: "carbs", label: { zh: "碳水", en: "Carbs" }, bar: "bg-carbs-bar", unit: "g" },
  { key: "fat", label: { zh: "脂肪", en: "Fat" }, bar: "bg-fat-bar", unit: "g" },
];

/**
 * One labelled progress bar; shared by the macro rows and the kcal row.
 * The track scales to max(value, goal): within goal the fill simply grows to
 * the dashed goal line, and once past it the space beyond the line becomes a
 * rose dashed-outlined hatch whose width is exactly the overage — so "how
 * much over" reads off the bar at a glance.
 */
function MacroBar({
  m,
  v,
  g,
  fillClass = "",
}: {
  m: MacroRow;
  v: number;
  g: number;
  /** Extra classes for the fill, e.g. the kcal row's reveal-on-open. */
  fillClass?: string;
}) {
  const { lang, t } = useI18n();
  const scale = Math.max(v, g);
  // The solid fill never passes the goal: within goal it grows to the track
  // end, past goal it stops where the hatch begins.
  const fillPct = scale > 0 ? (Math.min(v, g) / scale) * 100 : 0;
  const goalPct = scale > 0 ? (g / scale) * 100 : 100;
  const over = v > g && g > 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium">{m.label[lang]}</span>
        <span className={`num ${over ? "font-semibold text-rose-700" : "text-stone-500"}`}>
          {Math.round(v)} / {g} {m.unit === "千卡" ? t("千卡", "kcal") : m.unit}
          {over ? ` · ${t(`超出 ${Math.round(v - g)}`, `${Math.round(v - g)} over`)}` : ""}
        </span>
      </div>
      <div className="relative h-2 overflow-hidden rounded-full bg-paper-deep">
        <div
          className={`h-full rounded-full ${m.bar} transition-[width] duration-700 ${fillClass}`}
          style={{ width: `${fillPct}%` }}
        />
        {/* The overage: a dashed rose segment from the goal line to the track
            end, its width exactly the excess share of the scaled track. */}
        {over ? (
          <div
            className="over-hatch absolute inset-y-0 right-0 rounded-r-full"
            style={{ width: `${100 - goalPct}%` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    </div>
  );
}

/**
 * The three macro bars; `kcalOpen` folds the day's energy in on top as a
 * fourth bar in the same shape — the bar the open calendar swaps the ring
 * for, easing in and out with the calendar's own fold.
 */
export function MacroBars({
  totals,
  goals,
  kcalOpen = false,
}: {
  totals: Nutrients;
  goals: Nutrients;
  kcalOpen?: boolean;
}) {
  const KCAL: MacroRow = {
    key: "kcal",
    label: { zh: "热量", en: "Calories" },
    bar: "bg-brand-500",
    unit: "千卡",
  };
  return (
    <div className="w-full">
      {/* Spacing lives on the fold itself: a margin inside the clipped child
          would prop the 0fr track open by its size. */}
      <div className={`fold-y ${kcalOpen ? "open mb-3" : ""}`}>
        <div className="kcal-inner">
          <MacroBar m={KCAL} v={totals.kcal} g={goals.kcal} fillClass="kcal-fill" />
        </div>
      </div>
      {MACROS.map((m) => (
        <div key={m.key} className="mb-3 last:mb-0">
          <MacroBar m={m} v={totals[m.key]} g={goals[m.key]} />
        </div>
      ))}
    </div>
  );
}

export function MacroLine({ n, className = "" }: { n: Nutrients; className?: string }) {
  return (
    <span className={`num text-xs text-stone-500 ${className}`}>
      <span className="font-bold text-protein">P</span> {Math.round(n.protein)} ·{" "}
      <span className="font-bold text-carbs">C</span> {Math.round(n.carbs)} ·{" "}
      <span className="font-bold text-fat">F</span> {Math.round(n.fat)} g
    </span>
  );
}
