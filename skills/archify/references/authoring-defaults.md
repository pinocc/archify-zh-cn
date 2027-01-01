<a id="authoring-defaults"></a>
# 编写默认规则

起草时，`node bin/archify.mjs guide --draft <type>` 会汇总核心检查、Schema、对应图型的指南和示例。加上 `--json` 可读取完整的[首稿检查](#first-draft-checks)、从[共享规则](#composition-and-meaning)到[呈现与模式](#presentation-and-modes)的各节、对应图型章节、Schema 和引用定义。仅在获准修改冻结输入时才需要查阅这些内容。

[Architecture](#architecture) · [Workflow](#workflow) · [Sequence](#sequence) · [Dataflow](#dataflow) · [Lifecycle](#lifecycle) · [ERD](#erd) · [Class](#class) · [Tree](#tree) · [Timeline](#timeline) · [Waterfall](#waterfall)

## First draft checks

**构图与实质内容。** 在画布上呈现完整行为，包含清晰的角色分工、关键守卫或失败路径以及最终结果。使用语义化类型，并在支持的模式下填写简短的角色 `sublabel`。若有已验证的例外、约束、时序注意点或解读信息有助于理解，可尝试添加 1–3 张 `cards`。

遵循较窄范围的请求；否则请继续追踪相邻职责，让读者在打开 Focus 前就能解释最终结果。把含义模糊的节点交代清楚，包括 Sequence 参与者以及 Tree 中的文件或模块。按真实职责选择类型，不要一律默认设为 `backend`。把支撑性 `detail` 和引用保留在对应元素上。仅在用户要求时添加 `meta.subtitle`。

- 在系统概览图中，若 1–2 张简短 `cards` 能讲清谁发起连接、重试从何处恢复或什么数据会被持久化，就加以使用。
- 中英文混排时，在中文与 ASCII 标识符之间保留空格（如 `MCP 服务`、`SQLite 落库`、`POST 请求`）。

紧凑图支持原生 `cards`、`activations` 和显式消息时间。提取清单补丁（inventory patch）省略呈现层字段。当自动提取遗漏目标范围，或需要富文本卡片、精确时序、高密度 ERD、有代表性的 Tree 分支及 Class 契约时，请使用完整原生 JSON 并执行 `finalize`。

用读者的语言写出完整的JSON，并包含新的 ID 和标签。显式设置`meta.locale`。对于中文，请选择`zh-CN`或`zh-TW`。裸`zh`没有翻译。在`meta.output`和请求的`meta.quality_profile`（默认`showcase`）中使用可移植的相对`.html`路径。保留提供的几何形状。否则，放置架构的语义宏网格（`layout.mode: "grid"`、`row`/`col`）和工作流程 v2（`lane` + `col`，省略 `layout`），并省略像素位置、大小、间距、端口、路由、标签偏移和画布尺寸，即使存在于示例中也是如此。原生 JSON 中的供应序列 `y`。紧凑图可以根据顺序推断消息时间。除非有要求或需要意义，否则请忽略动画、视觉预设和图例覆盖。

在关闭可选功能的情况下追踪默认行为。按各分支实际读取的输入拆分动作。在画布上展示必需的连接、请求与响应方向以及守卫条件。测试至少一个例外情况，卡片中亦然：是单个输入触发还是所有输入都会触发？限制是按单次调用计算吗？对照绕过标志和其他调用方核验“仅”“始终”等断言。对于流式传输，区分立即发送、缓冲以及最终落库的内容。沿错误处理一路追踪到调用方收到的结果。省略未经验证的附加内容。

对于完整原生仓库图，请填写 `meta.repository`，包含无凭据的 origin URL 和 40 位提交哈希。每个主要元素附加 1–3 条经核验的 `sources`，使用仓库相对 `path` 和 `line` 引用该动作的归属位置。行号须从固定版本的文件中复制，例如 `git show <revision>:<path> | nl -ba`。仅在确认过区间末行时才添加 `end_line`，工具请求的结束行可能超出文件长度。关系上的引用使用相同格式的 `citations`。不要在卡片上放 `sources`。运行 `finalize` 时传入 `--repo-root`。

使用 `guide --draft <type>` 中的示例、类型架构和所有引用的定义。解析相对于 `references/authoring-defaults.md` 的 Markdown 链接。写完完整的候选后直接运行`finalize`。对于[batches](delivery-contract.md#batch-delivery)，并行研究并写入JSON，然后对每个物理HTML输出目录序列化`finalize`和`deliver`。

`guide --draft` 与 `inspect` 中的文本预算是按文本单位估算的参考值。保持标签简短，中文字符按 2 个单位计算。保留动作或守卫本身，把完整条件放进同一元素的 `detail`，并一并引用来源。

## Architecture

对于新架构，为每个组件提供一个不同的从零开始的`row`/`col`对，并在原生 JSON中设置`"layout": {"mode": "grid"}`。如果 A 轮询 B，则 A → B 为“轮询”，B → A 为“状态”。省略 `layout` 时，当每个分量都有整数 `row`/`col` 而没有 `pos` 或 `meta.viewBox` 时，紧凑`build` 选择`"grid"`。使用 **landscape** 纵横比（`cols >= rows`：对于 9–15 组件使用 **4 列 × 3–4 行**，以便1440×900 以 ~100% 比例填充 ~95% 宽度；仅对 ≤3 行的紧凑 ≤9 组件图使用 3 列；切勿将 4 行堆叠到 3 列中或蔓延到5+ 列）。标记主路径`variant: "emphasis"`，并为每个物理数据库使用一个`database`节点（列出`sublabel`或`detail`中的表组）。

- 按域对组件进行空间分组：客户端/entry位于顶部或左侧，核心后端作为中心对齐的子网格，持久性/storage一起位于专用的右侧列/region中，而工作人员/subprocesses位于底部。
- 为每个组件角色选择不同的语义 `icon` 值（`frontend`/`globe`、`lock`/`key`/`security`、`server`/`gateway`/`sync`/`terminal`/`backend`） `doc`/`database`/`cache`、`bot`/`person`/`queue`/`cloud`），因此相同`type`的相邻卡片永远不会重复相同的默认图标。用诚实的语义区分进程/runtime角色`type`（`frontend`用于UI，`security`在auth/guard/token-verification服务上上升，`backend`用于核心服务，`database`用于商店/files，`cloud`用于真正的云服务， `messagebus`用于队列/brokers，`external`用于外部参与者）。当兄弟本地CLI/worker进程共享语义`type`（例如`backend`或`external`）并受益于不同的视觉组颜色时，设置可选`tone`（`"amber"`→`cloud`，`"orange"`→`messagebus`， `"slate"`→`external`）并设置匹配的`meta.legend.entries.<palette>.label`（例如`meta.legend.entries.cloud.label: "CLI workers"`），而不是将它们错误地标记为`type: "cloud"`。
- 在 auth/authorization/conflict-rejection 边缘（401/403/409，令牌/role/sequence防护拒绝）上使用`variant: "security"`，在异步/file-watch/event-push边缘上使用`variant: "dashed"`，以便控制、异步、主(`emphasis`)，并且二次流在视觉上是不同的。
- 当存在真正不同的运行时、存储或进程域时，使用2–3干净、不重叠的矩形`boundaries`（`kind: "region"`或`"security-group"`）。将外部参与者留在外面，除非他们共享真正的隔离或部署所有权，并且仅包装单个组件以实现真正的隔离，例如应用程序沙箱。用区分它的操作或条件标记每个分支。
- 省略像素和间距控制（`pos`、`size`、`origin`、`gapX`、`gapY`、`cellW`、`cellH`、`via`、`labelAt`、`meta.viewBox`、边界`pad`），除非用户提供；引擎计算精确的尺寸、间距和布线。保留所提供的任何书面几何形状。对于手动位置或测量冲突，请参阅[Layout and routing](#layout-and-routing)。
- 当没有所需的侧面约束阻止平行直线时，自动保留相邻请求/reply方向。保留提供的侧销。
- 在完整的系统概述中，端到端跟踪经过验证的路径（当仓库具有许多不同的角色时，通常是10–14组件）。包括伴随入口点，例如 CLI 或缩略图扩展。绘制关键源发现、返回和回读边缘。
- 为区分动作或守卫保留关系标签；将长路径或额外的限定符移至`detail`，这样狭窄的间隙就不会在单词中间分割标识符。
- 对于 RPC/MCP 服务器使用 `backend` 或 `external`。保留 `messagebus` 和 `queue` 图标用于消息传递。保持不同的辅助写入路径、静态资产交付、运行时或 PTY 进程以及进程边界可见。帮手们和他们的主人一起分组。
- 保留`variant: "security"`用于身份验证、授权、外部写入和信任边界的隔离。对于普通的内部数据库读写（例如Service→D1）和RPC调用，在主路径上使用`variant: "emphasis"`并在其他地方省略`variant`。绘制返回和中继箭头（例如云网关→隧道）并显示强制隔离的子流程。

<a id="deployment-ownership"></a>
### 部署归属配置

普通系统概览请省略 `meta.engineering_profile`。仅在用户明确要求生产部署拓扑、归属交接或基于已知事实的严格失败（fail-closed）部署评审时，才启用[工程档位](authoring-contract.md#engineering-profile-default)。

- 设置 `meta.engineering_profile: "deployment-ownership"` 后，为每个非外部组件在 `tag` 中标注归属方，并将其 ID 列入且仅列入一个 `region` 的 `wraps`。
- 至少定义一个私有 `security-group`，每个组须完全位于单个 `region` 内，将每个 `database` 纳入某个组的 `wraps`，并在每一条跨越任一边界的连线 `label` 中写明机制。

<a id="readme-diagrams"></a>
### README 图表

面向 README 的 Architecture 图应按文档栏宽控制布局尺寸。比较两个均通过校验的布局时，按同一栏宽打开两张 SVG 并沿目标路径阅读。更宽的候选方案虽然可能减少一个折点，却会让箭头标签缩得更小；请保留更便于阅读的方案。把相连组件放得足够近，方便一并阅读标签。两个组件之间过长的协议说明可能迫使整张图整体缩小；请把动作或载荷保留在箭头上，将补充说明移至相邻图注，或把分支放在归属方下方。按文档常规宽度上限检查导出图；如果读者必须放大才能追踪主交接路径，请调整排布。

## Composition and meaning

对于 Architecture，除非用户明确要求更窄的机制图、模块图或部署拓扑，否则默认绘制由主用户旅程引导的系统概览。仅当子系统名称与连线仍能保留控制归属、信任与持久化边界、生命周期行为及用户要求的区分点时，才合并协作角色。对于不新增独立路径或边界的可选功能，使用简洁且带来源的注释说明。若刻意收窄范围，请在标题中写明。

让动作和守卫在画布上清晰可辨。在节点或显式关系的纯文本 `detail` 中写明完整断言；读者可以检索它、在 Focus 中打开它，并在 Viewer 导出图片的图下方阅读它。

保留所有要求的职责、关系方向、协议以及会改变行为的条件。在受影响的节点或关系上标出审批、鉴权与状态转换关卡；哪怕卡片写得很详细，也无法单独限定一条画成无条件的箭头。每条断言都须附带源码证据。

边界表达了真正的隔离、所有权或运行时遏制。将真正不同的运行时、存储或进程域分组为 2–3 干净的非重叠矩形，而不是将每个客户端、外部参与者或独立存储包装在自己的盒子中。当一个视图涵盖组件的本地和远程配置时，请省略机器轮廓。将位置放在每个相关节点上，包括可配置节点。机器轮廓适合单个命名部署或单独绘制的部署替代方案。无论哪种情况，盒子和标签都必须就每个组件的运行位置达成一致。

卡片用于解答额外的读者疑问，必需的拓扑结构须保留在图中。节点、连线、来源、卡片或边界没有配额限制。视图数量由请求范围决定。若自绘概览在校验失败后需要重组，请使用[构图修复](authoring-contract.md#composition-repair)。用户提供或已确认的拓扑保持固定。

关系标签承载核心含义。请为其留出清晰空间，保留动作、协议、方向、异步行为或跨边界含义。在模式 Schema 允许省略标签的情况下，仅当两端节点已完全隐含该含义时才可省略；发生碰撞时应通过间距或路由修复。当实测证据报告碰撞时，请参阅[标签修复](authoring-contract.md#label-repair)。

从自动路由和自动端点方位起步。仅在必需的分支、返回路径或用户给定几何信息时固定方位。`via`、`channelX`、`channelY` 和标签坐标仅用于修复实测缺陷。不要为了减少交叉而牺牲可读性或含义。

## Evidence and schema

面向真实仓库时，在排查源码期间遵循[仓库编写规范](repository-authoring.md)。在 `meta.repository` 中固定无凭据的 origin 与 40 位提交哈希，为每个关键语义节点附加经核验的仓库相对 `sources`，为重要箭头附加 `citations`，并在首次 `finalize` 时传入 `--repo-root`。每条引用仅能证明该位置可见的事实；请将关键关系和条件一路追到真实源码，不要把启动阶段引用充当协议或持久化证据。

示例仅用于参考字段形态。除非用户指定，否则使用全新 ID、措辞与布局。遵循本文默认规则，不要照搬可选的 Showcase 字段（`meta.subtitle`、`meta.viewBox`、`meta.column_fit`、`via`、`labelAt`）或示例事实。

对于架构，从包含的架构的顶级规则`components`和`connections`开始。如果绘制边界，请检查`boundaries[].kind`和`wraps`。

在每种模式下，根据指南的架构检查新字段、枚举和约束文本，即使它们出现在示例中也是如此。解析提供的定义中的`$ref`。对于缺少的参考或诊断，请参阅[Schema lookup](authoring-contract.md#schema-lookup)。在保留事实的同时，在卡片上保留更长的证据。

直接编写候选草稿。跳过预先查看 help、doctor、入门模板校验、临时图表和输出路径列表等步骤。

## Presentation and modes

省略 `meta.animation`。当读者没有保存偏好时，Viewer 默认以 Still（静止）模式启动；可通过 Live/Still 按钮控制播放。

根据用户选择或请求/对话内容确定单一主编写语言。设置 `meta.locale`：`en`、`zh-CN`、`zh-TW`、`es`、`ko`、`ar`、`ru`、`th`、`ja` 与 `pt-BR` 会直接选用内置 Viewer 语言包，无需额外配置。其他语言需提供 `meta.translations` 填入可复用 UI 译文，或向读者说明固定 Viewer UI 与 `<html lang>` 将回退为英文。保留精确的产品名、代码、协议、命令、API 和环境名称，仅本地化周围说明。双语场景请参阅[语言一致性](authoring-contract.md#language-consistency)。

经典风格省略 `meta.visual_preset`，仅标题页头省略 `meta.subtitle`，需要真实的自动[图例](authoring-contract.md#legend-contract)时省略 `meta.legend`。显式样式和副标题须由用户明确要求。

在 Architecture 和 Workflow 中，选择最贴近的支持类型，并逐一核对图例标签与该颜色下的所有节点。若默认名称易引起误导，请设置 `meta.legend.entries.<kind>.label` 为共享名称，例如把数据库和临时日志统一命名为“存储”。若标签与泳道已清晰传达区分，可使用 `meta.legend.mode: "hidden"` 隐藏冗余图例。

仅在用户明确要求为真实产品添加品牌徽标时才查询品牌。对于用户提供 URL 的未知徽标，遵循[品牌徽标](brand-marks.md)。决不能让徽标替代语义类型、标签或关系事实。

将必填的 `meta.output` 设为工作目录内可移植的 POSIX 相对 `.html` 路径；原生路径例外请参阅[输出路径契约](delivery-contract.md#output-path-contracts)。

`finalize` 会执行浏览器门禁。请保持整张图在桌面端清晰舒适可读，且零水平溢出。必要时采用有意义的纵向分层和自适应高度页面滚动。6px 投影文字检查是失败下限；在 1440px 宽度下，请争取让普通上下文文字达到约 7.5px 或更大。视口证据未通过时，请参阅[自动化浏览器证据](delivery-contract.md#automated-browser-evidence)。

仅使用图表类型的默认值。当特定于模式的放置或视口问题需要更多详细信息时，请阅读[Mode placement](authoring-contract.md#mode-placement)。

## ERD

围绕中心记录追踪相邻且已验证的关系，范围允许时通常包含 3–5 张相关核心表。在标签中区分显式声明的外键与逻辑引用，将 `fk` 保留给已声明约束。

对于超过 8 张表或 50 个字段的 Schema 优先型 ERD，请先以 `standard` 档位完成全字段草稿；仅在完整布局依然清晰可读时再升级到 `showcase`。

- **列定义。** 在 `entities[].attributes` 中列出所有物理列及其 SQL 类型和源码注释。绝不能用卡片替代数据表列。
- **键角色。** 在 `key` 中列出每个角色（单个角色或数组），连接表列可标注为 `["pk", "fk"]`。每个 `fk` 列还需填写 `references`，例如 `"orders.id"`。
- **业务域。** 排布前先按功能给表分组。为每个域赋予简洁的 `tag`，并为每张带标签的表指定 `row` 和 `col`。每个域须填满网格单元中的一块实心矩形（一行、一列或完整矩形块），可尝试一域一列。绝对定位、L 形和对角线排布会阻止渲染器绘制域背景带，并触发 `erd/domain-not-drawn`。
- **尺寸控制。** 对于自动画布、自动定位与自动路由的网格 ERD，省略 `layout.entityW` 和实体 `width` 以自适应字段宽度。使用固定视口框、固定表位置或手动路由时，请显式指定宽表尺寸。采用自动画布的纵向 ERD 可以垂直滚动，以保证字段清晰可读。

## Workflow

对于工作流 v2，为每个节点指定 `lane` 和 `col` (0..5)，省略 `layout` 并设置 `mainPath`。将每个异常从其触发步骤分支出来。成功发送并不证明已送达。使用 4–6 列并用其动作或防护标记每个边缘。在活动角色中保留正常的验证/auth 检查（对于 IdP 为`backend` 或`external`），严格保留 `type: "security"` 用于`EX` 中的拒绝和失败。

在活动角色的正常路径上保持验证、身份验证、授权、速率限制和策略检查（`backend`内部，`external`对于 IdP）；切勿将普通支票标记为 `type: "security"`。在新草案中，将批准门保留在`backend`的正常通道中，并在`EX`分支到拒绝。保持每个主车道1行从左到右，在`col: 0`处开始并行入口流，垂直对齐跨车道切换（相同`col`或`col + 1`），并首选3–4密集车道（4–5最大）。选择不同语义 `icon` 值 (`clock`, `filter`, `lock`, `sync`, `terminal`, `server`, `bot`, `tool`, `database`, `doc`, `frontend`、`eye`、`bell`、`failure`)，因此`backend`步骤很少重复`</>`；默认情况下省略`tone`，以便步骤颜色与语义图例保持一致（切勿对正常`backend`步骤`violet`/`amber`着色）。省略像素/routing引脚（`via`、`channelX`、`channelY`、`labelAt`、`meta.viewBox`、`width`、`height`），除非修复测量的诊断。保留提供的几何图形和 v1 源。

按职责或阶段选择泳道，从入口到执行排序（将最终结果保持在右侧或相应阶段，切勿在入口上方的顶部泳道；避免每一步一条泳道）。保持拒绝、取消、回滚和恢复路径不同。 **语义诚实规则。**切勿将正常步骤（例如进度报告或正常完成）移至`EX`异常通道或重命名通道以避开几何交叉。

- 标记连续的 `mainPath` 边 `variant: "emphasis"` 以及每个失败边 `role: "error"` 和 `variant: "security"`。
- 将`EX`放在最后（`variant: "exception"`），将每个故障与其触发步骤对齐。储备金上升`type: "security"`专门针对实际拒绝、4xx/5xx响应和`EX`中的终端故障。
- 将每个后备/retry/recovery步骤连接到它恢复或馈送的步骤；只有标记的终端结果可能没有传出边缘。
- 使用`backend`作为解析器/decoders，使用`database`作为存储/indexes，使用`external`作为外部参与者；如果默认误导，则覆盖`meta.legend.entries.<kind>.label`。边缘标签陈述操作或条件，而不重复目标标题。

对于基于列的[top-to-bottom chain](../renderers/workflow/README.md#vertical-workflows)，将主要步骤连接在同一通道和列中，将终端结果放置在其他通道中（每列一个），并省略每个`yOffset`，包括结果，使路线自动。如果边缘冲突，请在添加路线控制之前检查`evidence.verifiedRepair`（仅当受影响的位置可以更改时才一起应用；否则调整冲突步骤并保持干净的网格`col`对齐和入口第一车道顺序）。请参阅[layout contracts](../renderers/workflow/README.md#layout-contracts)了解车道/group几何形状。

## Sequence

在较长的草稿中，若标签放得下，可尝试 28–30 单位间距；在注释和阶段边界处加宽消息间隔。保留用户给定的时间。返回消息使用 `variant: "return"`，异步消息使用 `dashed`，同步工作使用 `activations`。较短草稿可使用 28–36px。

为原生 JSON 中的每条消息提供不小于 `160` 的数值 `y`。新草稿可尝试 `180, 210, 240`，避免千篇一律的 60–70px 步长。在紧凑图中，要么全部省略消息时间以供推断，要么全部显式提供；需要精确阶段与激活条时请使用显式时间。仅看名称难以区分时，为参与者补充简短的角色 `sublabel`。

核验返回消息与同步工作（包括嵌套等待）。若 API 在 180 到 270 处理调用并在 210 到 240 等待存储，请使用 `"activations":[{"participant":"api","from":180,"to":270},{"participant":"store","from":210,"to":240}]`。绝不要跨异步交接推断生命周期。协调 `segments` 与激活条边界，使其贴合所覆盖的消息。为阶段标题留出空间，并让边界与箭头保持至少 4px 间距。

注释位于对应消息下方。在共享该空间的下一条消息之前，单行渲染至少留出 44px，两行 55px，三行 66px。按最终泳道宽度检查换行情况，并在关闭阶段前完整避让整段注释。出现 `sequence/note-overlap` 时，在保留顺序与含义的前提下同步调整可编辑时间与边界。

新建 Sequence 请省略 `meta.viewBox` 和 `meta.column_fit`：自适应高度会贴合时间轴（不再有 760px 下限），2–3 个短标签参与者在标签放得下时会收紧至 920px 以下，而画布在标签拥挤时仍会在可读宽度上限内加宽；保留用户编写的 `meta.viewBox`。仅在需要历史固定坐标时显式设置 `meta.column_fit: "fixed"`；当宽视口留下未使用横向空间或有意义的标签需要宽度时使用 `spread`。

将参与者的内部动作写进其相邻真实跨参与者消息的注释中，保留含义与顺序；Sequence 不支持自消息循环箭头。

## Dataflow

首版草稿省略可选的 `row` 值。始终用 `variant: "emphasis"` 标记主数据路径。为汇合节点（join）的每个已验证输入源分别提供带标签的连线。检查旁路流是否在阶段间产生交叉。

将每个节点分配到 2 至 5 个阶段之一。仅在需要强制顺序时才固定 `row`（0–4）。画出已验证的兜底路径，例如写入失败后将数据重定向至另一目标。

- 按处理数据的服务、操作、存储或视图来命名节点。将载荷名称写在数据流上。把每个节点放到它实际运行、存储数据或渲染输出的阶段。
- 保持中英文混排间距一致（如 `MCP 服务`、`Codex 输出`）。
- 不要把调用方、鉴权检查与拒绝结果放进存储阶段。画出从调用方身份到每次受保护写入，以及从已存储数据到读取方的已验证数据流。

遵循 [Dataflow 画布与 Showcase 默认规则](authoring-contract.md#dataflow)。相邻阶段中心相距 215px，默认节点宽 112px，中间留出约 100px 净距，因此请将流标签控制在约 17 个文本单位内（中文按 2 个单位计），把更多细节移进卡片。仅在有给定几何或实测约束时才添加尺寸或路由控制。

保持单行节点副标题简短，尤其是在第一阶段——自动 Showcase 尺寸下包含内边距在内最多允许 152px。优先使用自动行号或互不冲突的 `(stage, row)` 槽位。修复标签时，先释放可选坐标，并核验读者仍能将该标签关联到所属箭头。

做 Dataflow 数据血缘分析时，请从每个目标输出反向追查其生产方实际消费的值。同时结合原始载荷与派生配置的转换节点应分别为二者接收带标签的独立输入；每个上游节点只能转发它实际输出的值。使用 `database` 表示有证据支撑的存储端点，并写明文件或存储名称。内存中的计算结果用其对应的 `backend` 操作节点表示，并在标签或副标题中写明产出字段。

- 每个独立存储仅使用一个 `database` 节点同时承接读写。每条流都须填写非空 `label`。普通依赖、返回、兜底及条件或空分支使用 `default`（或省略 `variant`）。主数据用 `emphasis`，经验证的策略检查（如鉴权、配额或 PII 处理）用 `security`。`variant: "dashed"` 仅保留给异步、事件或批处理流。若用户要求自定义约定，请遵循[图例契约](authoring-contract.md#legend-contract)，让 `meta.legend.entries.<variant>.label` 准确描述使用该变体的每条流。

## Lifecycle

选择一个有状态实体，并配备经验证的转换守卫和有意义的终态结果。核实恢复流程是继续同一次尝试还是启动新尝试；绝不要凭空捏造重试。

使用 Lifecycle Schema v3。在 `mainPath` 中列出快乐路径，并显式编写全部转换（包括主路径上的转换）。把会改变行为的守卫写进简短的转换标签。

渲染器负责排布其余状态与路由。保留每个出口的标签、注释和变体。[符合条件的等价出口](../renderers/lifecycle/README.md#layout)会自动共享路由。注释可能会加宽同一标签框，并在默认的 Read 视图中隐藏。

绘制重试循环前，请先确认哪个标识符会保留下来。如果继续同一次尝试，可恢复失败必须有一条真正返回活跃状态的转换；仅放一张“重试”卡片会让失败依然处于终态。

如果重试会生成新的尝试 ID，请让旧尝试的 `failed` 状态保持无出边。若画成 `failed` → `queued`，等同于重新打开旧尝试。请在 `failed` 之前分叉到一个终态交接节点（例如“已调度重试”），或改用带有独立尝试泳道的 Workflow 来完整展示两次尝试。

## Class

首版草稿请省略每个类型的 `row`、`col` 和 `pos`。包含已验证的方法参数和返回类型。在考虑加行之前，先检查实测成员换行情况。

展示有代表性的契约面，通常取 4–6 个核心类型及说明协作关系所需的成员。保留所有用户明确要求的类型与成员。范围允许时，将密到难以阅读的大图拆分成多个聚焦视图。

省略 `meta.viewBox`，保持路由、方位和标签不固定。较长的成员会把类型宽度从 180px 撑向 `layout.typeMaxW`（通常为 300px），超过后再换行。若调高该上限，请检查桌面端文字大小。横向间距使用 `layout.gapX`。保留用户给定的几何坐标。如需重放[报告的单元格](authoring-contract.md#class)，请完整复制包含 `typeMaxW` 和 `gapY` 在内的 `layout`，并在每次运行时将 `ARCHIFY_CLASS_REPLAY` 设为报告中的 `replay` 值以维持标签与标记间距。

## Tree

根据分支宽度与实测高度选择 `layout.direction`。若较宽的大纲用 `"right"` 渲染出好几屏高，请对比默认的 `"down"` 布局并检查标签可读性。

在相关目录下选取有代表性的分支。为含义模糊的文件和模块补上简短且带来源的角色 `sublabel`。当用户要求穷举单个目录时，保留完整列表。

## Timeline

仅在确实需要突出关键区分时才使用单事件轨道。当不同时间戳较少时，检查时间轴是否过于压缩，并对比更窄的 `layout.width`。保留时间戳精度与时区偏移。

在每个事件的 ISO 8601 `at` 中使用显式偏移量或 `Z`，或者对于没有一天中时间的里程碑，将每个 `at` 写入日历日期（`YYYY-MM-DD`，没有 `meta.timezone`）。时区注释与`meta.timezone`中显示的时区保持一致（默认为UTC）。在`title`中写入可见的事件文本。使用车道时，将每个事件分配给一个。标记记录时间`meta.evidence: "observed"`和解释时间线`"illustrative"`。对于仓库历史记录，跟踪固定历史记录的日期并引用记录事件的文件。参见[Timeline](authoring-contract.md#timeline)。

## Waterfall

优先选择能够体现嵌套工作或性能瓶颈证据的端到端计时窗口。解释子跨度覆盖中出现的显著空隙。保留实测跨度，绝不要仅凭空隙就推断为空闲时间或隐藏工作。

在同一 `meta.unit` 下为每个跨度提供 `start` 与 `end` 或 `duration`。解析并确认父级 ID，保留重叠关系。仅在有实测记录时才使用 `meta.evidence: "measured"`；示意耗时须显式标注。仅凭源码结构无法确立实际耗时。请参阅 [Waterfall](authoring-contract.md#waterfall)。

## Layout and routing

<a id="manual-architecture-placement-and-measured-repairs"></a>
### 手动 Architecture 定位与实测修复

仅在手动定位组件或修复实测布局缺陷时阅读本节。用户给定的固定几何仍具权威性。请依据实际关系选择位置。

- **主路径**：读者的主旅程，相邻步骤按阅读顺序排布。中等长度路径可跨多行有意义地展开，不要拉成一条细长横带。
- **分支或存储**：直接置于拥有、读取或写入它的节点正上方或正下方，并与之居中对齐，使连线成为一条直线段。同一行的所有存储和分支尽量放在该行的同一侧。
- **返回路径**（指回更早的主路径节点）：将其起点放在主路径没有分支或存储的那一侧，使其走过空白走廊而不是穿越分支。
- **第二入口**：若节点已有一条入边，把新的来源节点放在能从另一侧连入的位置（通常在其正下方或正上方）。
- **扇出**：有 k 条关系的单侧至少需要 `32 + 14 × (k − 1)`px 宽度（4 条需 74px）。请将枢纽节点的对端分散到两到三侧，或放大枢纽节点。让父节点相对于子节点居中，让单一父节点的子节点与其对齐。

手动定位时，逐一追踪每条非主路径关系：其直线或单折走廊不得穿过其他节点，也不得交叉其他关系。如发生冲突，请移动不在主路径上的那个端点。将主参与者与其第一个相连步骤一同放在画布原点附近（约 `[40, 40]`，不要 `[200, 200]`），并依靠内容行拉开纵向节奏。过大的原点坐标产生的左上空白只会浪费画布并降低填充率，却无助于可读性。

落笔编写坐标前，为并排方框之间的每条带标签连线（无论是否在主路径上）按 `6.5px × ASCII units + 21px` 预留净间距（中文按 2 个单位计）；请按该连线自身的标签长度计算，不要使用整行固定间距。

边界框是包裹其所有成员并带内边距的矩形：请将成员排成一个紧凑的轴对齐簇（不要留出空湾让非成员落入内边距框内），并确保所有非成员（尤其是外部参与者）均位于该框之外。

将 Architecture 画布宽度控制在 1240px 以内；若宽高比至少达到 1.55，则可放宽至 1790px——超过后，其 8px 关系标签会跌破桌面端可读下限。按偏好的 9px 文本为 Architecture 副标题预估宽度：`5.4px × text units + 8px`（中文按 2 个单位计）；在不丢失必需事实的前提下保持辅助文案精炼。

当已诊断出布局问题时，可查阅[几何规范](authoring-contract.md#executable-geometry-rules)获取实测间距、端口、画布和路由规则。
