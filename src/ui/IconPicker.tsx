/**
 * The meal tile's editor: long-press, right-click or double-click the sticker
 * on the day page and this sheet opens with three ways to dress the meal —
 * upload a photo, keep the icons guessed from the meal's text, or combine up
 * to four icons from the whole library (picking just one is a single icon) —
 * plus a "let the app choose" reset. Portalled to <body> so the fixed overlay
 * escapes any transformed ancestor.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { preparePhoto } from "../ai/image";
import {
  categoriesForIds,
  FOOD_ICON_CATEGORIES,
  type FoodIconCategory,
  iconPath,
  iconsForNames,
  MAX_GLYPHS,
  TONE_STYLES,
} from "../data/foodIcons";
import { useI18n } from "../data/i18n";
import type { Entry } from "../data/model";
import { Button, Icon, type IconName } from "./kit";

/** What the sheet hands back: a photo, an icon override, or "auto" (null). */
export interface IconPick {
  photo?: Blob;
  icons?: string[];
}

type Tab = "photo" | "auto" | "many";

const TABS: { id: Tab; label: { zh: string; en: string }; icon: IconName }[] = [
  { id: "photo", label: { zh: "上传照片", en: "Upload photo" }, icon: "camera" },
  { id: "auto", label: { zh: "已有图标", en: "Guessed icons" }, icon: "spark" },
  { id: "many", label: { zh: "组合图标", en: "Combine icons" }, icon: "plus" },
];

/** One Twemoji glyph with the raw emoji as a no-network fallback. */
function MiniGlyph({ category, className }: { category: FoodIconCategory; className: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <span aria-hidden="true" className={`grid place-items-center leading-none ${className}`}>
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

/** A circular photo sticker, same rim as the day page. */
function PhotoCircle({ photo, className }: { photo: Blob; className: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(photo);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);
  return url ? (
    <img src={url} alt="" className={`rounded-full object-cover ${className}`} />
  ) : (
    <span className={`rounded-full bg-paper-deep ${className}`} />
  );
}

/** The current tile, as a small preview at the top of the sheet. */
function Preview({ entry, names }: { entry: Entry; names: string[] }) {
  const override = categoriesForIds(entry.icons);
  if (override) {
    const tone = TONE_STYLES[override[0]?.tone ?? "neutral"];
    return (
      <span
        className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-full p-1 ring-2 ring-card ${tone.bg}`}
      >
        {override.length === 1 ? (
          <MiniGlyph category={override[0] as FoodIconCategory} className="size-7" />
        ) : (
          <span className="grid grid-cols-2 place-items-center gap-0.5">
            {override.map((c) => (
              <MiniGlyph key={c.id} category={c} className="size-4.5" />
            ))}
          </span>
        )}
      </span>
    );
  }
  if (entry.photo) return <PhotoCircle photo={entry.photo} className="size-12 shrink-0" />;
  const auto = iconsForNames(names);
  const tone = TONE_STYLES[auto[0]?.tone ?? "neutral"];
  return (
    <span
      className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-full p-1 ring-2 ring-card ${tone.bg}`}
    >
      <MiniGlyph category={auto[0] as FoodIconCategory} className="size-7" />
    </span>
  );
}

export function IconPicker({
  entry,
  names,
  onApply,
  onClose,
}: {
  entry: Entry;
  names: string[];
  onApply: (pick: IconPick | null) => void;
  onClose: () => void;
}) {
  const { lang, t: tr } = useI18n();
  const [tab, setTab] = useState<Tab>("photo");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(entry.icons ?? []);
  const [photo, setPhoto] = useState<Blob | null>(entry.photo ?? null);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Esc closes; focus lands in the sheet so the keyboard starts here.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // "已有图标" shows exactly what the app guessed from the meal's text;
  // "组合图标" searches the whole library.
  const guessed = useMemo(() => iconsForNames(names), [names]);
  const filtered = useMemo(() => {
    if (tab === "auto") return guessed;
    const q = query.trim().toLowerCase();
    if (!q) return FOOD_ICON_CATEGORIES;
    return FOOD_ICON_CATEGORIES.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.id.includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [tab, guessed, query]);

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const p = await preparePhoto(file);
      setPhoto(p.thumbnail);
    } catch {
      setError(tr("无法读取此图片，请使用 JPEG 或 PNG 格式。", "Could not read this image. Please use JPEG or PNG."));
    }
  }

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, MAX_GLYPHS),
    );
  }

  function apply() {
    if (tab === "photo") {
      if (photo) onApply({ photo });
      return;
    }
    if (tab === "auto") {
      onApply({ icons: guessed.map((c) => c.id) });
      return;
    }
    if (selected.length > 0) onApply({ icons: selected });
  }

  const canApply = tab === "photo" ? photo !== null : tab === "auto" ? true : selected.length > 0;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={tr("关闭编辑", "Close editor")}
        className="absolute inset-0 cursor-default bg-ink/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={tr("编辑餐食图标", "Edit meal sticker")}
        tabIndex={-1}
        className="card relative flex max-h-[85vh] w-full max-w-md flex-col gap-3 overflow-hidden rounded-b-none rounded-t-[18px] outline-none sm:rounded-[18px]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <Preview entry={entry} names={names} />
            <div className="min-w-0">
              <div className="truncate font-medium">{entry.title}</div>
              <div className="text-xs text-stone-500">{tr("换个样子", "Change its look")}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-400 transition hover:bg-paper-deep hover:text-ink"
            aria-label={tr("关闭", "Close")}
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-full bg-paper-deep/70 p-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition ${
                tab === t.id ? "btn-ink bg-ink text-paper" : "text-stone-500 hover:text-ink"
              }`}
            >
              <Icon name={t.icon} className="size-3.5" />
              {t.label[lang]}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {tab === "photo" ? (
            <div className="grid gap-3">
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void pickPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {photo ? (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="grid place-items-center overflow-hidden rounded-xl"
                  aria-label={tr("选择其他照片", "Choose another photo")}
                >
                  <PhotoCircle photo={photo} className="size-40" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="grid h-40 place-items-center rounded-xl border-2 border-dashed border-brand-400/50 bg-paper/60 text-stone-500 transition hover:border-brand-500 hover:text-brand-700"
                >
                  <span className="grid justify-items-center gap-2">
                    <Icon name="camera" className="size-8" />
                    <span className="text-sm font-medium">
                      {tr("拍摄或选择一张照片", "Take or choose a photo")}
                    </span>
                  </span>
                </button>
              )}
              {photo ? (
                <Button variant="secondary" onClick={() => fileInput.current?.click()}>
                  {tr("换一张", "Change photo")}
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-3">
              {tab === "many" ? (
                <>
                  <input
                    className="input"
                    placeholder={tr("搜索图标，例如“雪糕”“米饭”…", 'Search icons, e.g. "ice cream", "rice"…')}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label={tr("搜索图标", "Search icons")}
                  />
                  <p className="text-xs text-stone-500">
                    {tr(
                      `点选叠加，最多 ${MAX_GLYPHS} 个（已选 ${selected.length}）。再点一次取消；只选一个就是单图标。`,
                      `Tap to combine, up to ${MAX_GLYPHS} (${selected.length} selected). Tap again to remove; one pick is a single icon.`,
                    )}
                  </p>
                </>
              ) : (
                <p className="text-xs text-stone-500">
                  {tr(
                    "根据餐食文字推测的图标。点「用这个」固定它们，不再随文字变化。",
                    'Icons guessed from the meal text. Tap "Use these" to pin them so they stop changing with the text.',
                  )}
                </p>
              )}
              <div
                className={
                  tab === "auto"
                    ? "flex flex-wrap gap-1.5"
                    : "grid grid-cols-6 gap-1.5 sm:grid-cols-8"
                }
              >
                {filtered.map((c) =>
                  tab === "auto" ? (
                    <span
                      key={c.id}
                      className="grid size-12 place-items-center rounded-lg bg-paper-deep/50 p-1"
                      title={c.label}
                    >
                      <MiniGlyph category={c} className="size-8" />
                    </span>
                  ) : (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      aria-label={c.label}
                      aria-pressed={selected.includes(c.id)}
                      onClick={() => toggle(c.id)}
                      className={`grid aspect-square place-items-center rounded-lg p-1 transition ${
                        selected.includes(c.id)
                          ? "bg-brand-500/20 ring-2 ring-brand-500"
                          : "bg-paper-deep/50 hover:bg-paper-deep"
                      }`}
                    >
                      <MiniGlyph category={c} className="size-6" />
                    </button>
                  ),
                )}
              </div>
              {tab === "many" && filtered.length === 0 ? (
                <p className="py-4 text-center text-sm text-stone-500">
                  {tr("没有匹配的图标", "No matching icons")}
                </p>
              ) : null}
            </div>
          )}
        </div>

        {error ? <p className="text-sm text-rose-700">{error}</p> : null}

        <div className="flex items-center justify-between gap-2 border-t border-dashed border-hairline pt-3">
          <Button variant="ghost" onClick={() => onApply(null)}>
            {tr("恢复自动", "Back to auto")}
          </Button>
          <Button disabled={!canApply} onClick={apply}>
            {tr("用这个", "Use these")}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
