/** Your profile, and daily goals proposed by the AI or set by hand. */
import { useEffect, useMemo, useState } from "react";
import { suggestGoals } from "../ai/goals";
import { dayKey, weekStart } from "../data/dates";
import { notStored } from "../data/db";
import { baselineGoals, maintenanceKcal } from "../data/energy";
import { useI18n } from "../data/i18n";
import {
  activityInfo,
  ACTIVITY_KEYS,
  type BodyState,
  type Goals as GoalsT,
  MEASURE_FIELDS,
  objectiveLabel,
  OBJECTIVE_KEYS,
  type Profile,
  SEXES,
  type Sex,
} from "../data/model";
import { kcalFromMacros, weekSummary } from "../data/stats";
import { Button, Notice, PageTitle } from "./kit";
import { useApp } from "./state";

function NumberField({
  label,
  value,
  unit,
  onChange,
  min = 0,
  max,
  blankZero = false,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  /** Show an untouched measurement as empty rather than a bare 0. */
  blankZero?: boolean;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <div className="relative">
        <input
          className="input num pr-12"
          type="number"
          inputMode="decimal"
          min={min}
          {...(max !== undefined ? { max } : {})}
          value={blankZero && value === 0 ? "" : value}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-stone-400">
          {unit}
        </span>
      </div>
    </label>
  );
}

export function Goals() {
  const {
    profile: saved,
    goals: savedGoals,
    body: savedBody,
    entries,
    settings,
    saveProfile,
  } = useApp();
  const { lang, t: tr } = useI18n();
  const [profile, setProfile] = useState<Profile>(saved);
  const [goals, setGoals] = useState<GoalsT>(savedGoals);
  const [body, setBody] = useState<BodyState>(savedBody);
  const [busy, setBusy] = useState<"ai" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => setProfile(saved), [saved]);
  useEffect(() => setGoals(savedGoals), [savedGoals]);
  useEffect(() => setBody(savedBody), [savedBody]);

  const baseline = useMemo(() => baselineGoals(profile), [profile]);
  const macroKcal = Math.round(kcalFromMacros(goals));
  const dirty =
    JSON.stringify(profile) !== JSON.stringify(saved) ||
    JSON.stringify(goals) !== JSON.stringify(savedGoals) ||
    JSON.stringify(body) !== JSON.stringify(savedBody);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setProfile({ ...profile, [k]: v });

  async function askAi() {
    if (!settings) return;
    setBusy("ai");
    setError(null);
    try {
      const week = weekSummary(entries, weekStart(dayKey()), savedGoals);
      setGoals(await suggestGoals({ settings }, profile, baseline, week));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    setBusy("save");
    setSaveError(null);
    try {
      await saveProfile(profile, goals, body);
      setSavedAt(Date.now());
    } catch {
      setSaveError(notStored(lang));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageTitle
        title={tr("目标", "Goals")}
        subtitle={tr("告诉 AI 你的情况，它会给出可调整的每日目标。", "Tell the AI about yourself and it will suggest adjustable daily goals.")}
      />

      <section className="card tape tape-lavender grid gap-4">
        <h2 className="font-semibold">{tr("你的资料", "Your profile")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label>
            <span className="label">{tr("性别", "Sex")}</span>
            <select
              className="input"
              value={profile.sex}
              onChange={(e) => set("sex", e.target.value as Sex)}
            >
              {SEXES.map((s) => (
                <option key={s} value={s}>
                  {s === "female" ? tr("女", "Female") : tr("男", "Male")}
                </option>
              ))}
            </select>
          </label>
          <NumberField
            label={tr("年龄", "Age")}
            unit={tr("岁", "years")}
            value={profile.age}
            min={14}
            max={110}
            onChange={(n) => set("age", n)}
          />
          <NumberField
            label={tr("身高", "Height")}
            unit="cm"
            value={profile.heightCm}
            min={100}
            max={250}
            onChange={(n) => set("heightCm", n)}
          />
          <NumberField
            label={tr("体重", "Weight")}
            unit="kg"
            value={profile.weightKg}
            min={30}
            max={350}
            onChange={(n) => set("weightKg", n)}
          />
        </div>
        <div>
          <span className="label">{tr("活动量", "Activity")}</span>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_KEYS.map((a) => (
                <button
                  key={a}
                  type="button"
                  className="chip"
                  aria-pressed={profile.activity === a}
                  title={activityInfo(a, lang).hint}
                  onClick={() => set("activity", a)}
                >
                  {activityInfo(a, lang).label}
                </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-stone-500">{activityInfo(profile.activity, lang).hint}</p>
        </div>
        <div>
          <span className="label">{tr("目标", "Objective")}</span>
          <div className="flex flex-wrap gap-2">
            {OBJECTIVE_KEYS.map((o) => (
              <button
                key={o}
                type="button"
                className="chip"
                aria-pressed={profile.objective === o}
                onClick={() => set("objective", o)}
              >
                {objectiveLabel(o, lang)}
              </button>
            ))}
          </div>
        </div>
        <label>
          <span className="label">{tr("其他想告诉 AI 的信息", "Anything else for the AI")}</span>
          <textarea
            className="input min-h-20"
            placeholder={tr(
              "“每周力量训练 4 次”“素食”“夏天前慢慢减重 5 公斤”…",
              '"Strength training 4x a week", "vegetarian", "slowly lose 5 kg before summer"…',
            )}
            value={profile.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </label>
        <p className="text-sm text-stone-600">
          {tr("维持热量估算：", "Estimated maintenance:")}{" "}
          <strong className="num">
            {Math.round(maintenanceKcal(profile))} {tr("千卡", "kcal")}
          </strong>{" "}
          / {tr("天", "day")} (Mifflin–St Jeor). {tr("你的目标基准：", "Your baseline goal:")}{" "}
          <span className="num">
            {baseline.kcal} {tr("千卡", "kcal")}
          </span>
          .
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            icon="spark"
            busy={busy === "ai"}
            disabled={!settings}
            onClick={() => void askAi()}
          >
            {tr("用 AI 建议目标", "Suggest goals with AI")}
          </Button>
          <Button variant="secondary" onClick={() => setGoals(baseline)}>
            {tr("使用基准值", "Use baseline")}
          </Button>
        </div>
        {!settings ? (
          <Notice tone="warn">
            {tr("在设置中连接模型即可获得 AI 建议。", "Connect a model in settings to get AI suggestions.")}
          </Notice>
        ) : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
      </section>

      {/* The tape-measure book: what the body reads now, and the long-term
          shape it is heading for. Kept off the day page on purpose; it rides
          along with the profile in the GitHub sync. */}
      <section className="card tape mt-6 grid gap-4">
        <h2 className="font-semibold">{tr("身体数据", "Body measurements")}</h2>
        {(["current", "target"] as const).map((which) => (
          <div key={which}>
            <h3 className="mb-2 text-sm font-semibold text-stone-600">
              {which === "current" ? tr("当前数据", "Current") : tr("长期目标", "Long-term target")}
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MEASURE_FIELDS.map((f) => (
                <NumberField
                  key={f.key}
                  label={f.label[lang]}
                  unit={f.unit}
                  blankZero
                  value={body[which][f.key]}
                  onChange={(n) => setBody({ ...body, [which]: { ...body[which], [f.key]: n } })}
                />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="card mt-6 grid gap-4">
        <h2 className="font-semibold">{tr("每日目标", "Daily goals")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberField
            label={tr("热量", "Calories")}
            unit={tr("千卡", "kcal")}
            value={goals.kcal}
            onChange={(n) => setGoals({ ...goals, kcal: n })}
          />
          <NumberField
            label={tr("蛋白质", "Protein")}
            unit="g"
            value={goals.protein}
            onChange={(n) => setGoals({ ...goals, protein: n })}
          />
          <NumberField
            label={tr("碳水", "Carbs")}
            unit="g"
            value={goals.carbs}
            onChange={(n) => setGoals({ ...goals, carbs: n })}
          />
          <NumberField
            label={tr("脂肪", "Fat")}
            unit="g"
            value={goals.fat}
            onChange={(n) => setGoals({ ...goals, fat: n })}
          />
        </div>
        {Math.abs(macroKcal - goals.kcal) > goals.kcal * 0.08 ? (
          <Notice tone="warn">
            {tr("宏量营养素合计为", "Macros add up to")}{" "}
            <span className="num">{macroKcal}</span> {tr("千卡，而不是", "kcal, not")} {goals.kcal}.
          </Notice>
        ) : null}
        {goals.rationale ? <Notice>{goals.rationale}</Notice> : null}
        <div className="flex items-center gap-3">
          <Button busy={busy === "save"} disabled={!dirty} onClick={() => void save()}>
            {tr("保存", "Save")}
          </Button>
          {savedAt && !dirty ? (
            <span className="text-sm text-brand-700">{tr("已保存。", "Saved.")}</span>
          ) : null}
        </div>
        {saveError ? <Notice tone="error">{saveError}</Notice> : null}
      </section>
    </>
  );
}
