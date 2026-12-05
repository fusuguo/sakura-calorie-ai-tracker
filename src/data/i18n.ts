/**
 * Interface language. English is the default; Chinese is used only when the
 * browser asks for it. The choice is remembered and also drives UI dates.
 * No external library: `t(zh, en)` picks the string for the active language.
 */
import { useSyncExternalStore } from "react";

export type Lang = "en" | "zh";

const KEY = "ui-language";

function fromBrowser(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "zh") return saved;
  } catch {
    // Storage can be unavailable (private mode); fall through to the browser.
  }
  const tags =
    typeof navigator !== "undefined" && navigator.languages?.length
      ? navigator.languages
      : [typeof navigator !== "undefined" ? navigator.language : "en"];
  return tags.some((tag) => /^zh(?:[-_]|$)/i.test(tag)) ? "zh" : "en";
}

let current: Lang = fromBrowser();
const listeners = new Set<() => void>();

export function getLang(): Lang {
  return current;
}

export function localeOf(lang: Lang = current): string {
  return lang === "zh" ? "zh-CN" : "en-US";
}

function apply(lang: Lang) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = localeOf(lang);
  document.title = lang === "zh" ? "卡路里 AI 记录器" : "AI Calorie Tracker";
}

export function setLang(lang: Lang) {
  if (lang === current) return;
  current = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Ignore: the in-memory choice still works for this session.
  }
  apply(lang);
  for (const listener of listeners) listener();
}

if (typeof document !== "undefined") apply(current);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Read the current language in a component and re-render when it changes. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang);
}

/** Pick a string for the current language. Outside React it reads the live value. */
export function t(zh: string, en: string, lang: Lang = current): string {
  return lang === "zh" ? zh : en;
}

/** Bound translator + controls, for components. */
export function useI18n() {
  const lang = useLang();
  return {
    lang,
    locale: localeOf(lang),
    setLang,
    t: (zh: string, en: string) => t(zh, en, lang),
  };
}
