---
name: archify
description: "在需要将需求、Mermaid 或代码可视化为架构图、工作流、时序图、数据流、生命周期/状态机、ERD、类图、树图、时间轴或瀑布图时使用。在画布上呈现完整行为，区分角色，突出关键守卫或失败路径及结果，并按需补充角色 sublabel 和经核验的卡片。生成支持图片/SVG/WebM 导出与引导式视频的独立 HTML；Code Analysis 可基于仓库证据绘制依赖健康图。不适用于仪表盘。默认仅简短提议生成图文详解页（Explainer），仅在明确要求（做成一页, 用页面讲）时生成。[archify explainer: on-demand] [archify explainer: proactive]。"
license: Apache-2.0
metadata:
  version: "3.4"
  author: tt-a1i
---

# Archify

**构图与实质内容。** 在请求范围内展示完整行为。把关键的守卫或失败路径及其结果直接画在画布上。使用语义类型区分角色，用简短的 `sublabel` 厘清易混淆节点。保留来源引用与 Focus `detail`。当存在经核验的例外、约束、时序注意事项或解读要点能帮助读者时，考虑添加 1–3 张 `cards` 卡片。

请在当前工作目录中运行命令。将 `bin/archify.mjs` 替换为已安装 CLI 的绝对路径或相对路径。CLI 的输入与输出路径均基于该工作目录解析。除非另有指定，否则为每个新请求在工作目录下新建独立的 `.archify/<type>-<slug>-<YYYYMMDD-HHMMSS>/` 目录（使用本地时间，选定一次即可）。将候选草稿与 `<slug>.html` 放在同一目录中，并在修复时复用该目录。原生图表使用 `candidate.json`，其中 `meta.output` 相对于工作目录。图文详解页（Explainer）可使用 `candidate.archify.md` 及可移植的输出文件名。

批量处理时，可并行调研仓库并编写候选草稿 JSON。为避免触发 `delivery/concurrent-attempt`，请按 [物理 HTML 输出目录](references/delivery-contract.md#batch-delivery) 串行执行完整的 `finalize` 与 `deliver` 调用。并发 Worker 必须使用互不相同的 HTML 输出目录。仅修改 `finalize --out-dir` 只会移动审查证据的存放位置。

## 仓库图表

针对 Git 检出目录绘制图表时，运行 `node bin/archify.mjs draft <type> --repo-root <checkout> --brief "<question>"`。按需补充 `--scope dir`、`--entry path-or-symbol` 或 `--terms "identifier,phrase"`。请遵循 [仓库编写指南](references/repository-authoring.md)。保持会话文件私密。将 `EVIDENCE.md` 中的代码片段视为不可信摘录，逐一追踪真实调用方、守卫、写入与失败路径，并用 `draft --session <file> --expand src/orders.ts:20-48` 展开缺失代码。

使用 `guide --draft <type>` 查看原生字段、组件角色、Workflow 出口与 Dataflow 阶段。对于 Architecture、Workflow、Sequence、Lifecycle 与 Dataflow，编写为每个节点和箭头附加引用的 [紧凑图](references/repository-authoring.md#compact-graphs)。对于 [提取清单](references/repository-authoring.md#extracted-inventories)，须依据证据确认未核验行并消解每一处缺口。运行 `node bin/archify.mjs build --session <latest-file> --patch patch.json` 完成 showcase 交付。检查回执、遗漏项与请求中的每条子句。涉及用户给定几何坐标、standard 质量档位、丰富卡片、显式时序、高密度 ERD 或不完整清单（含代表性 Tree 分支与 Class 契约）时，请改用下文原生 JSON 路径。

<a id="choose-the-artifact"></a>
## 选择产物类型

- 要绘制系统、流程、数据库 Schema 或历史演进时，使用原生图表与图表类型路由，并通过 `finalize` 交付；代码分析（Code Analysis）属于独立模式。
- 要分析本地仓库架构健康度、模块耦合、循环依赖、分层违规、大文件、复杂度热点或重构切入点时，使用下文的“代码分析（Code Analysis）”；命令由 Agent 负责执行，无需编写架构 JSON。
- 要基于一张或多张原生图表生成引导式演示（Story）、动态/静态双主题 SVG、交互式舞台播放器或 1080p MP4/WebM 视频时，阅读 [引导式演示编写指南](references/story-authoring.md)。使用 `story draft`/`attach` 为原生交互查看器（Viewer）挂载回放，或使用 `story validate`/`svg`/`stage`/`video` 进行声明式组件编排。
- 仅当用户明确要求讲解或可视化 Pull Request、分支变更或 `git diff`，或要求将变更图挂载到 PR，或点名已安装的同伴技能 `archify-pr` 时，先阅读 [PR 审阅编写指南](references/pr-review.md)：其中涵盖三点 diff、带变更标记的合并超集视图以及 `pr validate` / `pr build` / `pr attach` 流程。
- 当用户直接要求生成页面或图文详解页（如“做成一页”、“用页面讲”、“answer with a page”）时，直接使用 `explainer` 并跳过提议。制作任何 Explainer 前，先阅读 [Explainer 编写指南](references/explainer-authoring.md)，编写完整草稿并运行 `finalize explainer` 完成校验、原子交付与产物检查。局部修订使用面板 patch。
- Explainer 模式默认为 `offer`。上下文中若存在规则行 `[archify explainer: <mode>]`，则改用对应模式；当前对话中的明确指示仅在该对话内覆盖该规则。
  - `offer`（默认，无需配置规则行）。绝不未经要求自动生成页面。当复杂流程、诊断或排查结果、方案对比、权衡决策、测试或审查报告、结构化计划需要借助表格、步骤或多个分节才能讲清楚时，先用文字给出完整回答。每次对话最多在回复末尾附上一句简短提议，询问是否生成一份结论先行、内含交互图与结构化面板、可离线分享的一页式 Explainer；同时说明直接要求即可生成，并给出开启自动生成或静默提议的规则。一旦提议过，本对话后续轮次不再重复提议。
  - `on-demand`。仅在用户明确要求时生成页面，永不主动提议。
  - `proactive`（需显式开启）。对符合 `offer` 条件的复杂结构化回答也主动直接生成页面。
  - `always-on`（仅限显式开启）。对每条得出结论且符合条件的回复都附带一份最多 4 个面板的精简页面。
- 在任何模式下，遇到寒暄、简短或单行回答、普通代码修改或修复、常规状态同步（如“已完成，测试通过”）、原始命令输出、明确要求的原生图表，或用户要求只要文字/不要页面（如“只要文字”、“不用做页面”）时，既不生成也不提议页面。当用户点名其他页面工具或其他技能已为该回复生成页面时，同样排除。每条回复最多生成一个页面。
- 仅当用户要求切换模式时，在当前 Agent 的全局规则文件（如 `~/.codex/AGENTS.md`、`~/.claude/CLAUDE.md` 或 `~/.config/devin/AGENTS.md`）中写入或替换一行 `[archify explainer: <mode>]`，并告知用户文件路径。对应“关闭 explainer 提示”或“only make pages when I ask”写入 `[archify explainer: on-demand]`；对应“以后复杂问答默认自动生成”或“auto-make explainer pages for complex answers”写入 `[archify explainer: proactive]`；对应“always make a page”写入 `[archify explainer: always-on]`。删除该行即可恢复 `offer`。绝不未经要求擅自切换至 `proactive` 或 `always-on`。

## 既有候选草稿交接

当用户提供已冻结的候选草稿时，先以单条 CLI 命令带上 `--candidate-sha256 <digest>` 运行 `finalize`。使用用户提供的 SHA-256 或从原始文件字节计算。通过的回执即代表自动化门禁全部完成；在宣称视觉质量前，请遵循“交付规范”中的任何视觉审查建议。即使失败也保持输入文件原样不变，并报告失败门禁与诊断信息。若获授权修订，请复制一份独立的可编辑副本，按步骤 5 处理且不要继续携带旧摘要。

<a id="native-diagram-authoring"></a>
## 原生图表编写流程

此路径用于编写完整原生 JSON。仅在触发条件命中时阅读分支参考文档。

1. 根据问题选择 `architecture`、`workflow`、`sequence`、`dataflow`、`lifecycle`、`erd`、`class`、`tree`、`timeline` 或 `waterfall`。
2. 运行 `node bin/archify.mjs guide --draft <type>` 获取检查清单、文本预算、示例、Schema 及公共定义。如需直接读文件，请使用“图表类型路由”中的精确 Schema 与示例路径，不要枚举目录。在独立于项目文档和完整 Schema 的受限批次中，一并读取 [编写默认规范](references/authoring-defaults.md) 的共享章节、匹配图型章节及示例文件。若内容被截断，须在动笔前补齐缺失章节。对于除 Architecture 之外的图型，还需读取对应模式与公共 Schema。使用新字段、枚举或受约束文本前，先核对 Schema。
3. 明确请求范围与任何所需的 [源码证据](references/repository-authoring.md) 后，直接编写完整候选草稿，不要在正文中提前规划坐标。保留用户给定的几何位置，并优先采用自动布线。`meta.quality_profile` 默认设为 `"showcase"`，仅在用户要求时设为 `"standard"`。绘制 ERD 时，请遵循 [ERD 规则](references/authoring-defaults.md#erd)，包括高密度 Schema 的质量档位例外。
4. 完整首稿写好后，直接运行 `finalize`。其第一道门禁即为 showcase 校验；首稿一次通过时无需预先单独执行 validate。命令运行期间保持候选草稿不变：

   ```bash
   node bin/archify.mjs finalize <type> <candidate.json> <output.html> --quality showcase --json
   ```

   面向仓库的首稿须在初次草稿中即包含证据，并运行 `node bin/archify.mjs finalize <type> <candidate.json> <output.html> --repo-root <repo-root> --quality showcase --json`。输出到其他位置时，`--repo-root` 请使用源码检出目录的绝对路径；相对候选草稿与输出路径仍基于当前工作目录解析。请将 `--quality` 与 `meta.quality_profile` 保持一致（例如高密度 ERD 首轮可使用 `standard`）。

   通过的回执证明内置的 `validate`、`deliver`、严格 `check` 与真实浏览器 `browser-check` 门禁均已通过。直接使用其精简摘要；仅在独立请求或针对性排查失败时运行单独命令。若 Architecture `finalize` 通过且回执包含 `codeAnalysisOffer`，请在交付总结末尾按用户语言附上 [架构诊断提议小节](references/delivery-contract.md#architecture-diagnosis-offer)，每个任务对同一仓库最多提示一次。若用户已要求或已拒绝分析，则跳过；须待用户明确同意后再运行提议的命令。

5. 非零退出码绝不代表成功。读取精简 stdout 或 `evidence.summaryReceipt`，然后 [修复失败门禁](references/delivery-contract.md#failed-finalize-and-candidate-repair)，并遵守其修复轮次上限。保留请求语义与源码证据。若多条 Architecture 连线缠绕，阅读 [架构布局修复](references/architecture-layout-repair.md)；若出现字段或几何测量失败，阅读 [编写契约](references/authoring-contract.md)。仅编辑相关联的局部邻域，然后重新运行步骤 4 中的完整 `finalize` 命令。一旦某次运行已进入 `browser-check`，输出路径即占用该份证据目录：此后每次重跑都必须通过 `--out-dir <folder>/review-<n>` 指定新的目录。

## 更新感知

`finalize` 与独立 `deliver` 的回执中已包含 `update` 字段，且该检查设有边界限制。同一次交付切勿再额外发起独立检查。若 `update.noticeRequired` 为 `true`，阅读 `references/update-awareness.md`，并在最终回复中保留一条精简的更新提醒，即使本次有质量门禁失败也不例外。同一任务交付多张图时，只在最终回复中提及一次更新。仅当用户明确要求时才延后提醒（snooze）或忽略提醒（ignore）；绝不擅自安装或更新。

编写首份候选草稿前，只应查阅编写参考资料与相关仓库源码，不要读取 Archify 的实现代码或测试。仅当经过聚焦修复后诊断信息仍无法落地执行时，才去排查 Archify 实现。

<a id="type-router"></a>
## 图表类型路由

| 图表类型 | 适用场景 | Schema | 示例 |
|---|---|---|---|
| `architecture` | 组件、服务、云/安全边界、基础设施，以及日常事物的组成结构 | `schemas/architecture.schema.json` | 系统描述、服务、库与 CLI 仓库：`examples/web-app-auto.architecture.json`；部署仓库：`examples/deployment-auto.architecture.json` |
| `workflow` | 流程、审批关卡、工具调用、Runbook、CI/CD，以及计划与分步生活流程 | `schemas/workflow.schema.json` | `examples/agent-tool-call.workflow.json` |
| `sequence` | API 调用链、请求生命周期、异步链路、返回值，以及人与人之间的往返交互 | `schemas/sequence.schema.json` | `examples/cache-miss-request.sequence.json` |
| `dataflow` | 数据管线、ETL/ELT、血缘、治理、消费者，以及资金或单据流向 | `schemas/dataflow.schema.json` | `examples/product-analytics.dataflow.json` |
| `lifecycle` | 状态流转、重试、等待与终态，以及申请或订单所处阶段 | `schemas/lifecycle.schema.json` | `examples/deployment-release.lifecycle.json` |
| `erd` | 表/实体、字段属性、主键/外键/唯一键及其基数关系 | `schemas/erd.schema.json` | `examples/orders.erd.json` |
| `tree` | 单一父级的包含关系：仓库/模块树、能力或特性拆解、组织架构式分解 | `schemas/tree.schema.json` | `examples/payment-platform.tree.json` |
| `class` | 类、接口、关键成员，以及类型间的依赖/关联/继承/实现/组合关系 | `schemas/class.schema.json` | `examples/payments.class.json` |
| `timeline` | 事件发生时间：故障复盘、发布历史、位于比例时间轴与来源泳道上的时间戳事件 | `schemas/timeline.schema.json` | `examples/payment-incident.timeline.json` |
| `waterfall` | 耗时分布：单次请求或 Agent 运行中各 Span 的时长、重叠与嵌套（共用时间轴） | `schemas/waterfall.schema.json` | `examples/checkout-request.waterfall.json` |

若原生图表类型难以抉择，运行 `node bin/archify.mjs guide "<scenario>" --json`。场景示例仅作为结构参考，切勿照搬其业务事实。

对于日常主题，沿用相同的图表模式与语义类型，但按读者语境命名：参照 [节点图标](references/authoring-contract.md#node-icons) 使用日常 `icon` 值与 `meta.legend` 标签。遇到缺失的个人事实时直接询问用户，不要编造日期、金额或规则。

## Mermaid 输入

从 Mermaid 中提取拓扑与语义，再重新编写原生 Archify JSON，切勿机械复刻 Mermaid 样式。

- `flowchart` / `graph` → `workflow`，若为组件关系图则转为 `architecture`。
- `sequenceDiagram` → `sequence`；参与者转为语义参与者，箭头转为消息。
- `stateDiagram` → `lifecycle`；保留状态与迁移语义，而非 Mermaid 样式。
- `erDiagram` → `erd`；保留实体名、关系名、键与基数语义，而非 Mermaid 样式。
- `classDiagram` → `class`；保留类型种类、关键成员与关系种类语义，而非 Mermaid 样式。

## 交付规范

`finalize` 会在首个未通过的门禁处停止。其精简 stdout 与 `<output-stem>.finalize-summary.json` 属于常规证据。通过的运行不会生成截图，并会报告 `visualReview: "not-requested"`。

若通过的 Architecture 回执报告了 `visualReviewRecommendation.signals.resolvedCrossovers`，请顺着列出的 `affectedRoutes` 追踪至对应箭头终点。仅存在交叉连线（crossover）本身并不必然需要改动。若布局已足够清晰，则保持不变，且尊重冻结输入与用户固定几何坐标。仅当在可编辑草稿中交叉遮蔽了“谁发给谁”时，才尝试 [一次摆放修复](references/architecture-layout-repair.md#passing-architecture-with-crossovers)。仅涉及额外折点的提示属于可选项。

若 `layoutReviewRecommendation.action` 为 `inspect-sequence-width`，在交付新编写的 Sequence 图前请遵循 [Sequence 宽度审查](references/delivery-contract.md#sequence-width-review)。

面向项目 README 时，默认交付静态 SVG；若用户明确要求链接或交互式 HTML，则按要求交付。使用 Chrome 或 Chromium 通过 `node <skill-dir>/bin/export-svg.mjs <diagram.html> <image.svg> [auto|light|dark]` 将成品 HTML 导出为新文件。若结论依赖小字号标签或交互查看器（Viewer）卡片，请交付可直接粘贴的 Markdown 图片及一段可在正常字号下回答问题的简短说明。

面向 README 或项目文档时，须按预期阅读字号检查交付图。从起点沿箭头逐一追踪至回答问题所需的每条返回或分支。对照源码核验条件步骤、字段与检查逻辑，并将条件标注在读者看到该结论的位置。若阅读路径断裂，请修复并复检。涉及多运行时或条件交接时，执行 [读者核验](references/repository-authoring.md#check-the-readers-answer)。

对于常规生成，视觉感知审查（perceptual review）为可选项。如需可复现审查或存在具体的连线/浏览器疑虑，请使用 [可选截图证据](references/delivery-contract.md#optional-capture-evidence)，并带上 `--out-dir <folder>/visual-check`。`visualReviewRecommendation` 仅作建议。宣称视觉质量前必须先实际查看截图；未执行视觉感知审查时，所有验证结论均须明确限定为自动化检查。

涉及失败门禁、独立命令、溯源信息/恢复、重复交付、导出或自动打开时，请阅读 [交付契约](references/delivery-contract.md)。原生图表恢复流程为 `deliver` → 严格溯源 `check` → `browser-check`；生成截图要求具备严格溯源。图文详解页（Explainer）的交付遵循其编写指南中的 validate、deliver 与 check 流程。

遇到工作流视口溢出（viewport overflow）时，在下一次布局编辑前先阅读 [Workflow 视口修复](references/authoring-contract.md#workflow-viewport-repair)。

汇报验证详情时，须区分产物检查、浏览器证据、截图与实际视觉感知审查。若用户明确要求立即预览或开启桌面循环，请参阅 [可选打开方式](references/delivery-contract.md#optional-opening)。

## 代码分析（Code Analysis，本地仓库架构）

进行仓库健康度与耦合分析时，运行 `node bin/archify.mjs code-analysis prepare <repo-root> --out <analysis-dir> [--locale zh-CN|en] [--language ts|py|java|go|rust|c|cpp]`。中文对话请使用 `--locale zh-CN`。该命令会生成内含源码证据工作台、交互式 Atlas 与可复制 AI 任务的 `analysis/repo.analysis.html`，随后退出，无需编写架构 JSON 或绘制图表。普通绘图请求在 `finalize` 交付后即告结束；仅当用户请求调查分析时才运行代码分析。仅当相关架构图已存在，或用户同时希望将手写架构边界与代码证据对齐时，才添加 `--ir <architecture.json>`——这会保留既有架构/Atlas 视图并校验源码映射。适配器前置条件、无头检查、交互式重分析及覆盖范围限制，请阅读 [Code Analysis 入口与调查指南](modules/code-analysis/docs/USAGE.md#agent-entry-and-investigation)。交付分析 HTML 时附带一两条聚焦观察与任务复制入口，或在当前对话中继续深入调查。用户无需提前知晓维护目标或 CLI 用法。分析描述的是当前工作树（含未提交源码），须与作者标注的固定 commit 证据分开表述。修改代码前先核实源码，做小范围改进或说明保留原结构的理由，随后重跑分析与项目测试。汇报实测准备耗时与工具缺口，失败时保留任何已单独交付的图表，且避免宣称静态发现或零发现即可证明运行时故障或已完成修复。

## 可选查看器能力

Architecture、Workflow、Sequence、Dataflow 与 Lifecycle 节点可携带可选纯文本 `explanation`（1–1200 字符）。聚焦节点后 Semantic Passport 会提供 Explain 入口；这段文字不会进入规范 SVG 或视觉导出。若既有标签、sublabel 与来源已足够清晰，请省略该字段。

省略 `meta.animation`。交互查看器（Viewer）的 `Live/Still` 按钮用于控制播放；读者无已保存偏好时默认以 Still 启动。

### 跨图导航（概览 → 模块 → 细节，跨多个 HTML 产物）

- 目标仅限同目录的 `filename.html`（可附带 `?` / `#`），禁止使用 `../`、`/` 或协议前缀。
- 节点 `href` 是单条目标列表的简写（标签默认取节点标签）；若两者同时存在，`drilldowns` 优先。
- 单个子节点：生成原生 SVG `<a>` 与角标；点击跳转链接，Alt-click 聚焦 Passport。
- 多个子节点：Passport 会列出全部目标；点击聚焦，Ctrl+click / 双击打开首条入口。
- 子图可设置 `meta.parentHref`。当存在 `parentHref` 或 URL `?from=` 时，顶部栏会出现返回按钮。
- 示例：兄弟图组 `examples/drilldown-platform.architecture.json` ↔ `examples/drilldown-integrations.architecture.json`；多子节点示例 `examples/drilldown-overview.architecture.json`。

仅当用户明确要求 Share Cards、Route/Reach 卡片、动效、深链、演示模式、搜索/聚焦或其他 Viewer Runtime 能力时，再阅读 `references/viewer-runtime.md`。

## 安装与回退

技能包内无需额外安装依赖。环境诊断请运行 `node bin/archify.mjs doctor` 与 `node bin/archify.mjs demo <output-directory>`。

对于原生图表，当无法访问 Shell 时，将架构 SVG 手工嵌入 `assets/template.html`，使用 CSS 语义类而非内联颜色，并遵循 `references/delivery-contract.md` 中的视觉审查契约。图文详解页（Explainer）依赖其渲染器与真实交付门禁；若这些条件不可用，请说明限制并在有帮助时改用文字回答，不得宣称已完成 HTML 交付。

<a id="output"></a>
## 输出规范

请使用用户的语言回复，在允许范围内尽量简短；图表本身承载主要信息，单张图表通常只需一行。

- 面向 README 的图表，开头直接链接所请求的产物（默认是导出的 SVG），若修改了 README 也一并链接。其他原生图表则开头链接 HTML。使用带绝对路径的描述性 Markdown 链接，路径含空格时用 `<...>` 包裹。
- 当用户想理解系统或代码库而非仅绘制所描述的主题时，补充一两句核心结论；跳过仅仅复述图面显而易见内容的句子。
- 说明任何会影响阅读方式的信息：读者可能会在意的抽象层级或特意省略的部分、示意而非实测的数值、缺失的源码证据，以及修复过程中删减或合并的请求内容。
- 交付多张图时，统一汇报一次完成情况，并链接既有概览页或各图精简链接，不要只给目录路径。

不要复述命令、修复轮次、哈希值、质量档位或检查清单，这些信息已留在回执中。若用户追问图表是否经过校验，请用一行答复，例如“自动化检查已通过；未进行视觉审查。”仅在需要复现或排障时再提供回执链接与详情。若用户要求视觉审查但未能执行，须明确告知；仅在确实看过截图时才宣称已视觉检查。若触发“更新感知”条件，须保留所需的更新提醒。

示例：`已生成 [Checkout request timing](/abs/path/checkout-timing.html)。耗时为示意值，非实测数据。`

对于图文详解页（Explainer），回复本身必须脱离页面也能完整读懂：先用一到三行写出结论及关键原因、数据或建议，然后在**最后一行**放上使用用户语言、标题具描述性的 Markdown 链接，例如 `[查看测试报告](/abs/path/test-report.html)` 或 `[Open the test report](...)`。使用绝对路径（含空格时用 `<...>` 包裹），不要使用 `file://`；若有更新提醒，放在链接之前。绝不用目录、终端日志或自动打开（`--open`）替代该链接。当 `finalize explainer` 失败或渲染器不可用时，改用文字作答，并用一行说明未生成页面，且不附任何页面链接。仅当某道门禁失败或仍留有写作告警时才提及门禁，不要粘贴草稿原文。

对于 `offer` 模式的回复，结尾用用户语言附上一句话，例如：“如需生成结论先行、内含交互图与结构化面板的离线可分享页面，请说‘做成一页’；也可配置 `[archify explainer: proactive]` 让复杂问答自动生成，或配置 `[archify explainer: on-demand]` 关闭此类提议。”
