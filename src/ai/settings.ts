/**
 * Bring-your-own-model settings, from llm-connect: the catalog built live from
 * llm-models (models.json as the offline fallback), the key encrypted at rest
 * under a non-extractable WebCrypto key, a free connection test.
 */
import { getLang } from "../data/i18n";
import {
  createLlmSettingsStore,
  type EndpointPreset,
  isConfigured,
  type LlmSettings,
  type LlmSettingsStore,
  loadCatalog,
  providerKindOf,
  resolveCapabilities,
  type SlimModel,
  secureStorage,
} from "llm-connect";

/** Offline fallback: the app only exposes DeepSeek. */
const FALLBACK_DEEPSEEK = {
  id: "deepseek",
  name: "DeepSeek",
  npm: "@ai-sdk/openai-compatible",
  api: "https://api.deepseek.com",
  defaultModel: "deepseek-v4-pro",
  models: {
    "deepseek-v4-pro": {
      id: "deepseek-v4-pro",
      name: "DeepSeek V4 Pro",
      tool_call: true,
      reasoning: true,
    },
    "deepseek-flash": {
      id: "deepseek-flash",
      name: "DeepSeek V4.1 Flash",
      tool_call: true,
      reasoning: true,
      input: ["text", "image"],
    },
  },
};

const store = createLlmSettingsStore({
  catalog: async () => {
    try {
      const catalog = await loadCatalog("./models.json");
      return catalog.deepseek ? { deepseek: catalog.deepseek } : { deepseek: FALLBACK_DEEPSEEK };
    } catch {
      return { deepseek: FALLBACK_DEEPSEEK };
    }
  },
  storage: secureStorage({ prefsKey: "calorie-ai-settings", dbName: "calorie-ai-secrets" }),
  recommended: ["deepseek"],
  defaults: { providerId: "deepseek", language: getLang() },
});

/**
 * Settings saved before the provider list was narrowed can still name a
 * provider that is no longer offered (e.g. "openai" from a custom-endpoint
 * setup). The select then shows DeepSeek while the state points at a missing
 * provider, leaving the model list empty. Repair it once the catalog is ready.
 */
store.subscribe(() => {
  const current = store.getState();
  if (!current.catalog || current.catalog[current.draft.providerId]) return;
  queueMicrotask(() => {
    const latest = store.getState();
    if (latest.catalog && !latest.catalog[latest.draft.providerId]) {
      store.selectProvider("deepseek");
    }
  });
});

/** DeepSeek is OpenAI-compatible; the app needs its base URL, not the full chat path. */
export const DEEPSEEK_PRESET: EndpointPreset = {
  id: "deepseek",
  name: "DeepSeek",
  endpoint: "https://api.deepseek.com",
  model: "deepseek-v4-pro",
};

/**
 * Turn a copied API URL into the base URL llm-connect expects.
 * `https://api.deepseek.com/chat/completions` would otherwise become
 * `.../chat/completions/chat/completions` on a real call.
 */
export function normalizeEndpoint(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return trimmed;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return trimmed;
  if (url.hostname.toLowerCase() === "api.deepseek.com") return DEEPSEEK_PRESET.endpoint;
  const path = url.pathname.replace(/\/+$/, "");
  const base = path.replace(/\/(?:chat\/completions|models)$/i, "");
  if (base === path) return trimmed.replace(/\/+$/, "");
  url.pathname = base || "/";
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/+$/, "");
}

/** Fix a mistaken endpoint just before it is tested or saved. */
function normalizeDraftEndpoint(): void {
  const { draft } = store.getState();
  if (!draft.custom) return;
  const normalized = normalizeEndpoint(draft.customEndpoint);
  if (normalized !== draft.customEndpoint) store.setEndpoint(normalized);
}

export const llm: LlmSettingsStore = {
  ...store,
  applyPreset: (preset) => {
    store.applyPreset({ ...preset, endpoint: normalizeEndpoint(preset.endpoint) });
    // Clicking the DeepSeek preset should always restore its recommended model.
    if (preset.id === DEEPSEEK_PRESET.id)
      store.setCustomModel(DEEPSEEK_PRESET.model ?? "deepseek-v4-pro");
  },
  async test(options) {
    normalizeDraftEndpoint();
    return store.test(options);
  },
  async save(extra) {
    normalizeDraftEndpoint();
    return store.save(extra);
  },
};

let loaded: Promise<unknown> | null = null;
export function loadLlmSettings(): Promise<unknown> {
  loaded ??= llm.load().catch(() => null);
  return loaded;
}

/** The saved settings, when they can call a model. */
export function savedSettings(): LlmSettings | null {
  const saved = llm.getState().saved;
  return saved && isConfigured(saved) ? (saved as LlmSettings) : null;
}

function catalogModel(settings: LlmSettings): SlimModel | undefined {
  const catalog = llm.getState().catalog;
  if (!catalog || !settings.providerId) return undefined;
  return catalog[settings.providerId]?.models[settings.model];
}

/**
 * What the model takes. A catalog entry that lists no input modalities at all
 * says nothing about images, so vision is assumed then: only an entry that
 * lists modalities without "image" rules a model out.
 */
export function capabilitiesOf(settings: LlmSettings) {
  const entry = catalogModel(settings) as (SlimModel & { input?: string[] }) | undefined;
  const caps = resolveCapabilities({
    kind: providerKindOf(settings),
    modelId: settings.model,
    ...(entry ? { catalog: entry } : {}),
  });
  const unknown = !entry?.input;
  return unknown && !caps.vision ? { ...caps, vision: true } : caps;
}

export function modelLabel(settings: LlmSettings | null): string {
  if (!settings) return "No model";
  if (settings.customEndpoint) return settings.customModel || "Custom endpoint";
  return `${settings.providerName ?? settings.providerId ?? ""} · ${catalogModel(settings)?.name ?? settings.model}`;
}
