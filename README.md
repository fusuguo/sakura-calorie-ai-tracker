# Sakura AI Calorie Tracker / 樱花 AI 卡路里记录器

[English](#english) · [中文](#中文)

A bilingual, sakura-themed fork of [maxgfr/calorie-ai-tracker](https://github.com/maxgfr/calorie-ai-tracker).
Log meals by text or photo, let an AI model you connect estimate calories and macros, follow your
week, and chat with a coach. No account, no server — your data stays in your browser.

一个基于 [maxgfr/calorie-ai-tracker](https://github.com/maxgfr/calorie-ai-tracker) 的双语樱花主题衍生版本。
用文字或照片记录饮食，让 AI 估算热量与营养素，追踪一周进度，还能和教练对话。无需账号、无服务器，数据只留在你的浏览器里。

## Screenshots / 页面截图

All screenshots below use the same **sample data** — seven logged days, a 2,000 kcal goal, and a
short coach conversation — so you can see what the app looks like with real content before
connecting a model. Click any image to open the full-size version.

以下截图均使用同一份**示例数据**：连续 7 天记录、2,000 千卡目标、一段简短的教练对话。你可以在连接模型之前就看到应用填入真实内容后的样子。点击图片可查看原图。

### Today / 今天 — meals, calorie ring, macros and the journal note / 餐食、热量环、营养素与手帐笔记

<p align="center">
  <a href="docs/screenshots/day-en.png"><img src="docs/screenshots/day-en.png" width="430" alt="Today page in English with three sample meals and a calorie ring"></a>
  <a href="docs/screenshots/day-zh.png"><img src="docs/screenshots/day-zh.png" width="430" alt="今天页面（中文），含三餐示例与热量环"></a>
</p>
<p align="center"><sub>English · 中文</sub></p>

### Week / 本周 — daily bars, averages, on-target days and streaks / 每日柱状图、日均、达标天数与连续记录

<p align="center">
  <a href="docs/screenshots/week-en.png"><img src="docs/screenshots/week-en.png" width="430" alt="Week page in English with a seven-day calorie chart"></a>
  <a href="docs/screenshots/week-zh.png"><img src="docs/screenshots/week-zh.png" width="430" alt="本周页面（中文），含七天热量图表"></a>
</p>
<p align="center"><sub>English · 中文</sub></p>

### Goals / 目标 — profile, body measurements and daily targets / 个人资料、身体数据与每日目标

<p align="center">
  <a href="docs/screenshots/goals-en.png"><img src="docs/screenshots/goals-en.png" width="250" alt="Goals page in English"></a>
  <a href="docs/screenshots/goals-zh.png"><img src="docs/screenshots/goals-zh.png" width="250" alt="目标页面（中文）"></a>
</p>
<p align="center"><sub>English · 中文</sub></p>

### Coach / 教练 — a streamed answer grounded in your week / 基于本周数据的流式回答

<p align="center">
  <a href="docs/screenshots/coach-en.png"><img src="docs/screenshots/coach-en.png" width="430" alt="Coach page in English with a sample conversation"></a>
  <a href="docs/screenshots/coach-zh.png"><img src="docs/screenshots/coach-zh.png" width="430" alt="教练页面（中文），含示例对话"></a>
</p>
<p align="center"><sub>English · 中文</sub></p>

The screenshots are generated locally by `scripts/shot-readme.ts`; no API key or network call is
involved. See [Develop](#develop) for the commands. For a walkthrough in motion, see
[docs/demo.gif](docs/demo.gif).

截图由 `scripts/shot-readme.ts` 在本地生成，不需要 API 密钥，也不发起网络请求。生成命令见下方[开发](#开发)一节；动态演示见 [docs/demo.gif](docs/demo.gif)。

## What's different from upstream / 与上游的差异

- **Bilingual UI (English default)** — English and Chinese throughout. The language is detected
  from your browser on first visit (Chinese browsers → 中文, others → English) and can be changed
  any time in **Settings → Interface language**. The AI response language follows the same choice
  by default, and stays separately adjustable.
- **Sakura theme** — a pink "journal paper" look with drifting petals, washi tape and hanko seals.
- **No daily greeting** — the upstream personalized greeting engine and its name placeholder were
  removed for a neutral, shareable build.

**双语界面（默认英文）** —— 全站中英双语。首次打开时从浏览器语言自动判断（中文浏览器 → 中文，其余 → 英文），
也可随时在 **设置 → 界面语言** 中切换。AI 回答语言默认跟随界面语言，且仍可单独调整。
**樱花主题** —— 粉色手帐纸张风格，带飘落花瓣、和纸胶带与印章。
**无每日问候** —— 移除了上游的个性化问候引擎及其姓名占位符，作为中立、可分享的构建。

<a id="english"></a>

## English

### How it works

1. **Connect a model.** Bring your own key via
   [llm-connect](https://github.com/maxgfr/llm-models/tree/main/packages/llm-connect). Calls go
   straight from the browser to the provider.
2. **Log a meal** by describing it or taking a photo. The model answers structured JSON (validated
   with Zod): foods, portions, kcal, macros, meal type and confidence. Edit any row or ask the AI
   to correct the estimate in plain words.
3. **Today / Week / Goals / Coach.** A calorie ring and macro bars per day; a weekly chart with
   averages, on-target days and streaks; profile-based goals (Mifflin–St Jeor, AI-adjusted); and a
   streamed coach chat grounded in your week.
4. **Optional GitHub sync.** Store your data as one JSON file in a private repo using a
   fine-grained token (Contents: read & write). Devices merge before writing.

### Privacy

- Meals, photos (small thumbnails), profile, goals and chat live in IndexedDB in your browser.
- API keys and the GitHub token are encrypted at rest via WebCrypto (llm-connect).
- Nothing is analysed on-device; only your meal input, photos and coach questions go to the model
  provider you chose, and your data to your GitHub repo if sync is on.
- The page's CSP blocks inline and third-party scripts.

Estimates are approximate and this is not medical advice.

### Develop

```bash
bun install
bun run dev        # http://localhost:5173/
bun run test       # unit tests
bun run typecheck
bun run build      # dist/, relative paths, any static host

# Regenerate the README screenshots (needs a local Chrome and a preview server)
node node_modules/vite/bin/vite.js preview --port 4288 &
BASE=http://127.0.0.1:4288 bun scripts/shot-readme.ts
```

Stack: Bun, Vite, React 19, TypeScript, Tailwind CSS 4, llm-connect, llm-models, AI SDK, Zod, idb.

### Credits & license

Based on [maxgfr/calorie-ai-tracker](https://github.com/maxgfr/calorie-ai-tracker) by maxgfr,
licensed under the MIT License (see [LICENSE](LICENSE)). Original copyright © 2026 maxgfr is
retained. Food icon SVGs are Twemoji (CC-BY 4.0) — see `public/icons/food/ATTRIBUTION.txt`.
This fork is also distributed under the MIT License.

<a id="中文"></a>

## 中文

### 使用方式

1. **连接模型**：通过 [llm-connect](https://github.com/maxgfr/llm-models/tree/main/packages/llm-connect)
   填入你自己的密钥。请求从浏览器直连服务商。
2. **记录饮食**：文字描述或拍照。模型返回结构化 JSON（Zod 校验）：食物、份量、热量、营养素、餐次和置信度。
   你可以手动改任意一行，或用自然语言让 AI 修正估算。
3. **今天 / 本周 / 目标 / 教练**：每日热量环与营养素条；一周图表含日均、达标天数与连续记录；
   基于个人资料的目标（Mifflin–St Jeor，AI 调整）；结合本周数据的流式教练对话。
4. **可选的 GitHub 同步**：用细粒度令牌（Contents 读写）把数据存为私有仓库中的一个 JSON 文件，多设备合并。

### 隐私

- 餐食、照片（小缩略图）、资料、目标与对话保存在浏览器 IndexedDB 中。
- API 密钥与 GitHub 令牌通过 WebCrypto 加密存储（llm-connect）。
- 所有分析都在你选择的模型服务商处进行；开启同步后数据才会发送到你的 GitHub 仓库。
- 页面 CSP 禁止内联与第三方脚本。

估算仅供参考，不构成医疗建议。

### 开发

```bash
bun install
bun run dev        # http://localhost:5173/
bun run test       # 单元测试
bun run typecheck
bun run build      # dist/，相对路径，可部署到任意静态托管

# 重新生成 README 截图（需本机安装 Chrome，并先启动预览服务）
node node_modules/vite/bin/vite.js preview --port 4288 &
BASE=http://127.0.0.1:4288 bun scripts/shot-readme.ts
```

技术栈：Bun、Vite、React 19、TypeScript、Tailwind CSS 4、llm-connect、llm-models、AI SDK、Zod、idb。

### 来源与许可

本项目基于 maxgfr 的 [calorie-ai-tracker](https://github.com/maxgfr/calorie-ai-tracker)，
遵循 MIT 许可（见 [LICENSE](LICENSE)），保留原作者 © 2026 maxgfr 的版权声明。
食物图标为 Twemoji（CC-BY 4.0），见 `public/icons/food/ATTRIBUTION.txt`。本衍生版本同样以 MIT 许可发布。
