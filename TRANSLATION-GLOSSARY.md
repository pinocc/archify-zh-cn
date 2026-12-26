# 翻译术语表与运行时不变量规范

本文档定义 `pinocc/archify-zh-cn` 的统一译法与**绝对禁止翻译清单**。所有首次翻译、增量同步与 PR 评审均须严格遵守。

## 一、绝对禁止翻译（运行时硬红线）

1. **目录名与 YAML frontmatter 结构**
   - 技能目录名与 `name` 字段保持原样：`archify`、`archify-pr`。
   - 保留 `license: Apache-2.0`、`metadata.version`、`metadata.author` 等全部 frontmatter 键名与固定值。
   - 上游 `archify` 与 `archify-pr` 均**不含** `disable-model-invocation`，不得擅自添加。
   - `description` 翻译为简体中文，长度不得超过 `1024` 字符，且保留必要的触发词示例（如 `做成一页, 用页面讲`、`[archify explainer: on-demand]`、`[archify explainer: proactive]`）。
2. **`skills/archify/references/authoring-defaults.md` 的 15 个二级标题（严禁翻译）**
   - 运行时脚本 `skills/archify/bin/cli/draft-guide.mjs` 会按 `/^## /m` 精确匹配小写英文标题，一旦翻译将直接导致 `guide --draft <type>` 崩溃。以下 15 个标题必须**逐字符原样保留**：
     - `## First draft checks`
     - `## Architecture`
     - `## Composition and meaning`
     - `## Evidence and schema`
     - `## Presentation and modes`
     - `## ERD`
     - `## Workflow`
     - `## Sequence`
     - `## Dataflow`
     - `## Lifecycle`
     - `## Class`
     - `## Tree`
     - `## Timeline`
     - `## Waterfall`
     - `## Layout and routing`
3. **规则指令方括号标记（正则解析，严禁翻译）**
   - `[archify explainer: on-demand]`、`[archify explainer: proactive]`、`[archify explainer: always-on]`、`[archify explainer: <mode>]`
   - `[archify pr: ask]`、`[archify pr: on-demand]`、`[archify pr: proactive]`、`[archify pr: ask, target=comment]`
4. **跨文件 `#anchor` 锚点**
   - 凡被 `SKILL.md`、`references/*.md`、`USAGE.md` 或 `bin/*.mjs` 引用的英文锚点（例如 `#node-icons`、`#workflow-viewport-repair`、`#architecture-diagnosis-offer`、`#agent-entry-and-investigation`、`#personal-rule-discovery` 等），须在对应中文标题正上方保留 `<a id="<anchor>"></a>`，确保链接与运行时指引零断链。
5. **CLI 命令、参数、Schema 字段、枚举值与代码块**
   - 全部命令与路径：`node bin/archify.mjs ...`、`node <archify-pr-root>/bin/archify-pr.mjs ...`、`node scripts/check-update.mjs ...`、`--repo-root`、`--json`、`--out-dir`、`--platform gitlab`、`--global-rules`、`--snooze`、`--ignore`、`--no-update-notice`、`ARCHIFY_UPDATE_NOTICE_DISABLED=1`、`ARCHIFY_UPDATE_CHECK_DISABLED=1`。
   - 图表类型与模式标识：`architecture`、`workflow`、`sequence`、`dataflow`、`lifecycle`、`erd`、`class`、`tree`、`timeline`、`waterfall`、`explainer`、`offer`、`ask`、`on-demand`、`proactive`、`always-on`、`body`、`comment`。
   - JSON Schema 字段名与回执字段：`layout`、`sublabel`、`cards`、`detail`、`qualityProfile`、`componentType`、`nodeIcon`、`changeStatus`、`emphasis`、`legendMode`、`legendEntry`、`sourceReferences`、`meta.output`、`meta.legend`、`delivery/concurrent-attempt`、`visualReviewRecommendation`、`layoutReviewRecommendation`、`codeAnalysisOffer`、`update.noticeRequired`、`update.eventKey`、`materiality.shouldOffer` 等。
   - 全部围栏代码块内容原样保留，确保代码围栏成对闭合。
6. **严禁修改的非翻译文件**
   - `LICENSE`、`LICENSE-MIT`、`NOTICE`、`THIRD_PARTY_NOTICES.md`、`skills/archify/skill-release.json` 及全部 730+ 个代码/脚本/Schema/HTML/JSON/资产文件。
   - 上述 16 个核心文档之外的其余内部模块 `README.md`、`renderers/*/README.md`、`code-analysis/test/fixtures/**`（全部由 `upstream-lock.json` 的 SHA-256 锁定）。

## 二、统一术语对照表

| 英文原词 | 推荐简体中文译法 | 备注 |
| --- | --- | --- |
| Explainer | 图文详解页（Explainer） | 触发词保留原文示例 |
| Story | 引导式演示（Story） | |
| Viewer | 交互查看器（Viewer） | |
| Code Analysis | 代码分析（Code Analysis） | |
| Architecture Diagnosis | 架构诊断 | |
| draft | 起草（draft） | 命令名 `draft` 保留 |
| finalize | 定稿验证（finalize） | 命令名 `finalize` 保留 |
| deliver | 交付（deliver） | 命令名 `deliver` 保留 |
| receipt | 回执 | |
| candidate | 候选草稿 | 文件名 `candidate.json` / `candidate.archify.md` 保留 |
| preflight | 前置检查（preflight） | 命令名 `preflight` 保留 |
| materiality | 实质性变更判定 | 字段名 `materiality` 保留 |
| Camo-safe | 兼容 GitHub Camo 代理 | |
| perceptual review | 视觉感知审查 | |
| evidence book | 证据手册（`EVIDENCE.md`） | |
| compact graph | 紧凑图 | |
| extracted inventory | 提取清单 | |
| quality profile | 质量档位 | 字段 `qualityProfile` 保留 |
| guard / failure path | 守卫 / 失败路径 | |
| crossover | 交叉连线 | |
| viewport overflow | 视口溢出 | |
| sidecar | 伴随文件 / sidecar | |
| atomic output | 原子输出 | |
| provenance | 溯源信息 | |
| invariant | 不变量 | |

## 三、译风与质量准则

1. **自然、准确、可执行**：以中文工程师顺畅阅读、模型零歧义执行为准，拒绝逐字直译。
2. **不缩水、不脑补**：完整保留每一个步骤、门槛条件、修复上限、异常代码和禁止事项，绝不省略长文档章节。
3. **保留结构与链接**：Markdown 标题层级、列表结构、表格列数、相对链接目标地址和强调格式须与原文严格对应。
4. **中英文混排间距**：中文与英文/数字/行内代码之间保留一个半角空格，中文正文使用全角标点，代码与参数内保持半角。
