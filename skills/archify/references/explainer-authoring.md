<a id="explainer-authoring"></a>
# 图文详解页（Explainer）编写指南

<a id="offers-and-automatic-pages"></a>
## 提议和自动页面

在每种模式下应用[eligibility exclusions](../SKILL.md#explainer-pages)。用户明确要求时直接生成页面。否则，请遵循对话说明，然后是活动规则行，然后是默认规则行。

- `offer`（默认）。对于复杂的流程、诊断、比较、决策、测试或审查报告，或受益于表格、步骤或多个部分的计划，请首先以文本形式回答。每次对话最多以一个简短的提议结束。等待请求。
- `on-demand`。仅在被要求时才创建页面，并且从不提供页面。
- `proactive`（选择加入）。还要使一个页面无需询问即可获得符合 `offer` 的复杂答案。
- `always-on`（仅限选择加入）。给每个符合条件的答复提供一个最多包含四个面板的紧凑页面。

对于 `offer` 模式的回复，结尾用用户语言附上一句话，例如：“如需生成结论先行、内含交互图与结构化面板的离线可分享页面，请说‘做成一页’；也可配置 `[archify explainer: proactive]` 让复杂问答自动生成，或配置 `[archify explainer: on-demand]` 关闭此类提议。”

仅当要求切换模式时，写入或替换当前代理的全局规则文件中的一行（例如`~/.codex/AGENTS.md`、`~/.claude/CLAUDE.md`或`~/.config/devin/AGENTS.md`）并命名该文件。删除该行将恢复 `offer`。切勿在未经询问的情况下切换到自动页面。

- `[archify explainer: on-demand]` 表示“关闭解释器提示”或“仅在我询问时才创建页面”。
- `[archify explainer: proactive]` 用于“以后复杂问答默认自动生成”或复杂答案的自动页面。
- `[archify explainer: always-on]` 表示“始终制作一页”。

本指南包含完整的草稿语法。请直接据此编写草稿。

<a id="draft"></a>
## 草稿结构

编写单个 Markdown 文件 `candidate.archify.md`。标题后的第一段是直接结论；紧随其后的单层列表最多给出四条支撑理由。每个 `##` 标题开启一个面板。

```md
# Why does the first HTTPS visit take an extra round trip? {#tls-first-visit}

The browser and server must agree on keys before any request is sent: **one extra round trip** with TLS 1.3.

- The browser sends its key share in the first message, so one round trip is enough.[](source:rfc8446)
- The server replies with its key share, then its certificate, already encrypted.
- A returning browser can resume and send data immediately.

@answer scope="TLS 1.3 · first visit · no proxy"
@meta locale=en
@source rfc8446 title="RFC 8446: TLS 1.3" url=https://www.rfc-editor.org/rfc/rfc8446

## What is exchanged before the first request? {#handshake}

@sequence id=handshake-flow title="TLS 1.3 full handshake"
| actor browser | Browser | frontend |
| actor server | Server | backend |
| browser | server | ClientHello + key share |
| server | browser | ServerHello + key share | return |
| server | browser | Certificate + Finished (encrypted) | return |
| browser | server | Finished + GET / | emphasis |
| server | browser | 200 OK | return |

@steps id=handshake-steps
| hello | ClientHello | Offers cipher suites and a key share. | handshake-flow | browser |
| reply | ServerHello | Picks a suite and sends its key share; the certificate follows encrypted. | handshake-flow | server |
| done | Finished | Both sides confirm the keys; the request rides along. | handshake-flow | browser |

## How does TLS 1.3 compare with 1.2? {#versions}

| Criterion | TLS 1.2 | TLS 1.3 |
| --- | --- | --- |
| Round trips before data | Two {caution:Slower} | One {good:Faster} |
| Resumed connection | One | Zero {good:0-RTT} |
```

使用[交付](#delivery)章节中的命令完成交付。

<a id="rules-that-keep-a-draft-valid"></a>
### 保持草稿有效的规则

- ID 在整篇文档内必须唯一：面板、内容块、图表和步骤共用同一命名空间。仅在步骤、链接或补丁需要引用某个块时才为其指定 `id`；`callout`、`facts` 和 `list` 可省略 `id`。图表应按内容命名（如 `handshake-flow`），不要与所在面板同名（如 `handshake`）。
- 正文使用纯文本。将文件路径、通配符（glob）、`<placeholders>`、运算符和代码放进反引号中：正文中裸露的 `<`、`>` 或 `*` 会被解析为 HTML 或强调语法而报错。行内代码按字面量显示。
- 指令行采用竖线分隔，每行一条，且单元格数量与文档规定一致：`| first | second |`。单元格内如需字面量竖线，请写作 `\|`。空行或下一个 `##` / `@` 行会结束当前指令行列表。
- 指令参数格式为 `key=value`；含空格的值请用双引号包裹并遵守 JSON 转义规则。
- 原生图表请使用下方的紧凑行语法绘制。内联 JSON 规范仅用于特殊例外场景。
- 嵌套列表、原始 HTML 及其他 Markdown 扩展语法会失败，并返回定位到具体行号、组件及修复示例的诊断信息。

<a id="choose-the-form-by-the-shape-of-the-information"></a>
## 按信息形态选择呈现方式

图表用来取代本该描述它的长段落。只要回答涉及关系、流程、时序交互、层级、历史时间线或数据模型，就应该画图。典型页面包含结论、一张图，以及一到两张表格或步骤列表。

| 信息形态 | 推荐形式 |
| --- | --- |
| 多方按顺序交换消息：协议、请求路径 | `@sequence` |
| 带步骤与分支的流程：排障、发布、审批 | `@workflow` |
| 系统组成部分及其连接关系 | `@architecture` |
| 层级结构：目录、模块、分类体系 | `@tree` |
| 随时间发生的事件：故障、发版 | `@timeline` |
| 带字段和关系的实体 | `@erd` |
| 多个方案按若干维度对比 | 带 `{good:…}`、`{caution:…}`、`{bad:…}` 单元格的 Markdown 表格 |
| 有序操作、检查项或阶段 | `@steps` |
| 读者需要执行或核验的事项 | 任务列表 `- [ ] item` |
| 警告、待决问题或关键注意点 | `@callout` |
| 少量带标签的事实 | `@facts` |
| 跨项或随时间的数值对比、占比、2×2 优先级、数量流向 | ```` ```mermaid ```` 图表围栏 |
| 单个数值对照上限 | `@metric` |
| 仓库中已存在的代码 | `@code` |
| 代码变更 | `@diff` 或 ```` ```diff ```` 围栏 |
| 尚未存在的命令、配置或代码 | 普通代码围栏 |

用于逐步讲解图表的步骤应放在该图表所在面板内：该面板会自动获得整行 12 列宽度，让步骤与吸顶图表并排阅读而无需手写 `span=12`，每个步骤还会高亮其指向的元素。请用所指向节点的标签作为步骤标题，让文字与图示一眼对应；说明列写明在该处需要做什么。

表格控制在 2–3 列，确保手机和窄窗口无需横向滚动即可看全每行；更宽的矩阵请拆分为多张聚焦表格。涉及可运行行为时，将完整可复制的代码围栏片段与真实观测输出成对展示，不要只放片段。

简单回答生成小页面：结论加 1–2 个面板。原理解析、故障诊断或核查清单类问题通常需要 3–5 个面板。

<a id="writing"></a>
## 写作规范

面向会依据页面采取行动并可能核验内容的读者，使用用户的语言撰写。

- 先读结论；每个小组在支持、合格或应用它之后。一旦没有任何支撑物就停止。
- 涵盖读者需要根据答案采取什么行动：结论背后的机制、如何检查它以及它不成立的情况。细心的读者会问的下一个问题是获取一个面板、一个表格行或范围内的一行；如果没有它，读者可能会出错，这一事实不是可选的。
- 在命名内部函数、标志或 sidecar 之前，用简单的读者术语引导具体机制：首先说明发生了什么以及为什么它很重要，然后将确切的标识符锚定在反引号中 (`Back up the existing HTML before swapping in the staged build (\`commitDeliveryPair\`)`)。将不同的维度（例如输入与输出或默认与选择加入）分开，而不是将它们折叠成一个模糊的规则。
- 通过标题或可见标签而不是通过布局位置（`left`、`right`、`above`、`below`）引用面板、图表和示例，因为面板会跨屏幕宽度堆叠和重排。
- 为每一层分配一项工作：图表显示结构或顺序，`@steps`解释每个阶段发生的情况或要检查的内容，表格比较并行案例，散文解释原因或说明边界。不要在散文、节点标签和步骤细节中重复相同的句子。
- 在标题、面板、图表标签和表格标题中为每件事保留一个术语，并且更喜欢读者自己的术语。将散文保留为一种主要语言，而不是混合半翻译的片段，同时在反引号中保留精确的代码、CLI标志、路径和协议名称。该页面将文本中的名称链接到带有该标签的节点，以便读者可以在图中指向它。
- 给出带有证据的结果：一个数字及其单位、一个文件位置、一个来源。将页面范围的条件保持在范围内。将局部假设、例外或不确定性放在其合格的声明、图表或示例旁边；不要仅仅为了缩短散文而将其移开。在读者遇到的地方标记说明性或未测量的值。
- 为读者无法单独检查的每项声明引用 `@source`：协议详细信息、阈值、基准数据、API 行为。没有来源的经验法则被标记为一个，或者被忽略。
- 在交付前重新计算每个导出的数字并显示一次算术：“80 毫秒时1000 请求的990 → P99 = 80 毫秒；11 慢 → P99 = 600 毫秒。”表中的总数相加。
- 将一个操作表述为命令式，并在前面加上触发器：“如果迁移报告架构不匹配，请在重试之前将其回滚。”
- 当读者必须采取行动或验证时，以清单面板结束：`- [ ] item`，每项一项具体检查。读者在页面上勾选项目。

英文：使用短句（不超过约 25 个词）、常用词（`use`、`before`、`to`、`because`），采用主动语态并指明动作主体。

中文：短句，每句不超过约 50 字；优先写“谁做什么、结果是什么”，少用“通过……实现/进行检查/做出决定”这类空转结构；修饰语过长或双动词纠缠时果断拆句；不在中文句子里夹杂可自然表达的英文碎词（真实命令、函数名、协议名放进反引号）；数字后写清边界（超过 3 次、不超过 1 秒）；用可验证的结果代替套话。

<a id="compact-native-diagrams"></a>
## 紧凑原生图表语法

写作 `@<type> id=<diagram-id> title="..."`，后接竖线分隔的行（在 `@architecture`/`@workflow`/`@sequence` 中可用 `role <type> | <label>` 重命名领域概念）。每种语法都会编译为完整的原生 Archify 图表，经过原生校验和布局，并支持从页面在完整 Viewer 中打开。单个文档最多包含 4 张原生图表。

任意节点、参与者或实体行末尾均可添加 `source:<id>` 单元格，引用已声明的 `@source`；悬停该节点会显示对应来源，如果是仓库文件还会显示固定的行范围，使代码图同时充当代码导览。

如需复用页面里已有的说明，可在节点行添加 `block:<id>`，例如 `| api | API | backend | block:api-notes |`，并用 `@prose id=api-notes` 为该段落赋予 ID。可引用的块类型包括 prose、callout、list 和 facts。悬停或聚焦节点时会显示该块当前文本；编辑或修补段落即可更新说明，无需改动图表。同一行末尾可同时包含 `block:<id>` 和 `source:<id>`。

节点与参与者类型：`frontend`、`backend`、`database`、`cloud`、`security`、`messagebus`、`external`（默认 `backend`）。边与消息变体：`default`、`emphasis`、`security`、`dashed`；时序图另支持 `return`。ID 以字母开头，仅含字母、数字、`-` 和 `_`。

在 `@architecture`、`@workflow` 和 `@sequence` 中，可通过 `role <type> | <label>` 行重命名领域角色（例如 `role frontend | Draft state`）。只要节点表示的是领域概念、工作流阶段、状态类别或日常动作而非字面上的服务器和数据库，就请使用 `role` 行：已声明的角色会重命名图例与 Viewer 视角，并去掉对应类型节点上的基础设施角标，同时在工作流中保留 `?` 判定标记。角色标签为纯文本（最长 80 个字符，不含 `{...}` 花括号）。

**`@sequence`**：先声明参与者，再按顺序写消息。

```md
@sequence id=cache-read title="Cache miss"
| actor api | Order API | backend |
| actor redis | Redis | database |
| api | redis | GET order:42 |
| redis | api | nil | return |
```

参与者行：`actor <id> | label | type`。消息行：`from | to | label | variant?`，其中 `from` 和 `to` 为参与者 ID 或标签。`phase | label` 行会在其后的消息上开启一条带标签的阶段带，直至下一个 phase：`phase | TCP handshake (1 RTT)`。

**`@workflow`** 与 **`@architecture`**：先写节点，再写边。布局沿边自左向右展开，从没有入边的节点开始。

```md
@workflow id=triage title="Latency triage"
| alert | Alert fires | external |
| split | Check percentiles | backend |
| trace | Compare slow traces | backend |
| fix | Fix the cause | backend |
| alert > split | |
| split > trace | tail only |
| trace > fix | cause found | emphasis |
```

节点行：`id | label | type?`。边行：`from > to | label? | variant?`。节点会随标签自适应加宽，因此请把节点标签写成自然、易于扫读的短语（最多约 10 个汉字或 4 个英文词，避免 `lock+journal+render` 式关键词堆砌），把细节与代码标识符放进 `@steps`。当步骤或转换关系已由节点标签清晰表达时可省略边标签，或仅保留一两个词。以 `?` 结尾的节点标签会绘制为判定节点；请在其出边上标注回答（`yes`、`no`、`是`、`否`）。

可将流程步骤按阶段分组：先声明 `lane <id> | label` 行，再把所属阶段写在每个工作流节点的第 4 列。最多 6 个节点时会排成一行并在上方显示阶段标签；更长的流程会折行，每个阶段占一行。

```md
@workflow id=p99-flow title="P99 triage"
| lane confirm | Confirm the symptom |
| lane locate | Locate the cause |
| alert | P99 up, mean flat | external | confirm |
| window | Align window and percentiles | backend | confirm |
| sample | Sample slow requests | backend | locate |
| fix | Fix and verify | backend | locate |
| alert > window | |
| window > sample | tail grew |
| sample > fix | cause | emphasis |
```

Architecture 最多支持 12 列。组件间相互通信的场景用 `@architecture`，读者按序跟随的步骤用 `@workflow`。

**`@tree`**：每个节点一行，`id | label | parent`；根节点的父级为 `-`。

```md
@tree id=package-layout title="Package layout"
| root | archify | - |
| bin | bin | root |
| explainer | explainer | root |
```

**`@timeline`**：可选车道行，然后是事件，`id | ISO time with offset | title | lane? | kind?`。对于没有一天中的时间的里程碑，请将每个事件的时间写为日历日期 (`YYYY-MM-DD`)。种类：`default`、`change`、`alert`、`action`、`recovery`。

```md
@timeline id=incident title="Checkout incident"
| lane ops | Operations |
| deploy | 2026-10-01T10:00:00+08:00 | Deploy v2 | ops | change |
| alarm | 2026-10-01T10:12:00+08:00 | Error rate alarm | ops | alert |
```

简写语法的时间线默认标注为示意性（illustrative），并以 UTC 显示时间。

**`@erd`**：先写实体，再写字段，最后写关系。

```md
@erd id=order-model title="Orders"
| entity user | User |
| entity order | Order |
| user.id | bigint | pk |
| order.id | bigint | pk |
| order.user_id | bigint | fk | user.id |
| order > user | many:one | placed by |
```

字段行：`entity.field | type | keys? | references?`，其中 `keys` 可用逗号分隔 `pk`、`fk`、`uk`。关系行：`from > to | one:one|one:many|many:one|many:many | label?`。

其他原生类型（`dataflow`、`lifecycle`、`class`、`waterfall`）及需要显式几何坐标的图表请使用同目录规范文件：`@diagram dataflow source=events.dataflow.json`，按本技能的原生编写流程生成。

对于内联图表，请编辑报错所指的规范文件路径；对于可编辑源文件，请编辑该文件。简写语法错误直接在指定行修正；若为冻结面板，请替换整个面板，不要编辑其保留的源文件。原生详情卡片仅在 Explore 中可用，不会出现在静态页面及其打印/图片导出中。

<a id="charts"></a>
## 统计图表

使用 ```` ```mermaid ```` 代码围栏将数值绘制为统计图表：`pie`、`xychart-beta`（条形图和折线）、`quadrantChart`、`sankey-beta`、`radar-beta`或`venn-beta`。页面将其渲染为页面主题中的SVG。在饼图、xy 或雷达图上，悬停或聚焦图例项目可以使该系列保持明亮并柔化其他系列；悬停该系列也会执行相同的操作。当指针与键盘处于不同系列时，键盘系列常亮。饼图共享标签不接受指针。一个没有传奇的系列就被搁置了。打印和 PNG、WebP 和 JPEG 导出保持完全点亮。可选的 `title="..."` 成为标题。

````md
```mermaid title="Latency before and after the release (ms)"
xychart-beta
  x-axis ["Mean", "P50", "P99"]
  y-axis "ms" 0 --> 700
  bar "Before" [80, 75, 80]
  bar "After" [88, 76, 600]
```
````

为每个系列命名（`bar "Before" [...]`）以便生成图例。柱状图会显示数值，饼图图例会同时显示数值与占比。排行榜或较长分类名请使用 `xychart-beta horizontal`。请控制坐标轴刻度、系列数量与标注，确保在手机宽度（约 390px）下依然清晰可读，不会折成拥挤多行或裁切图例；标签争抢空间时，请拆分过载的多系列对比图。当数字本身构成核心论点（如某一项飙升而其余平稳、前后对比或占比）时，请画成图表让对比一目了然；图表下方的表格只补充每个数字所需的文字解释。把对比放进同一张图中，例如上线前后的均值、P50 和 P99。

当数据存放在草稿目录内的 CSV 或 JSON 文件中时，使用 `@chart type=bar|line|pie data=latency.csv x=day y=p50,p99 unit=ms title="..."`。`x` 指定分类列，`y` 指定一个或多个数值系列列（饼图仅使用第一列）。`series` 可为每个数值列覆写 `type`；省略 `series` 时所有列沿用 `type`。横向图写 `orientation=horizontal`，纵向图可省略 `orientation`。饼图不接受这两个参数。较长的分类名适合放在横向条形旁。若横向图放不下全部分类名，该图会自动增高直至全部容纳。若处于坐标轴最小值的负柱会把数值印在分类名上，分类名及其轴标题会整体左移，图表也随之加宽以容纳它们；数值轴标题则停留在数值轴上。极端过长的标签仍可能被图表画布裁切。CSV 文件必须包含表头行；JSON 文件为对象数组。文件会在交付时读取并冻结，柱状图或折线图最多支持 60 条记录，饼图最多 12 条。空的数值单元格会直接报错而非变为 0：请补全缺失值，或移除该行并在图注中说明省略原因。

分类标签、系列名和单位中的双引号与反斜杠会按字面量显示。包含逗号或换行的 CSV 字段请用双引号包裹，字面量双引号转义为 `""`；引号内的 CRLF、CR 或 LF 会保留为多行标签，不会拆开记录。未闭合引号、闭引号后紧跟多余文本、所选列重复、列数不匹配、控制字符、Unicode 行/段分隔符（`U+2028`/`U+2029`，请改用 LF）、孤立代理项（lone surrogate）或仅含空白的标签都会导致交付失败，返回带行号位置的诊断信息并保留旧输出，绝不会静默篡改标签。每个标签行首尾的普通空白会被裁剪，制表符或连续空格会折叠为单个空格用于显示，且不会修改已冻结的源文件。

与正文一样，图表也须在图注或 `scope` 中写明数据来源：实测、引自来源、估算或示意。所有含空格或非 ASCII 字符的标签都要加引号。流程图、时序图、类图、ER 图、状态图、时间线与思维导图类的 Mermaid 请改用上文的原生简写语法，以便 Archify 执行校验并支持读者交互探索。

<a id="directive-reference"></a>
## 指令参考

内联图继承页面区域设置，除非它们设置自己的区域设置。 Explainer 阅读器控件对 `zh-TW`、`zh-Hant`、`zh-HK`、`zh-MO` 和 `zh-Hant-*` 使用繁体中文，对其他中文区域设置使用简体中文，对其他区域设置使用英语。

| 指令 | 标头参数 | 行数 |
| --- | --- | --- |
| `@answer` | `scope="..."`，可选 `span=1..12`（精确的桌面列，如面板跨度） | 无 |
| `@meta` | `locale`（捆绑的图表查看器目录包括`en`、`zh-CN`、`zh-TW`、`es`、`ko`、`ar`、`ru`、`th`、`ja`、`pt-BR`）， `quality_profile`、`style`（`clean`、`editorial`、`product`、`swiss`；读者可以切换）、`feedback_links`（布尔值）、`repo_url`、`repo_revision`、`repo_provider`、`repo_link_mode` | 无 |
| `@source <id>` | `title`、`url` 或 `path` 以及 `lines=start:end` 和可选的 `revision` | 无 |
| `@steps` | `id` | `id \| title \| detail? \| diagram-id? \| node? \| from~to? \| edge-ids?`（节点和路由互斥） |
| `@callout` | `id`, `level=note\|warning\|open-question`, `title` | 每行一个单元格；行连接成段落 |
| `@facts` | `id` | `label \| value` |
| `@metric` | `id`, `label`, `value`, `limit`, `unit`, `note`, `typical=true` | 没有；需要`value`或`limit` |
| `@comparison` | `id`, `columns="A,B"`, `label` | `criterion \| cell per option` |
| `@prose` | `id`, `text` | 每行一个单元格 |
| `@list` | `id`, `ordered=true` | 每行一个单元格 |
| `@code` | `id`, `source=<source-id>`, `language` | 无 |
| `@diff` | `id`, `caption` | 接下来的```` ```diff ````栅栏 |
| `@image` | `id`, `path`, `alt`, `caption` | 无 |
| `@chart` | `type`（`bar`、`line`、`pie`）、`data`（`.csv`或`.json`）、`x`、`y`、`orientation=horizontal`、`series`（一个`bar`或每`y`列`line`）、`unit`、`title`、`id` | 无 |
| `@<diagram type>` | `id`, `title`, `changes` | 上面的紧凑行 |
| `@diagram <type>` | `id`, `source`, `title` | 无 |

`@meta feedback_links=false` 隐藏页脚中的反馈和 GitHub 星形链接。默认情况下它们是可见的。固定仓库时，在同一 `@meta` 指令中将 `repo_url` 与 `repo_revision` 配对，并在同一指令中包含可选的 `repo_provider`（`github`、`gitee` 或 `gitlab`）和 `repo_link_mode`（`web` 或 `local-only`）；没有 `repo_url` 或 `repo_revision` 的单独 `@meta` 指令将被忽略，链接模式默认为 `web`。

普通段落、单层列表和 Markdown 表格无需指令。表格首个表头单元格用于标注行标题列；对比单元格末尾可加 `{good:Label}`、`{caution:Label}` 或 `{bad:Label}`，行标签末尾可加 `{#row-id}`。仅标记真正决定对比结论的单元格（通常每行一两个）；每个单元格都贴徽标反而会沦为噪声。

普通栅栏 (```` ```bash title="Run the tests" ````) 是带有复制按钮的文字片段。 `@code` 从源的 Git 提交和行范围中获取真实的摘录；它不接受任何编写的代码文本。 `@image` 嵌入包含的本地 PNG、JPEG、GIF 或 WebP。

<a id="inline-links-and-sources"></a>
## 行内链接与来源

支持 `**bold**`、行内代码以及安全的 HTTP(S) 链接。`[Redis](node:cache-read.redis)` 和 `[path](route:cache-read.api~redis)` 会在原生 Viewer 中打开既有目标。`[details](block:next)` 用于页内跳转。

`[reference text](source:docs)` 会渲染正文并在其后附上编号上标；`[](source:docs)` 仅渲染上标。编号按首次出现顺序排列，未引用的来源按声明顺序排在后面。页脚会列出标题及对应 URL 或仓库位置。

```md
@source router title="Request handler" path=src/router.js lines=10:30
@code source=router language=js
```

通过 `--repo-root /path/to/repository` 获取代码摘录。有了它，当读者将鼠标悬停在引文上时，每个具有行范围的引用仓库源也会显示其固定行；无法验证的来源仍然是简单的参考。该工具解析原点和 HEAD，或接受 `@meta repo_url=... repo_revision=<full-commit>`。仓库`@source`可以指定`revision=<40-hex-commit>`。省略每个源 `revision` 或匹配文档 pin：显式 `@code` 拒绝两种质量配置文件下的不匹配；对于普通引用，`showcase` 保留没有摘录的普通引用，而 `--quality standard` 仍然可以加载文档图钉的摘录，因此标准质量的摘录不会验证不同的引用版本。提交、路径和行范围必须存在。工作树编辑不能替换提交的字节。

`[5 ms](typical:Description of the value)` 会生成静态脚注，打印时同样保留。

<a id="panels-and-layout"></a>
## 面板与布局

每个面板标题尽量写成具体问题。`{#id}` 提供用于链接与面板替换的稳定 ID；`{#id span=7}` 固定为 1–12 列宽。建议省略 `span`：页面会测量各面板并规划排版，保持源顺序且将结论放在左上角，同时为每张图留出足以看清标签的宽度，并避免表格与代码被裁切。在无 JavaScript 环境下会应用静态宽度；窄屏和打印模式下所有面板纵向堆叠。

若需要在结论下方让两个示例并排起步，请使用 `@answer span=12` 并在每个示例面板上设置 `span=6`。可选的 `@answer` 跨列值与面板一样采用 1–12 列范围；手机布局下仍会按整宽堆叠。需要自动排版时请省略。

<a id="delivery"></a>
## 交付

使用生成的轻 DOM（light DOM）承载页面内容。单文件页面内置冻结资产与原生图表载荷，且不得自动请求外部资源。静态检查会拒绝手写的带 `shadowrootmode="open"` 或 `shadowrootmode="closed"` 的 `<template>` 元素。

```sh
node bin/archify.mjs finalize explainer candidate.archify.md answer.html --json
```

通过后，用一到三行给出结论，包括关键原因、数字或建议。将任何更新通知放在链接之前。在自动模式下使用相同的格式。在最后一行，添加指向页面的 Markdown 链接，并使用用户语言的描述性标题，例如 `[查看测试报告](/abs/path/test-report.html)`。不要用目录、日志或 `--open` 替换链接。

仅在失败或剩余写入警告时提及门。不要粘贴草稿。当最终确定未通过并且修复停止时，以文本形式回答，说该页面未生成，并且不给出页面链接。

链接形式：使用本地绝对路径作为 Markdown 链接目标（含空格时用 `<...>` 包裹），不要使用 `file://`。不同宿主的渲染行为不同：支持渲染本地 Markdown 链接的桌面端或 IDE 聊天界面可点击打开该页面；终端界面则可能仅将其显示为带样式的纯文本而无法点击（例如 Codex CLI 会给 Web URL 加超链接，但不会给本地文件加超链接：openai/codex#25934、openai/codex#22585）。请保留绝对路径以便用户手动打开，并且不要在未实际确认的宿主环境里宣称链接可点击或已被打开。

当草稿使用`@code`时，添加`--repo-root <path>`。默认情况下，`finalize explainer`按顺序运行三个静态门。 `validate` 检查草稿，`deliver` 编写HTML 和送达回执，然后`check` 验证所送达的文件是否符合要求的出处。浏览器门记为`not-run`。添加`--browser-check`以在静态门之后运行它。写入 HTML 后，后续检查可能会失败。使用回执修复草稿并重新运行定稿，然后再共享结果。

写作告警遵循[写作规范](#writing)规则：超过 50 个中文单位或 28 个英文词的句子、超过 4 句或 120 个单位的段落、轻动词（light verb）、套话短语、开场白与收尾客套话、无边界数量词、数字后紧跟“以上/以下/以内”、可用常用词替代的长英文词、大段加粗的结论以及超过 50 个单位的 `scope`。每条告警都会点出匹配文本及修复建议；只要修复不改变原意就请修正。`--writing warn|strict|off` 用于设定严重级别。

<a id="panel-replacement"></a>
## 面板替换

```sh
node bin/archify.mjs patch explainer answer.html next replacement.md revised.html --json
```

替换文件包含一个使用相同稳定 ID 的 `##` 面板；未改动的内容与冻结资产均会保留。若要修改共享来源、结论或整篇文档级结构，请对完整草稿重跑 `finalize`。
