/**
 * The zoomed look at a meal sticker: a plain click (tap) on the tile opens
 * this lightbox with the photo or icon collage enlarged. Editing stays on the
 * long-press / right-click / double-click gestures. Portalled to <body> so the
 * fixed overlay escapes any transformed ancestor.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  categoriesForIds,
  type FoodIconCategory,
  iconPath,
  iconsForNames,
  TONE_STYLES,
} from "../data/foodIcons";
import { useI18n } from "../data/i18n";
import type { Entry } from "../data/model";
import { Icon } from "./kit";

/** One Twemoji glyph with the raw emoji as a no-network fallback. */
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
      className={className}
      onError={() => setBroken(true)}
    />
  );
}

/**
 * The enlarged collage layout, mirroring the small tile: one big glyph, two
 * side by side, three as a wide one over a pair, four as a 2x2 grid.
 */
function CollageInner({ categories }: { categories: FoodIconCategory[] }) {
  const [first, ...rest] = categories;
  if (!first) return null;
  if (rest.length === 0)
    return <Glyph category={first} className="size-32" emojiClass="text-7xl" />;
  if (rest.length === 1)
    return (
      <div className="flex items-center justify-center gap-3">
        <Glyph category={first} className="size-24" emojiClass="text-5xl" />
        <Glyph category={rest[0] as FoodIconCategory} className="size-24" emojiClass="text-5xl" />
      </div>
    );
  if (rest.length === 2)
    return (
      <div className="grid place-items-center gap-3">
        <Glyph category={first} className="size-24" emojiClass="text-5xl" />
        <div className="flex items-center justify-center gap-4">
          <Glyph category={rest[0] as FoodIconCategory} className="size-20" emojiClass="text-4xl" />
          <Glyph category={rest[1] as FoodIconCategory} className="size-20" emojiClass="text-4xl" />
        </div>
      </div>
    );
  return (
    <div className="grid grid-cols-2 place-items-center gap-3">
      {categories.map((category) => (
        <Glyph key={category.id} category={category} className="size-20" emojiClass="text-4xl" />
      ))}
    </div>
  );
}

/** A big circular photo, same paper rim as the small sticker. */
function BigPhoto({ photo }: { photo: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(photo);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);
  return url ? (
    <img
      src={url}
      alt=""
      className="size-64 rounded-full object-cover ring-4 ring-card shadow-[0_6px_24px_rgb(216_140_160/0.35)]"
    />
  ) : (
    <span className="size-64 rounded-full bg-paper-deep" />
  );
}

export function IconZoom({
  entry,
  names,
  onClose,
}: {
  entry: Entry;
  names: string[];
  onClose: () => void;
}) {
  const { t } = useI18n();
  const panelRef = useRef<HTMLDivElement>(null);

  // Esc closes; focus lands in the lightbox so the keyboard starts here.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const override = categoriesForIds(entry.icons);
  const categories = override ?? iconsForNames(names);
  const tone = TONE_STYLES[categories[0]?.tone ?? "neutral"];
  const title = names.filter(Boolean).join("、") || entry.title;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <button
        type="button"
        aria-label={t("关闭放大", "Close zoom")}
        className="absolute inset-0 cursor-default bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("放大查看餐食图标", "Enlarge meal sticker")}
        tabIndex={-1}
        className="card relative flex flex-col items-center gap-4 rounded-[18px] p-6 outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full p-2 text-stone-400 transition hover:bg-paper-deep hover:text-ink"
          aria-label={t("关闭", "Close")}
        >
          <Icon name="close" className="size-5" />
        </button>
        {override || !entry.photo ? (
          <div
            className={`grid size-64 place-items-center overflow-hidden rounded-full p-4 ring-4 ring-card shadow-[0_6px_24px_rgb(216_140_160/0.35)] ${tone.bg}`}
          >
            <CollageInner categories={categories} />
          </div>
        ) : (
          <BigPhoto photo={entry.photo} />
        )}
        <div className="max-w-64 truncate text-center font-medium">{title}</div>
        <p className="text-xs text-stone-500">{t("点空白处或按 Esc 关闭", "Tap outside or press Esc to close")}</p>
      </div>
    </div>,
    document.body,
  );
}
