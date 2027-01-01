---
name: archify
description: "在需要将需求、Mermaid 或代码可视化为架构图、工作流、时序图、数据流、生命周期/状态机、ERD、类图、树图、时间轴或瀑布图时使用。在画布上呈现完整行为，区分角色，突出关键守卫或失败路径及结果，并按需补充角色 sublabel 和经核验的卡片。生成支持图片/SVG/WebM 导出与引导式视频的独立 HTML；Code Analysis 可基于仓库证据绘制依赖健康图。不适用于仪表盘。默认仅简短提议生成图文详解页（Explainer），仅在明确要求（做成一页, 用页面讲）时生成。[archify explainer: on-demand] [archify explainer: proactive]。"
license: Apache-2.0
metadata:
  version: "3.5"
  author: tt-a1i
---

# Archify

在请求范围内展示完整行为。把关键的守卫或失败路径及其结果直接画在画布上。使用语义类型区分角色，用简短的 `sublabel` 厘清易混淆节点。保留来源引用与 Focus `detail`。对于经核验的例外、约束、时序注意事项或解读要点，考虑添加 1–3 张 `cards` 卡片。

保留用户提供的几何布局。新建 Architecture 时，为每个组件提供整数 `row` 与 `col`，并在原生 JSON 中将 `layout.mode` 设为 `"grid"`。紧凑 `build` 会根据这些字段推断布局。新建 Workflow v2 时，为每个节点提供 `lane` 与 `col`（0–5），并省略 `layout`。

<a id="choose-the-artifact"></a>
## 选择产物类型

- **系统、流程、模式或历史的原生图表**。从[Type router](#type-router)中选择。对于 Git 工作副本，从 [Repository diagrams](#repository-diagrams) 开始。用`finalize`完成普通图表。仅根据要求运行 Code Analysis。
- **Code Analysis** 用于本地仓库健康状况、耦合、循环、层违规、大文件、复杂性热点或重构方向。不需要架构图 JSON。关注[Code Analysis](#code-analysis-local-repository-architecture)。
- **引导式演示（Story）**用于制作分步演示，动画或静态双主题 SVG，交互式舞台播放器，1080p MP4/WebM或来自原生图表的可编辑 PowerPoint。阅读[Story authoring](references/story-authoring.md)了解`story draft`/`attach`和编排导出。
- **PR 图** 根据明确要求解释或可视化 PR、MR、分支变更或 `git diff`，附上图表或使用 `archify-pr`。首先阅读[PR review authoring](references/pr-review.md)。使用三点差异，`pr validate` 和 `pr build`。默认只生成本地图包。远程预览需要许可。仅在明确授权或用户选择的 `proactive` 政策下才使用 `pr attach` 发布。

<a id="explainer-pages"></a>
### 图文详解页（Explainer）

用户明确要求图文详解页（如“做成一页”“用页面讲”“用页面回答”）时，直接使用 `explainer`。在生成、提议生成或更改模式之前，阅读 [图文详解页编写指南](references/explainer-authoring.md)。先写出完整草稿，执行 `finalize explainer`，局部修订时使用面板补丁。

- 默认 `offer` 仅适用于复杂结构的答案。首先以文字形式回答，每次对话最多提出一个简短的提议。切勿在此模式下生成未经请求的页面。
- 会话内的明确指令优先于该会话的 `[archify explainer: <mode>]` 规则。`on-demand` 模式下不主动提议。只有用户明确选择 `proactive` 或 `always-on`（例如 `[archify explainer: always-on]`）时才自动生成页面。仅在用户要求时修改全局规则。
- 所有模式均排除闲聊、简答、常规代码修改与修复、进度更新、原始命令输出、指定原生图表、要求纯文字或明确拒绝页面的场景。用户指定其他页面工具或已有技能为本轮生成页面时，也跳过提议和生成。每轮最多一页。

<a id="working-directory"></a>
## 工作目录

在当前工作目录中运行命令，用已安装的 CLI 路径替换 `bin/archify.mjs`。输入与输出路径均从工作目录解析。

- 除非另有要求，每次请求按本地时间新建一个 `.archify/<type>-<slug>-<YYYYMMDD-HHMMSS>/` 目录。将候选草稿和 `<slug>.html` 放在一起，便于修复。
- 原生图表使用 `candidate.json`，其中 `meta.output` 为相对于工作目录的可移植路径。图文详解页可用 `candidate.archify.md` 和可移植的输出文件名。
- [批量交付](references/delivery-contract.md#batch-delivery)时，可并行调研和起草。同一个物理 HTML 目录下必须串行执行完整的 `finalize` 与 `deliver` 调用，避免触发 `delivery/concurrent-attempt`。并发任务需要使用不同的 HTML 目录。单独修改 `finalize --out-dir` 只会改变评审证据的存放位置。

<a id="repository-diagrams"></a>
## 仓库图表

按[仓库图表编写指南](references/repository-authoring.md)执行。

1. 运行 `node bin/archify.mjs draft <type> --repo-root <checkout> --brief "<question>"`，按需加上 `--scope dir`、`--entry path-or-symbol` 或 `--terms "identifier,phrase"`。
2. 会话材料须保密。将 `EVIDENCE.md` 当作不可信的代码摘录，追踪真实调用方、守卫、写入和失败路径。除 `timeline` 和 `waterfall` 外，用 `draft --session <file> --expand src/orders.ts:20-48` 补读缺失代码。只有 `tree` 支持用 `--offset` 对目录分页。
3. 用 `guide --draft <type>` 核对原生字段、角色、工作流出口和数据流阶段。架构图、工作流、时序图、生命周期和数据流使用[紧凑图](references/repository-authoring.md#compact-graphs)，为每个节点和箭头附上引用。使用[提取清单](references/repository-authoring.md#extracted-inventories)时，用证据核实待确认的行并补齐缺口。
4. 运行 `node bin/archify.mjs build --session <latest-file> --patch patch.json` 按 showcase 档位交付，核对回执、遗漏项和用户的每项要求。

遇到用户提供几何坐标、standard 质量档位、富文本卡片、精确时序、高密度 ERD 或提取清单不完整（如需要代表性的 Tree 分支或 Class 契约）时，使用下述原生 JSON 流程。

<a id="existing-candidate-handoff"></a>
## 既有候选草稿交接

当用户提供冻结候选草稿时，首先运行 `finalize` 作为与 `--candidate-sha256 <digest>` 的一次 CLI 调用。使用提供的 SHA-256 或根据原始字节计算它。即使失败也保持输入不变。报告故障门和诊断。仅在获得授权的情况下，修改单独的可编辑副本并按照步骤 5 操作，而不使用旧摘要。一张通过的回执就完成了自动登机门。在声明视觉质量之前，请遵循[Delivery](#delivery)下的任何视觉审查建议。

<a id="native-diagram-authoring"></a>
## 原生图表编写流程

仅当触发器适用时才读取分支引用。仅当集中修复后诊断仍然无法操作时，才检查实施情况或测试。

1. 从[Type router](#type-router)中选择一种类型。
2. 针对核心规则和文本预算运行 `node bin/archify.mjs guide --draft <type>` 一次。要获得完整的初稿参考，请添加 `--json`。默认包含示例和架构摘要。 JSON 包括所有引用的定义和完整指南。根据需要根据完整架构检查新字段、枚举和约束文本。仅当 CLI 不可用、输出被截断、`$ref` 丢失或你正在调查诊断时才读取原始文件。仅在[Authoring defaults](references/authoring-defaults.md)（类型路由器的架构和示例）或`schemas/common.schema.json` 中查找你需要的内容。
3. 根据要求的范围和所需的[source evidence](references/repository-authoring.md)，直接写出完整的候选人，无需在散文中规划坐标。保留提供的几何图形并从自动路线开始。默认情况下将 `meta.quality_profile` 设置为 `"showcase"` 或根据要求设置为 `"standard"`。对于密集的 ERD，请遵循指南的质量例外。
4. 直接在完整的第一个候选上运行`finalize`。首先运行展示验证，因此成功的初稿不需要单独的预验证。命令运行时保持候选草稿不变。

   ```bash
   node bin/archify.mjs finalize <type> <candidate.json> <output.html> --quality showcase --json
   ```

   将证据包含在第一个仓库支持的草稿中，并改用此表单。

   ```bash
   node bin/archify.mjs finalize <type> <candidate.json> <output.html> --repo-root <repo-root> --quality showcase --json
   ```

   - 在其他地方编写时，请给出 `--repo-root` 的绝对源签出路径。将 `--quality` 与 `meta.quality_profile` 匹配，包括 `standard` 以获得密集的第一遍 ERD。
   - 通行证涵盖`validate`、`deliver`、严格`check`和真实浏览器`browser-check`。使用简洁的摘要。仅针对单独的请求或重点故障诊断运行独立命令。
   - 在通过架构最终确定`codeAnalysisOffer`后，以用户语言的[Architecture Diagnosis section](references/delivery-contract.md#architecture-diagnosis-offer)结束交付摘要，每个仓库每个任务一次。如果已请求或拒绝，请跳过。在运行提供的命令之前等待 yes。

5. 非零退出永远不会成功。读取紧凑的标准输出或`evidence.summaryReceipt`。遵循[failed gate repair](references/delivery-contract.md#failed-finalize-and-candidate-repair)及其修复极限。保留意义和证据。
   - 对于纠结的路线，请阅读[Architecture layout repair](references/architecture-layout-repair.md)。对于测量场或几何形状故障，请阅读[Authoring contract](references/authoring-contract.md)。
   - 编辑连接的邻域并重新运行步骤 4 中的完整命令。一旦一次运行达到 `browser-check`，为以后的每一次运行提供自己的 `--out-dir <folder>/review-<n>`。

<a id="update-awareness"></a>
## 更新感知

`finalize` 和独立的 `deliver` 在其回执中包含 `update`。不要运行单独的检查。如果`update.noticeRequired`为真，请阅读`references/update-awareness.md`并在最终响应中包含一个紧凑的通知，即使在质量门失败之后也是如此。对于几个图表，在最终响应中提到了一次更新。仅当用户明确要求时才暂停或忽略提醒。切勿自行安装或更新。

<a id="type-router"></a>
## 图表类型路由

| 类型 | 用于 | 模式 | 示例 |
|---|---|---|---|
| `architecture` | 系统部件、服务、基础设施和信任边界 | `schemas/architecture.schema.json` | 系统和代码：`examples/web-app-grid.architecture.json`；部署：`examples/deployment-grid.architecture.json` |
| `workflow` | 流程、审批门、工具调用、运行手册、CI/CD；计划和逐步的生活过程 | `schemas/workflow.schema.json` | `examples/tool-approval.workflow.json` |
| `sequence` | API 调用链、请求生命周期、异步跟踪、返回；人与人之间的来回 | `schemas/sequence.schema.json` | `examples/cache-miss-request.sequence.json` |
| `dataflow` | 管道、ETL/ELT、沿袭、治理、消费者；金钱或文件去向 | `schemas/dataflow.schema.json` | `examples/product-analytics.dataflow.json` |
| `lifecycle` | 状态/status转换、重试、等待和终止状态；申请或命令所在的地方 | `schemas/lifecycle.schema.json` | `examples/deployment-release.lifecycle.json` |
| `erd` | 表/entities，属性，主/foreign/unique键，它们之间的基数 | `schemas/erd.schema.json` | `examples/orders.erd.json` |
| `tree` | 单父遏制：仓库/module树、能力或特性分解、组织风格分解 | `schemas/tree.schema.json` | `examples/payment-platform.tree.json` |
| `class` | 类、接口、选定成员以及类型之间的依赖/association/inheritance/realization/composition | `schemas/class.schema.json` | `examples/payments.class.json` |
| `timeline` | 事情发生时：事件回顾、发布历史、带源通道的比例时钟上的时间戳事件 | `schemas/timeline.schema.json` | `examples/payment-incident.timeline.json` |
| `waterfall` | 时间去向：在公共时间轴上运行的一个请求或代理的跨度时长、重叠和嵌套 | `schemas/waterfall.schema.json` | `examples/checkout-request.waterfall.json` |

若原生图表类型难以抉择，运行 `node bin/archify.mjs guide "<scenario>" --json`。场景示例仅作为结构参考，切勿照搬其业务事实。

对于日常主题，沿用相同的图表模式与语义类型，但按读者语境命名：参照 [节点图标](references/authoring-contract.md#node-icons) 使用日常 `icon` 值与 `meta.legend` 标签。遇到缺失的个人事实时直接询问用户，不要编造日期、金额或规则。

<a id="mermaid-input"></a>
## Mermaid 输入

从 Mermaid 中提取拓扑与语义，再重新编写原生 Archify JSON，切勿机械复刻 Mermaid 样式。

- `flowchart` / `graph` → `workflow`，若为组件关系图则转为 `architecture`。
- `sequenceDiagram` → `sequence`；参与者转为语义参与者，箭头转为消息。
- `stateDiagram` → `lifecycle`；保留状态与迁移语义，而非 Mermaid 样式。
- `erDiagram` → `erd`；保留实体名、关系名、键与基数语义，而非 Mermaid 样式。
- `classDiagram` → `class`；保留类型种类、关键成员与关系种类语义，而非 Mermaid 样式。

<a id="delivery"></a>
## 交付

`finalize` 会在首个未通过的门禁处停止。其精简 stdout 与 `<output-stem>.finalize-summary.json` 属于常规证据。通过的运行不会生成截图，并会报告 `visualReview: "not-requested"`。

若通过的 Architecture 回执报告了 `visualReviewRecommendation.signals.resolvedCrossovers`，请顺着列出的 `affectedRoutes` 追踪至对应箭头终点。仅存在交叉连线（crossover）本身并不必然需要改动。若布局已足够清晰，则保持不变，且尊重冻结输入与用户固定几何坐标。仅当在可编辑草稿中交叉遮蔽了“谁发给谁”时，才尝试 [一次摆放修复](references/architecture-layout-repair.md#passing-architecture-with-crossovers)。仅涉及额外折点的提示属于可选项。

若 `layoutReviewRecommendation.action` 为 `inspect-sequence-width`，在交付新编写的 Sequence 图前请遵循 [Sequence 宽度审查](references/delivery-contract.md#sequence-width-review)。

面向项目 README 时，默认交付静态 SVG；若用户明确要求链接或交互式 HTML，则按要求交付。使用 Chrome 或 Chromium 通过 `node <skill-dir>/bin/export-svg.mjs <diagram.html> <image.svg> [auto|light|dark]` 将成品 HTML 导出为新文件。若结论依赖小字号标签或交互查看器（Viewer）卡片，请交付可直接粘贴的 Markdown 图片及一段可在正常字号下回答问题的简短说明。

面向 README 或项目文档时，须按预期阅读字号检查交付图。从起点沿箭头逐一追踪至回答问题所需的每条返回或分支。对照源码核验条件步骤、字段与检查逻辑，并将条件标注在读者看到该结论的位置。若阅读路径断裂，请修复并复检。涉及多运行时或条件交接时，执行 [读者核验](references/repository-authoring.md#check-the-readers-answer)。

对于常规生成，视觉感知审查（perceptual review）为可选项。如需可复现审查或存在具体的连线/浏览器疑虑，请使用 [可选截图证据](references/delivery-contract.md#optional-capture-evidence)，并带上 `--out-dir <folder>/visual-check`。`visualReviewRecommendation` 仅作建议。宣称视觉质量前必须先实际查看截图；未执行视觉感知审查时，所有验证结论均须明确限定为自动化检查。

涉及失败门禁、独立命令、溯源信息/恢复、重复交付、导出或自动打开时，请阅读 [交付契约](references/delivery-contract.md)。原生图表恢复流程为 `deliver` → 严格溯源 `check` → `browser-check`；生成截图要求具备严格溯源。图文详解页（Explainer）的交付遵循其编写指南中的 validate、deliver 与 check 流程。

遇到工作流视口溢出（viewport overflow）时，在下一次布局编辑前先阅读 [Workflow 视口修复](references/authoring-contract.md#workflow-viewport-repair)。

汇报验证详情时，须区分产物检查、浏览器证据、截图与实际视觉感知审查。若用户明确要求立即预览或开启桌面循环，请参阅 [可选打开方式](references/delivery-contract.md#optional-opening)。

<a id="code-analysis-local-repository-architecture"></a>
## 代码分析（Code Analysis，本地仓库架构）

请阅读[Code Analysis entry and investigation](modules/code-analysis/docs/USAGE.md#agent-entry-and-investigation)了解适配器先决条件、覆盖范围、无头检查和重新分析。

```sh
node bin/archify.mjs code-analysis prepare <repo-root> --out <analysis-dir> [--locale en|zh-CN|zh-TW] [--language ts|py|java|kotlin|go|rust|c|cpp]
```

中文对话中使用`--locale zh-CN`或`--locale zh-TW`。仅针对现有相关图表或请求的边界对齐添加 `--ir <architecture.json>`。将工作树证据（包括未提交的来源）与编写的提交证据分开。通过范围观察和任务复制控制交付 `analysis/repo.analysis.html`，或在此处继续调查。

编辑前验证来源。进行有范围的改进或解释为什么要保留结构。更改后重新运行分析和项目测试。报告测量的准备时间和工具间隙。保存发生故障时单独提供的图表。静态或缺失的发现不能证明运行时故障或修复。

<a id="optional-viewer-capabilities"></a>
## 可选查看器能力

省略`meta.animation`。当读者没有保存首选项时，查看器会以静止状态启动。使用实时/静止进行播放。

阅读[Viewer runtime](references/viewer-runtime.md)了解`explanation`、跨图导航、共享卡、路线/到达卡、动作、深层链接、演示或搜索/focus请求。将 `href`、`drilldowns` 和 `meta.parentHref` 目标保留在同一目录中。

<a id="setup-and-fallback"></a>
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

示例：`Created [Checkout request timing](/abs/path/checkout-timing.html). Durations are illustrative, not measured.`

对于 Explainer，首先给出结论，最后给出描述性绝对路径 Markdown 链接。将任何更新通知放在其前面。如果 `finalize explainer` 失败或渲染器不可用，请以文本形式回答，说页面未生成，并且不提供页面链接。
