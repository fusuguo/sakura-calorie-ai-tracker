/** Your model (llm-connect's settings store), the sync with GitHub and your data. */
import { ENDPOINT_PRESETS, RESPONSE_LANGUAGES } from "llm-connect";
import { useLlmSettings } from "llm-connect/react";
import { useEffect, useState } from "react";
import { DEEPSEEK_PRESET, llm } from "../ai/settings";
import { storedForPage } from "../data/db";
import { type Lang, setLang, useI18n } from "../data/i18n";
import { SYNC_FILE, validRepo } from "../data/sync";
import { Button, Notice, PageTitle } from "./kit";
import { useApp } from "./state";

const TEST_REASONS: Record<string, { zh: string; en: string }> = {
  auth: { zh: "密钥被拒绝。", en: "The key was rejected." },
  cors: {
    zh: "密钥被拒绝或网络问题：请求未收到可读取的响应。",
    en: "Key rejected or network issue: no readable response was received.",
  },
  http: { zh: "服务商返回了错误。", en: "The provider returned an error." },
  timeout: { zh: "服务商响应超时。", en: "The provider timed out." },
  config: { zh: "缺少信息：密钥、模型或接口地址。", en: "Something is missing: key, model or endpoint." },
  insecure: {
    zh: "明文 http 仅允许用于本机（localhost）。",
    en: "Plain http is only allowed on localhost.",
  },
};

const LANGUAGE_LABELS: Record<string, { zh: string; en: string }> = {
  en: { zh: "英语", en: "English" },
  fr: { zh: "法语", en: "French" },
  es: { zh: "西班牙语", en: "Spanish" },
  de: { zh: "德语", en: "German" },
  it: { zh: "意大利语", en: "Italian" },
  pt: { zh: "葡萄牙语", en: "Portuguese" },
  nl: { zh: "荷兰语", en: "Dutch" },
  ru: { zh: "俄语", en: "Russian" },
  zh: { zh: "中文", en: "Chinese" },
  ja: { zh: "日语", en: "Japanese" },
  ko: { zh: "韩语", en: "Korean" },
  ar: { zh: "阿拉伯语", en: "Arabic" },
  hi: { zh: "印地语", en: "Hindi" },
  tr: { zh: "土耳其语", en: "Turkish" },
  pl: { zh: "波兰语", en: "Polish" },
  sv: { zh: "瑞典语", en: "Swedish" },
};

export function Settings() {
  const state = useLlmSettings(llm);
  const { settings, entries, resetAll } = useApp();
  const { lang, t: tr } = useI18n();
  const [saved, setSaved] = useState<{ zh: string; en: string } | string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const d = state.draft;

  useEffect(() => {
    void llm.load().then(() => llm.open());
  }, []);

  async function save() {
    const r = await llm.save();
    setSaved(
      r.ok
        ? r.persisted
          ? { zh: "已保存。", en: "Saved." }
          : storedForPage(lang)
        : r.reason === "incomplete"
          ? { zh: "请先选择模型并输入密钥。", en: "Choose a model and enter a key first." }
          : r.reason === "insecure-endpoint"
            ? { zh: "明文 http 仅允许用于 localhost。", en: "Plain http is only allowed on localhost." }
            : { zh: "该接口地址无效。", en: "That endpoint is invalid." },
    );
  }

  const models = state.models.slice(0, 200);
  const vision = (input?: string[]) => (input ? input.includes("image") : undefined);

  return (
    <>
      <PageTitle
        title={tr("设置", "Settings")}
        subtitle={tr(
          "使用你自己的模型。数据不会经过我们的服务器：因为我们根本没有服务器。",
          "Bring your own model. Your data never passes through our servers — we don't have any.",
        )}
      />

      <section className="card tape grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">{tr("AI 模型", "AI model")}</h2>
          <div
            className="grid shrink-0 grid-cols-2 gap-1 rounded-full bg-paper-deep/70 p-1 text-sm whitespace-nowrap"
            role="tablist"
          >
            {[false, true].map((custom) => (
              <button
                key={String(custom)}
                type="button"
                role="tab"
                aria-selected={d.custom === custom}
                onClick={() => llm.toggleCustom(custom)}
                className={`rounded-full px-3 py-1 font-medium ${d.custom === custom ? "btn-ink bg-ink text-paper" : "text-stone-500"}`}
              >
                {custom ? tr("本地 / 自定义", "Local / custom") : tr("服务商", "Provider")}
              </button>
            ))}
          </div>
        </div>

        {d.custom ? (
          <>
            <div className="flex flex-wrap gap-2">
              {[...Object.values(ENDPOINT_PRESETS), DEEPSEEK_PRESET].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="chip"
                  aria-pressed={d.customEndpoint === p.endpoint}
                  onClick={() => llm.applyPreset(p)}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <label>
              <span className="label">{tr("接口地址（兼容 OpenAI）", "Endpoint (OpenAI-compatible)")}</span>
              <input
                className="input"
                placeholder="http://localhost:11434/v1"
                value={d.customEndpoint}
                onChange={(e) => llm.setEndpoint(e.target.value)}
              />
              <span className="mt-1 block text-xs text-stone-500">
                {tr(
                  "仅填写基础地址。DeepSeek：https://api.deepseek.com —— 应用会自动添加 /chat/completions。",
                  "Base URL only. DeepSeek: https://api.deepseek.com — the app adds /chat/completions automatically.",
                )}
              </span>
            </label>
            <label>
              <span className="label">{tr("模型", "Model")}</span>
              <input
                className="input"
                placeholder="llama3.2-vision"
                value={d.customModel}
                onChange={(e) => llm.setCustomModel(e.target.value)}
              />
            </label>
          </>
        ) : (
          <>
            <label>
              <span className="label">{tr("服务商", "Provider")}</span>
              <select
                className="input"
                value={d.providerId}
                onChange={(e) => llm.selectProvider(e.target.value)}
                disabled={state.catalogStatus === "loading"}
              >
                {state.catalogStatus === "loading" ? (
                  <option>{tr("正在加载模型目录…", "Loading model catalog…")}</option>
                ) : null}
                <optgroup label={tr("推荐", "Recommended")}>
                  {state.providers.recommended.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={tr("其他", "Others")}>
                  {state.providers.others.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            {state.catalogStatus === "error" ? (
              <Notice tone="error">
                {tr("无法加载模型目录。", "Could not load the model catalog.")}{" "}
                <button type="button" className="underline" onClick={() => llm.retryCatalog()}>
                  {tr("重试", "Retry")}
                </button>
              </Notice>
            ) : null}
            <div>
              <label>
                <span className="label">{tr("模型", "Model")}</span>
                <input
                  className="input mb-2"
                  placeholder={tr("搜索模型…", "Search models…")}
                  value={state.search}
                  onChange={(e) => llm.setSearch(e.target.value)}
                />
              </label>
              <div
                className="max-h-56 overflow-y-auto rounded-xl border border-hairline bg-card"
                role="listbox"
                aria-label={tr("模型", "Model")}
              >
                {models.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="option"
                    aria-selected={d.model === m.id}
                    onClick={() => llm.selectModel(m.id)}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition ${
                      d.model === m.id
                        ? "bg-brand-50 font-semibold text-brand-900"
                        : "hover:bg-stone-50:bg-stone-800"
                    }`}
                  >
                    <span className="truncate">
                      {m.name}
                      {state.recommendedModel?.id === m.id ? (
                        <span className="ml-2 text-xs text-brand-700">{tr("推荐", "Recommended")}</span>
                      ) : null}
                    </span>
                    {vision(m.input) ? (
                      <span className="shrink-0 rounded-full bg-note-mint px-2 py-0.5 text-[11px] text-emerald-800">
                        {tr("照片", "Photo")}
                      </span>
                    ) : null}
                  </button>
                ))}
                {models.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-stone-500">
                    {tr("没有匹配的模型。", "No matching models.")}
                  </p>
                ) : null}
              </div>
            </div>
          </>
        )}

        <label>
          <span className="label">
            API {tr("密钥", "key")}
            {d.custom ? tr("（本地服务器可选）", " (optional for local servers)") : ""}
          </span>
          <input
            className="input font-mono"
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={state.apiKey}
            onChange={(e) => llm.setApiKey(e.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-brand-600"
            checked={d.rememberKey}
            onChange={(e) => llm.setRememberKey(e.target.checked)}
          />
          {tr(
            "在此设备记住密钥（加密保存）。否则关闭标签页后密钥将被清除。",
            "Remember the key on this device (encrypted). Otherwise it is cleared when the tab closes.",
          )}
        </label>

        <label>
          <span className="label">{tr("AI 回答语言", "AI response language")}</span>
          <select
            className="input"
            value={d.language}
            onChange={(e) => llm.setLanguage(e.target.value)}
          >
            {RESPONSE_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {LANGUAGE_LABELS[l.code]?.[lang] ?? l.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">{tr("界面语言", "Interface language")}</span>
          <select
            className="input"
            value={lang}
            onChange={(e) => {
              const next = e.target.value as Lang;
              setLang(next);
              llm.setLanguage(next);
            }}
          >
            <option value="en">English</option>
            <option value="zh">中文</option>
          </select>
          <span className="mt-1 block text-xs text-stone-500">
            {tr(
              "首次打开时自动读取浏览器语言；中文浏览器用中文，其余默认英文。",
              "Detected from your browser on first visit: Chinese browsers use 中文, all others default to English.",
            )}
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => void save()} disabled={!state.canSave}>
            {tr("保存", "Save")}
          </Button>
          <Button
            variant="secondary"
            busy={state.testing}
            disabled={!state.canTest}
            onClick={() => void llm.test()}
          >
            {tr("测试连接", "Test connection")}
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              void llm.clear().then(() => setSaved({ zh: "设置已清除。", en: "Settings cleared." }))
            }
          >
            {tr("清除", "Clear")}
          </Button>
          {saved ? (
            <span className="text-sm text-stone-600">
              {typeof saved === "string" ? saved : saved[lang]}
            </span>
          ) : null}
        </div>
        {state.testResult ? (
          state.testResult.ok ? (
            <Notice>
              {tr("连接成功", "Connection successful")}
              {state.testResult.modelCount
                ? tr(` · 可用模型 ${state.testResult.modelCount} 个`, ` · ${state.testResult.modelCount} models available`)
                : ""}
              .
            </Notice>
          ) : (
            <Notice tone="error">
              {TEST_REASONS[state.testResult.reason]?.[lang] ?? tr("测试失败。", "Test failed.")}
              {state.testResult.message ? ` ${state.testResult.message}` : ""}
            </Notice>
          )
        ) : null}
        {settings ? (
          <p className="text-xs text-stone-500">
            {tr("照片会发送给你的模型进行估算。", "Photos are sent to your model for estimation.")}
          </p>
        ) : null}
      </section>

      <GitHubSync />

      <section className="card mt-6 grid gap-3">
        <h2 className="font-semibold">{tr("你的数据", "Your data")}</h2>
        <p className="text-sm text-stone-600">
          {tr(
            `此浏览器（IndexedDB）中存储了 ${entries.length} 条餐食、你的个人资料、目标和教练对话；开启同步后还会存储到你的 GitHub 仓库。照片会发送给你的模型进行估算，然后以小缩略图的形式保留。在此处删除不会影响 GitHub 上的副本。`,
            `${entries.length} meals, your profile, goals and coach chat are stored in this browser (IndexedDB), and in your GitHub repo when sync is on. Photos are sent to your model for estimation, then kept as small thumbnails. Deleting here does not affect the GitHub copy.`,
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {confirmReset ? (
            <>
              <Button
                variant="danger"
                onClick={() => void resetAll().then(() => setConfirmReset(false))}
              >
                {tr("确认，删除全部数据", "Yes, delete all data")}
              </Button>
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                {tr("取消", "Cancel")}
              </Button>
            </>
          ) : (
            <Button variant="danger" icon="trash" onClick={() => setConfirmReset(true)}>
              {tr("删除我的全部数据", "Delete all my data")}
            </Button>
          )}
        </div>
      </section>

      <p className="mt-6 text-center text-xs text-stone-400">
        {tr("开源 · 基于", "Open source · Based on")}{" "}
        <a
          className="underline"
          href="https://github.com/maxgfr/calorie-ai-tracker"
          target="_blank"
          rel="noreferrer"
        >
          maxgfr/calorie-ai-tracker
        </a>{" "}
        (MIT) ·{" "}
        <a className="underline" href="./demo.mp4" target="_blank" rel="noreferrer">
          {tr("演示视频", "Demo video")}
        </a>
      </p>
    </>
  );
}

function GitHubSync() {
  const { sync, connectSync, disconnectSync, syncNow } = useApp();
  const { t: tr } = useI18n();
  const [repo, setRepo] = useState("");
  const [path, setPath] = useState(SYNC_FILE);
  const [token, setToken] = useState("");
  const canConnect = validRepo(repo) && path.trim() !== "" && token.trim() !== "" && !sync.syncing;

  async function connect() {
    if (await connectSync({ repo: repo.trim(), path: path.trim(), token: token.trim() })) {
      setToken("");
    }
  }

  return (
    <section className="card mt-6 grid gap-3">
      <h2 className="font-semibold">{tr("与 GitHub 同步", "Sync with GitHub")}</h2>
      {sync.target ? (
        <>
          <p className="text-sm text-stone-600">
            {tr("已与", "Synced with")}{" "}
            <span className="font-mono">{sync.target.repo}</span>{" "}
            {tr("同步，文件", "in file")}{" "}
            <span className="font-mono">{sync.target.path}</span>
            {tr("，每次更改后以及你重新打开应用时都会同步。", ", on every change and whenever you reopen the app.")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              busy={sync.syncing}
              disabled={sync.syncing}
              onClick={() => void syncNow()}
            >
              {tr("立即同步", "Sync now")}
            </Button>
            <Button variant="ghost" onClick={() => void disconnectSync()}>
              {tr("断开连接", "Disconnect")}
            </Button>
            <span className="text-sm text-stone-600">
              {sync.syncing
                ? tr("同步中…", "Syncing…")
                : sync.lastSync
                  ? tr(`上次同步时间：${new Date(sync.lastSync).toLocaleString()}。`, `Last synced: ${new Date(sync.lastSync).toLocaleString()}.`)
                  : null}
            </span>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-stone-600">
            {tr("将你的餐食、个人资料、目标和教练对话保存在 GitHub 仓库的一个文件中，即可在每台设备上找到它们。请使用", "Keep your meals, profile, goals and coach chat in one file in a GitHub repo, so every device has them. Use a ")}
            <strong>{tr("私有", "private")}</strong>
            {tr("仓库和", " repo and a ")}
            <a
              className="underline"
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
            >
              {tr("细粒度令牌", "fine-grained token")}
            </a>{" "}
            {tr("（仅限该仓库，权限为 Contents：读写）。令牌在此设备上加密保存，且只会发送给 GitHub。", "(limited to that repo, Contents: read & write). The token is encrypted on this device and sent only to GitHub.")}
          </p>
          <label>
            <span className="label">{tr("仓库", "Repository")}</span>
            <input
              className="input font-mono"
              placeholder="you/calorie-data"
              autoComplete="off"
              spellCheck={false}
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
            />
          </label>
          <label>
            <span className="label">{tr("文件", "File")}</span>
            <input
              className="input font-mono"
              autoComplete="off"
              spellCheck={false}
              value={path}
              onChange={(e) => setPath(e.target.value)}
            />
          </label>
          <label>
            <span className="label">{tr("GitHub 令牌", "GitHub token")}</span>
            <input
              className="input font-mono"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </label>
          <div>
            <Button busy={sync.syncing} disabled={!canConnect} onClick={() => void connect()}>
              {tr("连接并同步", "Connect and sync")}
            </Button>
          </div>
        </>
      )}
      {sync.error ? <Notice tone="error">{sync.error}</Notice> : null}
    </section>
  );
}
