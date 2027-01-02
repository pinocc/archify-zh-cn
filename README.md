# archify-zh-cn

> **第三方简体中文版声明**：本仓库是上游 [`tt-a1i/archify`](https://github.com/tt-a1i/archify)（`v3.5.0`，Apache-2.0）中 `archify` 与 `archify-pr` 技能的**非官方第三方简体中文本地化版本**，仅供中文开发者更顺畅地阅读与订阅使用。
>
> - **官方项目**：[`tt-a1i/archify`](https://github.com/tt-a1i/archify) · [archify.si/zh](https://archify.si/zh) · [版本历史（CHANGELOG）](https://github.com/tt-a1i/archify/blob/main/CHANGELOG.md)
> - **许可与声明**：保留上游原版 [`LICENSE`](./LICENSE)、[`LICENSE-MIT`](./LICENSE-MIT)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)，并附非官方中文参考说明 [`LICENSE.zh-CN.md`](./LICENSE.zh-CN.md)。

将想法、文档或代码仓库交给 Coding Agent，生成经过校验、可交互、可离线编辑（`Shift+E` Direct Edit）的独立 HTML 图表、图文详解页（Explainer）、引导式演示（Story）以及 Pull Request 变更图。

## 收录技能

本仓库仅分发以下 2 个技能（位于 `skills/` 目录）：

| 技能 | 入口 | 说明 |
| --- | --- | --- |
| **`archify`** | [`skills/archify/SKILL.md`](./skills/archify/SKILL.md) | 核心技能：支持 10 种原生图表（`architecture`、`workflow`、`sequence`、`dataflow`、`lifecycle`、`erd`、`class`、`tree`、`timeline`、`waterfall`）、图文详解页（Explainer）、引导式演示（Story）、代码分析（Code Analysis）与多格式导出 |
| **`archify-pr`** | [`skills/archify-pr/SKILL.md`](./skills/archify-pr/SKILL.md) | 同伴技能：面向 Git 分支变更、diff、GitHub Pull Request 与 GitLab Merge Request 生成并挂载兼容 GitHub Camo 代理的深浅双主题变更图（依赖同级 `archify` 核心技能） |

> **未收录内容**：未收录上游标注 `internal: true` 的 `archify-review` 技能，也未收录上游 `website/`、`test/`、`benchmarks/`、`experiments/`、`docs/`、`integrations/` 等非技能分发目录。如需查看上游示例、文档、社区案例或官方安装器，请访问 [`tt-a1i/archify`](https://github.com/tt-a1i/archify) 或 [交互演示画廊](https://archify.si/zh/gallery)。

## 核心能力速览（上游 `v3.5.0`）

- **10 种原生图型**：架构图、工作流、时序图、数据流、生命周期/状态机、ERD、类图、树图、时间轴、瀑布图，基于 Typed JSON IR 生成并通过校验与浏览器自检后原子交付。
- **MCP 服务**：提供 `skills/archify/mcp/server.mjs` 入口，支持宿主通过工具协议调用制图功能。
- 按 `Shift+E` 进入**离线直接编辑（Direct Edit）**，可调整文字和样式。7 种图型支持拖拽、磁吸对齐与多选，`sequence`、`timeline`、`waterfall` 锁定节点位置。要保存独立 HTML，请先按 `Ctrl+S`（macOS 用 `⌘+S`），再点「完成」。只点「完成」时，修改仅保留在当前页面。[保存方式与草稿恢复](./skills/archify/references/viewer-runtime.md#presets-and-direct-edit)
- **8 套预设与 10 套 Viewer 语言**：4 套工程风（`classic`、`signal-flow`、`blueprint`、`editorial`）与 4 套手绘风（`sketch`、`pastel`、`playbook`、`notebook`）；内置 `zh-CN`、`zh-TW`、`en`、`ja`、`ko` 等 10 套交互查看器（Viewer）界面语言。
- **多格式导出**：支持 SVG、PNG、WebP、JPEG、`.excalidraw`、路径/可达分享卡片、1080p 引导式演示视频（WebM/MP4），以及 CLI `archify story pptx` 导出可编辑 `.pptx`。
- **一页式图文详解页（Explainer）**：结论先行，按问题拆分为面板，图与步骤联动并标注编号来源与固定 commit 源码引用；默认 `offer` 模式，支持 `[archify explainer: on-demand]`、`[archify explainer: proactive]` 与 `[archify explainer: always-on]` 规则开关。
- **代码分析（Code Analysis）与架构诊断**：自带 JS/TS、Python、Java、Kotlin、Go、Rust、C/C++ 静态依赖分析，输出环形星图、3D 依赖模型、循环依赖与复杂度热点。
- **PR 评审指南**：执行 `node skills/archify-pr/bin/archify-pr.mjs --review-guide` 定位实际使用的核心技能指南，确保封装器与评审步骤使用同一版本。
- **PR 变更可视化（`archify-pr`）**：围绕 `git merge-base` 三点 diff 生成合并超集视图、变更标记、引导式演示与兼容 GitHub Camo 代理的 PR/MR 附图；默认 `ask` 模式，支持 `[archify pr: on-demand]`、`[archify pr: proactive]` 等规则开关。

> **关于更新检查**：上游 `archify` 运行时自带低频、失败静默的版本检查，仅请求 `https://archify.si/skill-updates/archify/stable.json`，不会自动下载或安装更新。若希望彻底关闭，可在 Agent 环境中设置 `ARCHIFY_UPDATE_CHECK_DISABLED=1`；如需隐藏页面更新提醒，可传 `--no-update-notice` 或设置 `ARCHIFY_UPDATE_NOTICE_DISABLED=1`。

## 安装与订阅方式

### 方式一：通过 Magpie 订阅（推荐）

1. 若此前已订阅上游来源，请先移除原 `tt-a1i/archify` 来源的旧技能，避免同名冲突。
2. 在 Magpie「资源库中 → 添加」输入 `pinocc/archify-zh-cn`，整目录订阅 `skills`（会一并安装 `archify` 与 `archify-pr`）。
3. 隐藏目录 `.skills/`（含内部维护技能 `translate-archify`）不会被当作业务技能分发。

**Magpie 同名安装**　如果本技能目录名为 `archify-pr-pinocc`，且用户没有指定 `ARCHIFY_BIN`，先从本技能所在目录定位同级的 `archify-pinocc/bin/archify.mjs`。确认文件存在后，对每次调用（包括 `--review-guide`）用 `ARCHIFY_BIN` 传入该文件的绝对路径。这个变量告诉封装器应使用哪一份核心技能。保持原工作目录，用实际安装目录替换下例中的 `<skills-root>`。

```bash
ARCHIFY_BIN="<skills-root>/archify-pinocc/bin/archify.mjs" node "<skills-root>/archify-pr-pinocc/bin/archify-pr.mjs" --review-guide
```

### 方式二：本地克隆

```bash
git clone https://github.com/pinocc/archify-zh-cn.git
```

克隆后，可将 `skills/archify` 与 `skills/archify-pr` 同步或软链接至对应 Agent 的技能目录（如 `~/.claude/skills/`、`~/.agents/skills/` 或 `~/.config/opencode/skills/`），保持两者位于同一父目录下以便 `archify-pr` 调用核心 CLI。

### 快速验证环境

```bash
node skills/archify/bin/archify.mjs doctor
node skills/archify-pr/bin/archify-pr.mjs --help
```

## 中文化范围与运行时不变量

- **已中文化（16 篇核心上游文档 + 本 `README.md`）**：
  - `skills/archify/SKILL.md`
  - `skills/archify/references/*.md`（12 篇）
  - `skills/archify/modules/code-analysis/docs/USAGE.md`
  - `skills/archify-pr/SKILL.md`
  - `skills/archify-pr/references/pr-workflow.md`
- **字节级保留上游原样**：所有可执行代码/脚本、Schema、HTML 模板、JSON、静态资产、许可声明文件、`skills/archify/skill-release.json` 及未列入上述清单的其余内部文档均由 `upstream-lock.json` 通过 SHA-256 锁定。
- **严格保留的运行时不变量**：
  - 目录名、`name`、`license: Apache-2.0`、`metadata.version` 与 `metadata.author`；
  - `skills/archify/references/authoring-defaults.md` 中的 15 个 `## ` 英文二级标题（供 `draft-guide.mjs` 运行时精确匹配）；
  - `[archify explainer: ...]`、`[archify pr: ...]` 方括号规则标记（供正则解析）；
  - 全部跨文件 `#anchor` 锚点（通过 `<a id="..."></a>` 保留）、CLI 命令、参数、Schema 字段与围栏代码块。

完整术语与红线见 [`TRANSLATION-GLOSSARY.md`](./TRANSLATION-GLOSSARY.md)，维护说明见 [`AGENTS.md`](./AGENTS.md)，同步历史见 `SYNC.md`。

## 日常校验与上游同步

```bash
# 检查上游差异并导出待翻译文件
node scripts/sync-upstream.mjs status --export-pending

# 同步静态资产、代码、许可与非核心文档
node scripts/sync-upstream.mjs --apply-static

# 更新上游锁文件
node scripts/sync-upstream.mjs --update-lock

# 严格校验（CI 同款：哈希、frontmatter、围栏、链接锚点、中文覆盖率、doctor 及 10 种图表 guide --draft）
node scripts/check-translation.mjs --strict
```

## 许可证与归属

本仓库中的代码、资产与翻译基于 [`tt-a1i/archify`](https://github.com/tt-a1i/archify) 发布，遵循 **Apache-2.0** 许可证（历史 MIT 授权与第三方组件许可分别保留在各自声明文件中）。

- [`LICENSE`](./LICENSE)（Apache License 2.0 英文原版，具法律效力）
- [`LICENSE-MIT`](./LICENSE-MIT)（历史 MIT 授权）
- [`NOTICE`](./NOTICE)（归属与声明）
- [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)（第三方组件许可）
- [`LICENSE.zh-CN.md`](./LICENSE.zh-CN.md)（非官方简体中文参考说明）
