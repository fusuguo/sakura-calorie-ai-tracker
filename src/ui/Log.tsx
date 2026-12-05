/** Log a meal by text or photo: the AI estimates it, you check it, it is saved. */
import { useEffect, useRef, useState } from "react";
import { AiError } from "../ai/call";
import { preparePhoto } from "../ai/image";
import { analyzeMeal, type MealInput, type ModelImage } from "../ai/meal";
import type { MealAnswer } from "../ai/schema";
import { dayKey } from "../data/dates";
import { notStored } from "../data/db";
import { useI18n } from "../data/i18n";
import {
  type EntrySource,
  mealTypeLabel,
  MEAL_TYPES,
  type MealType,
  newId,
} from "../data/model";
import { Button, Icon, type IconName, Notice, PageTitle } from "./kit";
import { type Draft, MealEditor } from "./MealEditor";
import { go, href } from "./router";
import { useApp } from "./state";

type Mode = "text" | "photo";

const MODES: { id: Mode; label: { zh: string; en: string }; icon: IconName }[] = [
  { id: "text", label: { zh: "描述", en: "Describe" }, icon: "text" },
  { id: "photo", label: { zh: "拍照", en: "Photo" }, icon: "camera" },
];

const EXAMPLES = {
  zh: [
    "2 个炒鸡蛋、一片黄油酸面包和一杯拿铁",
    "一份凯撒鸡肉沙拉和一罐可乐",
    "一碗博洛尼亚肉酱面配帕玛森芝士",
  ],
  en: [
    "2 scrambled eggs, a slice of buttered sourdough and a latte",
    "A chicken caesar salad and a can of cola",
    "A bowl of bolognese with parmesan",
  ],
};

/** Busy strings are stable internal keys; show them in the active language. */
function busyText(busy: string | null, lang: "en" | "zh"): string {
  if (!busy) return "";
  if (lang === "zh") return busy;
  const map: Record<string, string> = {
    "正在修正估算…": "Refining estimate…",
    "正在估算热量…": "Estimating calories…",
    "正在搜索网页…": "Searching the web…",
    "正在保存…": "Saving…",
  };
  return map[busy] ?? busy;
}

export function Log({ date }: { date?: string | undefined }) {
  const { settings, saveEntry } = useApp();
  const { lang, t: tr } = useI18n();
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [mealType, setMealType] = useState<MealType | "auto">("auto");
  const [photo, setPhoto] = useState<{ model: ModelImage; thumbnail: Blob; url: string } | null>(
    null,
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState("");
  const reasoningRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<MealAnswer | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [source, setSource] = useState<EntrySource>("text");
  const fileInput = useRef<HTMLInputElement>(null);
  const day = date ?? dayKey();

  useEffect(() => () => (photo ? URL.revokeObjectURL(photo.url) : undefined), [photo]);
  // Keep the reasoning panel pinned to the newest line: this runs after every
  // render, which is exactly when a streamed delta has been appended.
  // biome-ignore lint/correctness/useExhaustiveDependencies: no deps by design
  useEffect(() => {
    const el = reasoningRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  });

  async function run(input: MealInput, from: EntrySource) {
    if (!settings) return;
    setError(null);
    setReasoning("");
    setBusy(input.previous ? "正在修正估算…" : "正在估算热量…");
    try {
      const a = await analyzeMeal(
        { settings },
        { ...input, ...(mealType !== "auto" ? { mealType } : {}) },
        // A correction keeps its own label: the editor shows it as busy.
        input.previous ? undefined : () => setBusy("正在搜索网页…"),
        (delta) => setReasoning((prev) => prev + delta),
      );
      setAnswer(a);
      setSource(from);
      setDraft({
        title: a.title,
        mealType: a.mealType,
        date: draft?.date ?? day,
        items: a.items,
        notes: a.notes,
        confidence: a.confidence,
      });
    } catch (err) {
      setError(err instanceof AiError || err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
      setReasoning("");
    }
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const p = await preparePhoto(file);
      setPhoto({ ...p, url: URL.createObjectURL(p.thumbnail) });
    } catch {
      setError(tr("无法读取此图片，请使用 JPEG 或 PNG 格式。", "Could not read this image. Please use JPEG or PNG."));
    }
  }

  async function save(d: Draft) {
    setBusy("正在保存…");
    setError(null);
    const now = Date.now();
    const kept = await saveEntry({
      id: newId(),
      date: d.date,
      time: d.date === dayKey() ? now : new Date(`${d.date}T12:00:00`).getTime() + (now % 1000),
      mealType: d.mealType,
      title: d.title.trim(),
      items: d.items,
      source,
      ...(text.trim() ? { input: text.trim() } : {}),
      ...(d.confidence ? { confidence: d.confidence } : {}),
      ...(d.notes ? { notes: d.notes } : {}),
      ...(source === "photo" && photo ? { photo: photo.thumbnail } : {}),
    }).then(
      () => true,
      () => false,
    );
    if (!kept) {
      setBusy(null);
      setError(notStored(lang));
      return;
    }
    go({ name: "day", ...(d.date !== dayKey() ? { date: d.date } : {}) }, { replace: true });
  }

  if (!settings) {
    return (
      <>
        <PageTitle title={tr("记录饮食", "Log a meal")} />
        <div className="card grid gap-3">
          <p className="font-medium">{tr("请先连接模型。", "Connect a model first.")}</p>
          <p className="text-sm text-stone-600">
            {tr(
              "估算由你连接的 DeepSeek 模型完成。你的密钥在此浏览器中保持加密，仅发送给该服务商。",
              "Estimates come from the DeepSeek model you connect. Your key stays encrypted in this browser and is sent only to that provider.",
            )}
          </p>
          <div>
            <Button onClick={() => go({ name: "settings" })} icon="gear">
              {tr("打开设置", "Open settings")}
            </Button>
          </div>
          <p className="text-sm text-stone-500">
            {tr("或者", "Or")}{" "}
            <button
              type="button"
              className="font-medium text-brand-700 underline"
              onClick={() =>
                setDraft({
                  title: "",
                  mealType: "snack",
                  date: day,
                  items: [{ name: "", quantity: "", kcal: 0, protein: 0, carbs: 0, fat: 0 }],
                })
              }
            >
              {tr("手动输入", "enter it manually")}
            </button>
            .
          </p>
        </div>
        {draft ? (
          <div className="mt-4">
            <MealEditor
              draft={draft}
              onChange={setDraft}
              onSave={(d) => void save(d)}
              saving={busy === "正在保存…"}
            />
          </div>
        ) : null}
      </>
    );
  }

  return (
    <>
      <PageTitle
        title={tr("记录饮食", "Log a meal")}
        subtitle={day === dayKey() ? tr("描述或拍照。", "Describe it or take a photo.") : tr(`记录于 ${day}`, `Logged on ${day}`)}
      />

      {draft ? (
        <MealEditor
          draft={draft}
          onChange={setDraft}
          onSave={(d) => void save(d)}
          saving={busy === "正在保存…"}
          correcting={busy === "正在修正估算…"}
          onCorrect={
            answer
              ? (correction) =>
                  void run(
                    {
                      previous: toAnswer(draft, answer),
                      correction,
                      ...(photo && source === "photo" ? { image: photo.model } : {}),
                    },
                    source,
                  )
              : undefined
          }
          onCancel={() => {
            setDraft(null);
            setAnswer(null);
          }}
        />
      ) : (
        <div className="card tape tape-rose grid gap-4">
          <div className="grid grid-cols-2 gap-1 rounded-full bg-paper-deep/70 p-1" role="tablist">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`flex items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition ${
                  mode === m.id ? "btn-ink bg-ink text-paper" : "text-stone-500 hover:text-ink"
                }`}
              >
                <Icon name={m.icon} className="size-4" />
                {m.label[lang]}
              </button>
            ))}
          </div>

          {mode === "text" ? (
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) void run({ text }, "text");
              }}
            >
              <textarea
                className="input min-h-28 resize-y text-base"
                placeholder={tr(
                  "你吃了什么？提供份量更准确，例如“150 克烤三文鱼、米饭、一杯白葡萄酒”",
                  'What did you eat? Portions help — e.g. "150 g grilled salmon, rice, a glass of white wine"',
                )}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                    e.currentTarget.form?.requestSubmit();
                }}
              />
              <div className="flex flex-wrap gap-2">
                {EXAMPLES[lang].map((ex) => (
                  <button key={ex} type="button" className="chip" onClick={() => setText(ex)}>
                    {ex}
                  </button>
                ))}
              </div>
              <MealTypePicker value={mealType} onChange={setMealType} />
              <Button type="submit" icon="spark" busy={!!busy} disabled={!text.trim()}>
                {busyText(busy, lang) || tr("估算", "Estimate")}
              </Button>
            </form>
          ) : null}

          {mode === "photo" ? (
            <div className="grid gap-3">
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => void pickPhoto(e.target.files?.[0])}
              />
              {photo ? (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="overflow-hidden rounded-xl"
                  aria-label={tr("选择其他照片", "Choose another photo")}
                >
                  <img src={photo.url} alt={tr("你的饮食", "Your meal")} className="max-h-72 w-full object-cover" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="grid h-44 place-items-center rounded-xl border-2 border-dashed border-brand-400/50 bg-paper/60 text-stone-500 transition hover:border-brand-500 hover:text-brand-700"
                >
                  <span className="grid justify-items-center gap-2">
                    <Icon name="camera" className="size-8" />
                    <span className="text-sm font-medium">
                      {tr("拍摄或选择一张餐盘照片", "Take or choose a photo of your plate")}
                    </span>
                  </span>
                </button>
              )}
              <input
                className="input"
                placeholder={tr(
                  "可选细节，例如“薯条只要一半”“用橄榄油烹饪”",
                  'Optional details, e.g. "only half the fries", "cooked with olive oil"',
                )}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <MealTypePicker value={mealType} onChange={setMealType} />
              <Button
                icon="spark"
                busy={!!busy}
                disabled={!photo}
                onClick={() => photo && void run({ text, image: photo.model }, "photo")}
              >
                {busyText(busy, lang) || tr("根据照片估算", "Estimate from photo")}
              </Button>
            </div>
          ) : null}

          {busy && reasoning ? (
            <div className="grid -rotate-[0.3deg] gap-2 rounded-lg bg-note-lavender p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-violet-900">
                  {tr("模型正在思考…", "The model is thinking…")}
                </span>
                <span className="text-xs text-violet-700/70">
                  {tr("实时思维链", "Live chain of thought")}
                </span>
              </div>
              <div
                ref={reasoningRef}
                className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700"
                aria-live="polite"
              >
                {reasoning}
                <span className="ml-0.5 inline-block animate-pulse">▍</span>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {error ? (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      ) : null}

      <p className="mt-6 text-center text-xs text-stone-400">
        {tr("估算结果仅供参考。", "Estimates are approximate.")}{" "}
        <a className="underline" href={href({ name: "day" })}>
          {tr("返回今天", "Back to today")}
        </a>
      </p>
    </>
  );
}

/** The meal as the user left it, for the model to correct. */
export function toAnswer(draft: Draft, fallback?: MealAnswer): MealAnswer {
  return {
    title: draft.title,
    mealType: draft.mealType,
    items: draft.items,
    confidence: draft.confidence ?? fallback?.confidence ?? "medium",
    notes: draft.notes ?? "",
  };
}

function MealTypePicker({
  value,
  onChange,
}: {
  value: MealType | "auto";
  onChange: (v: MealType | "auto") => void;
}) {
  const { lang, t: tr } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label mb-0">{tr("餐食", "Meal")}</span>
      {(["auto", ...MEAL_TYPES] as const).map((t) => (
        <button
          key={t}
          type="button"
          className="chip"
          aria-pressed={value === t}
          onClick={() => onChange(t)}
        >
          {t === "auto" ? tr("自动", "Auto") : mealTypeLabel(t, lang)}
        </button>
      ))}
    </div>
  );
}
