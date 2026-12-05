/**
 * Every model call goes through llm-connect: the model from the saved
 * settings, the provider options for it, a check of what it accepts before any
 * request, and errors described without the key.
 */
import { generateText, type LanguageModel, type ModelMessage, Output, streamText } from "ai";
import {
  type Capabilities,
  callOptions,
  callProblem,
  describeError,
  type LlmErrorCode,
  type LlmSettings,
  loadModel,
} from "llm-connect";
import type { z } from "zod";
import { t } from "../data/i18n";
import { capabilitiesOf } from "./settings";

export interface CallContext {
  settings: LlmSettings;
  signal?: AbortSignal;
  /** Replaces the model the settings point to (tests). */
  model?: LanguageModel;
  /** Replaces what the catalog says the model takes (tests). */
  capabilities?: Capabilities;
}

export class AiError extends Error {
  constructor(
    message: string,
    readonly retryable = false,
  ) {
    super(message);
  }
}

/** What each kind of failure means for the user, ahead of the provider's own words. */
const FAILURES: Record<LlmErrorCode, { zh: string; en: string }> = {
  auth: { zh: "服务商拒绝了密钥。请在设置中检查。", en: "The provider rejected the key. Check it in settings." },
  "auth-or-network": {
    zh: "服务商没有响应：密钥被拒绝，或者网络或服务商的 CORS 策略阻止了请求。",
    en: "No response from the provider: the key was rejected, or network/CORS blocked the request.",
  },
  "rate-limit": { zh: "请求过于频繁：请稍等片刻。", en: "Too many requests: please wait a moment." },
  overloaded: { zh: "服务商当前负载过高。", en: "The provider is overloaded right now." },
  "context-length": {
    zh: "内容超出模型一次可处理的长度。",
    en: "The content exceeded what the model can handle at once.",
  },
  "invalid-request": { zh: "服务商拒绝了请求。", en: "The provider rejected the request." },
  "not-found": {
    zh: "服务商不认识该模型。请在设置中选择其他模型。",
    en: "The provider does not know that model. Choose another in settings.",
  },
  server: { zh: "服务商遇到错误。", en: "The provider had an error." },
  unknown: { zh: "模型调用失败。", en: "The model call failed." },
};

/** A readable error for any failed call: what it means, then the provider's message. */
export function aiError(err: unknown, settings: LlmSettings): AiError {
  if (err instanceof AiError) return err;
  const e = describeError(err, settings.apiKey);
  const detail = e.message.trim();
  const failure = t(FAILURES[e.code].zh, FAILURES[e.code].en);
  return new AiError(
    detail ? `${failure} (${detail.replace(/\.$/, "")}.)` : failure,
    e.retryable,
  );
}

export function hasImage(messages: ModelMessage[]): boolean {
  return messages.some(
    (m) =>
      Array.isArray(m.content) &&
      m.content.some(
        (p) => p.type === "image" || (p.type === "file" && p.mediaType.startsWith("image")),
      ),
  );
}

/** Checks the call against the model before any request; returns its capabilities. */
export function preflight(ctx: CallContext, messages: ModelMessage[]): Capabilities {
  const capabilities = ctx.capabilities ?? capabilitiesOf(ctx.settings);
  if (hasImage(messages) && !capabilities.vision) {
    throw new AiError(
      t(
        "该模型不支持照片。请在设置中选择支持视觉的模型（GPT、Claude、Gemini…），或用文字描述这餐。",
        "This model does not support photos. Pick a vision model in settings (GPT, Claude, Gemini…) or describe the meal in words.",
      ),
    );
  }
  const problem = callProblem(ctx.settings, { messages }, capabilities);
  if (problem) throw new AiError(problem.message);
  return capabilities;
}

/** Whether the model has its provider's web search, and can use it in a call. */
export function canSearch(
  settings: LlmSettings,
  capabilities: Capabilities = capabilitiesOf(settings),
): boolean {
  return (
    capabilities.webSearch !== null && !callProblem(settings, { webSearch: true }, capabilities)
  );
}

/** One structured answer, checked against `schema`. */
export async function structured<S extends z.ZodType>(
  ctx: CallContext,
  schema: S,
  name: string,
  instructions: string,
  messages: ModelMessage[],
): Promise<z.infer<S>> {
  const capabilities = preflight(ctx, messages);
  try {
    const res = await generateText({
      model: ctx.model ?? (await loadModel(ctx.settings)),
      instructions,
      messages,
      output: Output.object({ schema, name }),
      maxRetries: 1,
      ...(ctx.signal ? { abortSignal: ctx.signal } : {}),
      ...callOptions(ctx.settings, { capabilities }),
    });
    return res.output as z.infer<S>;
  } catch (err) {
    if (ctx.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    throw aiError(err, ctx.settings);
  }
}

/**
 * The same structured answer, streamed. Reasoning fragments from the model
 * are forwarded as they arrive so the UI can show its thinking while it works
 * instead of a spinner. Models without reasoning simply produce no fragments.
 */
export async function structuredStream<S extends z.ZodType>(
  ctx: CallContext,
  schema: S,
  name: string,
  instructions: string,
  messages: ModelMessage[],
  onReasoning?: (delta: string) => void,
): Promise<z.infer<S>> {
  const capabilities = preflight(ctx, messages);
  let streamError: unknown;
  try {
    const res = streamText({
      model: ctx.model ?? (await loadModel(ctx.settings)),
      instructions,
      messages,
      output: Output.object({ schema, name }),
      maxRetries: 1,
      ...(ctx.signal ? { abortSignal: ctx.signal } : {}),
      ...callOptions(ctx.settings, { capabilities }),
      onError: (event) => {
        streamError = event.error;
      },
    });
    for await (const part of res.fullStream) {
      if (part.type === "reasoning-delta") onReasoning?.(part.text);
      else if (part.type === "error") streamError = part.error;
    }
    if (streamError) throw streamError;
    if (ctx.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    return (await res.output) as z.infer<S>;
  } catch (err) {
    if (ctx.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    throw aiError(err, ctx.settings);
  }
}
