<a id="authoring-contract"></a>
# 编写契约

对于初稿使用 `node bin/archify.mjs guide --draft <type>`。当你需要更多详细信息时，请跳至相关部分。

- **田野与证据**·[Schema lookup](#schema-lookup)·[Repository evidence](#repository-evidence)·[Engineering profile](#engineering-profile-default)
- **演示**·[Language](#language-consistency)·[Title](#title-hierarchy)·[Legend](#legend-contract)·[Icons](#node-icons)·[Visual preset](#visual-preset-default)
- **布局**·[Mode placement](#mode-placement)·[Workflow layout](#workflow-layout-contracts)·[Geometry rules](#executable-geometry-rules)·[Hand-placed fallback](#hand-placed-fallback)
- **修理**·[Composition](#composition-repair)·[Labels](#label-repair)·[Workflow viewport](#workflow-viewport-repair)·[Repair order](#repair-order)

<a id="composition-repair"></a>
## 组合结构修复

修正已编写概览图的抽象层级时，应在重新分组前，将每个受影响的角色、关系方向、协议、边界、条件与源码引用逐一映射到其保留下来的节点或关系上。启动处的引用不能证明消息协议；应保留每项断言所核实的证据。用户提供或已约定的拓扑结构必须保持不变，仅减少路由数量本身不足以成为合并节点的理由。仅包含单个节点的边界必须基于明确的隔离事实，且不能只是重复该节点的标签。

<a id="label-repair"></a>
## 标签修复

关系标签发生碰撞时，按顺序采取以下措施：移动标签位置、调整路由或间距，最后在保留语义的前提下精简措辞。仅当两端节点已完全隐含该含义，且标签不承载协议、动作、方向、同步/异步行为或跨边界机制时，才可省略文案。间距指净空距离而非中心距；以实测遮罩宽度为准。首稿间距预算见[布局与路由](authoring-defaults.md#layout-and-routing)。

对于尺寸过大的副标签（`sublabel`），应保持其精确的角色或协议说明简洁，并将补充事实放入说明或卡片中。同时须保留所有必需的职责、协议与边界事实。首稿节点宽度预算见[布局与路由](authoring-defaults.md#layout-and-routing)。

<a id="schema-lookup"></a>
## Schema 查阅

使用`guide --draft <type> --json`中的模式架构和引用的定义。在 JSON 输出中，`schema.$defs` 保存本地定义，`definitions` 保存`schemas/common.schema.json` 中引用的条目。 `#/$defs/…` 引用保留在包含它的文档中，包括公共定义中。

对于原始查找，请遵循 [fallback rules](../SKILL.md#native-diagram-authoring)。使用 [schema index](../schemas/README.md#files) 定位集合。检查 `componentType`、`variant`、基数、键、边界类型以及针对其定义的证据。关系 ID 在其集合中必须是唯一的。使用结构示例并编写新的 ID、措辞、事实和布局。

<a id="workflow-layout-contracts"></a>
## Workflow 布局契约

新建工作流使用 schema v2；当既有源文件必须保留固定几何位置时，继续使用 schema v1。在这两个版本中，`col` 均须保持在 `0..5` 范围内，且严禁以删除语义边标签作为间距修复手段。存在绝对坐标时，不得仅修改 `schema_version`：请遵循规范的[迁移与布局回执契约](../renderers/workflow/README.md#migration-and-layout-receipt)。完整的规范性不变量位于 workflow 渲染器的[布局契约](../renderers/workflow/README.md#layout-contracts)。

对于新的[纵向链式工作流](../renderers/workflow/README.md#vertical-workflows)，请省略所有 `yOffset`（包括终止结果节点上的 `yOffset`），并省略 `meta.viewBox`。可使用分组包裹共享同一容器的步骤。仅当同一泳道（lane）与同一列中存在多个需要手动定位的节点，或需要保留既有手动几何位置时，才使用 `yOffset` 进行微调。

<a id="legend-contract"></a>
## 图例契约

省略 `meta.legend` 将使用忠实于数据的默认行为：`auto` 仅列出类型化 IR 中实际存在的语义类别。使用 `mode: "all"` 可展示渲染器参考图例，使用 `mode: "hidden"` 可移除整个图例。在 `entries` 下，仅允许使用所选模式 Schema 列出的键；每个键接受 `label`、`visible` 或两者兼有。`visible: true` 可显示尚未使用的受支持约定，`visible: false` 则隐藏该条目。`hidden` 模式不可被覆盖。

标签覆盖仅改变读者看到的文案。严禁从正文中推断类别，也不得用图例弥补缺失的节点、状态、消息或数据流。长标签会经测量后按确定性规则换行。Architecture 的隐式自动 `viewBox` 会基于同一套实测占用空间动态扩大，自动 ERD 画布也采用相同方式计算尺寸，从而确保默认图例始终包含在生成内容内。为保持向后兼容，未声明 `meta.legend` 的旧文档若无法在显式 `viewBox` 中容纳隐式自动图例，可将其省略；这不会改变其类型化拓扑。如果 ERD 显式编写了 `meta.viewBox`，则会保留该固定区域并报告容量情况，而不会丢弃图例。一旦显式添加 `meta.legend`，图例展示即成为有意且严格的契约：若解析后的标签无法容纳在所编写的 `viewBox` 内，请精简或隐藏标签，或依据输出的诊断信息扩大 `viewBox`。

<a id="language-consistency"></a>
## 语言一致性

遵循 [first-draft language guidance](authoring-defaults.md#presentation-and-modes) 和 [schema rules for locale and translations](../schemas/README.md#files)。对于双语图表，通过明确请求选择一种主要查看器语言，然后提示顺序或对话主导。

`meta.locale` 仅控制渲染器拥有的阅读器表面：`<html lang>`、文档标题后缀、默认 SVG 描述和焦点标签、默认图例标签以及固定的查看器控件、状态、辅助功能名称和错误。它从不翻译创作的内容。将主要语言分别应用于标题、副标题、节点和关系副本、边界、车道、组、图例标签覆盖和卡片。

检查 `locales/manifest.json` 是否有捆绑标签。区域和脚本变体是不同的，因此 `zh-Hant`、`es-MX` 和 `ko-KR` 需要翻译。将键和占位符与 `locales/en.json` 匹配。每条消息解析为：有效 `meta.translations` 值 → 所选捆绑目录 → 英语。对于捆绑的语言环境，仅提供图表需要更改其措辞的键；语言的其余部分被保留。省略该字段或提供 `{}` 意味着不覆盖。对于没有捆绑目录的语言，请在此处提供目录。重复使用 `examples/locales/` 或之前审阅的目录中的合适翻译，翻译缺失的键，并使用英文源检查键和占位符。

未知键名或占位符不匹配的值将被拒绝，并回退保留较低优先级的消息；此类问题会在 stderr 中报为 `i18n/invalid-translation`，并在 `validate --json`、`deliver` 与 `finalize` 回执的 `diagnostics[]` 中作为警告出现。非英文区域设置下仍解析为英文的键会报为 `i18n/translation-coverage`，同时列出缺失键及其英文原文；只需补齐这些键即可修复缺口。覆盖率衡量的是最终解析后的语言包，而非覆盖对象本身的大小。

若针对用户要求的语言无法提供 `meta.translations`，请不要填写既无内置语言包又无译文支持的 `meta.locale`。应保持所有面向读者的编写文案使用所要求的语言，省略 `meta.locale` 让渲染器安全地回退至英文，并明确告知用户固定的交互查看器（Viewer）界面与 `<html lang>` 仍为英文、当前产物尚未完全本地化。该回退仅适用于渲染器自有界面，绝不允许编写内容回退为英文。严禁静默用 `zh-CN` 替代其他语言或中文变体，也严禁在未经披露的情况下使用未经审阅的 `meta.translations` 机翻值。

请原样保留精确的产品名、代码标识符、命令、协议、API 路径与环境名。这些术语可在本地化文案中保留英文，但周围的解释性正文仍须使用所选语言。渲染器自有的默认图例标签跟随 `meta.locale`；仅当图表需要不同的领域措辞时才编写 `meta.legend.entries.*.label` 覆盖项，并保持该覆盖文案使用主要语言。

<a id="visual-preset-default"></a>
## 视觉预设默认值

默认省略 `meta.visual_preset`。此时渲染器会在浅色与深色模式下均以 `classic` 打开图表。配色模式与视觉预设是相互独立的查看器状态：切换 Light / Dark 时必须保留当前预设。仅当用户明确要求对应视觉风格时，才编写 `signal-flow`、`blueprint`、`editorial`、`sketch`、`pastel`、`playbook` 或 `notebook`。

<a id="engineering-profile-default"></a>
## 工程档位默认值

普通系统架构图应省略 `meta.engineering_profile`。仅凭出现区域、集群或安全边界等措辞，并不足以启用工程档位。仅当用户明确要求生产部署拓扑、职责交接或 fail-closed 部署审查，且源事实已知时，才启用 `deployment-ownership`。一旦启用，严禁仅仅为了通过校验而移除工程档位；请修复所编写的事实或如实报告诊断结果。

<a id="title-hierarchy"></a>
## 标题层级

只使用一个简洁标题，让图表本身承载解释信息。默认省略 `meta.subtitle`，且绝不要用它复述标题、节点、连线或卡片内容。仅当用户明确要求副标题时才添加一行简短辅助说明；省略或留空副标题不得在生成的查看器中留下空白视觉行。

<a id="executable-geometry-rules"></a>
## 可执行几何规则

为笔记本电脑与外接显示器生成单一响应式产物，保留所编写的 SVG/viewBox、比例、语义几何结构以及正常文档流。当完整图表需要更多高度时，使用有意义的内容行并遵循 Reader 声明的可读页面滚动行为；视口适配不授权篡改拓扑或缩小字号。

- 节点锚点起始于各边中点。`left`/`right` 改变水平端点；`top`/`bottom` 改变垂直端点。对于自动路由的 Architecture 关系，若无遮挡且相对的端口轴向偏移小于 16px，并且两端均保留 16px 角部留白（corner gutter），它们可共享同一条水平或垂直轴。若仅有一端属于分散端口组，则只移动未共享的另一端；两端均处于分散状态的关系会保留各自独立端口与外侧桥接，除非一对互逆相对的关系能够在保留端点间距、标签及所有周边路由与障碍物净空的前提下共同使用两条独立直线通道。
- 边（side）代表方向契约。首段与末段路由线段必须垂直于该边，并按指定方向向外引出/向内接入。
- 在架构图与数据流图中，显式设置 `route: "straight"` 表示请求单条直连线段；当端点边未固定时，该线段可以是斜线。产物检查器会保留这一意图，但显式边、不透明节点净空及其他质量门禁仍同样适用。`via` 优先级更高，并保留既有规则（包括数据流图要求 `via` 线段正交）。
- 自动端口分散（Automatic Port Spread）是架构图、工作流图与数据流图的默认渲染行为。共享的自动端点会按确定性且对称的方式分散排列，并保留 16px 角部留白。该机制不适用于时序图消息、单条关系，或显式设置了 `via`、`channelX`、`channelY`、`labelAt` 或非 `auto` 路由的关系。
- Showcase 路由节奏：每条非零线段长度至少为 8px；每条内部线段长度至少为 16px。当分散端口近似平行时，渲染器会使用 24px 端点短桩与 16px 外侧桥接，而不会生成极小的折角（dogleg）。
- Showcase 路由紧凑度：显式编写的 Architecture 路由若同时满足“正交长度达到避障合法路由的 2.5 倍及以上”、“多出至少 200px”且“存在控制点超出内容包络至少 96px”，将触发 `composition/excessive-route-detour` 失败。诊断证据会记录两条路径的长度、比率、超出值、边界以及偏移量。请移除不必要的 `via` 或将报错走廊向内移动，而非盲目扩大画布。若相关关系在同一外侧走廊上重叠至少 32px，则视为有意的总线（bus）设计，仍判合法。
- 仅在语义毫无歧义时允许共享端点走廊。无关共线重叠达到或超过 8px 时，showcase 校验会失败。
- 穿过容器边界是有意为之的几何行为，但长距离贴合结构边界走线则不允许。
- 连线穿过无关的不透明节点始终属于硬性失败，不受质量档位（`qualityProfile`）影响。

<a id="explicit-via-coordinates"></a>
### 显式 `via` 坐标

使用解析后的出发锚点 `S = [sx, sy]` 与到达锚点 `T = [tx, ty]`。锚点起始于各边中点，但自动路由与自动端口分散会按上文所述移动它们；切勿假定从自动路由复制出的锚点等同于新编写显式路由的锚点。显式 `via` 路由不参与自动端口分散。

对于首个路径点 `F = via[0]` 与末个路径点 `L = via[via.length - 1]`，请遵循以下对齐与方向规则（SVG 中 y 轴向下递增）：

| 边 | 出发（`fromSide`）：`S` → `F` | 到达（`toSide`）：`L` → `T` |
| --- | --- | --- |
| `top` | `F[0] === sx`, `F[1] < sy` | `L[0] === tx`, `L[1] < ty` |
| `bottom` | `F[0] === sx`, `F[1] > sy` | `L[0] === tx`, `L[1] > ty` |
| `left` | `F[1] === sy`, `F[0] < sx` | `L[1] === ty`, `L[0] < tx` |
| `right` | `F[1] === sy`, `F[0] > sx` | `L[1] === ty`, `L[0] > tx` |

例如，给定底部出发锚点 `S = [180, 160]` 与左侧到达锚点 `T = [360, 260]`，以下关系片段会向下引出并向右进入目标节点：

```json
{
  "from": "source",
  "to": "target",
  "fromSide": "bottom",
  "toSide": "left",
  "via": [[180, 200], [300, 200], [300, 260]]
}
```

完整路径为 `[180, 160] → [180, 200] → [300, 200] → [300, 260] → [360, 260]`。若仅将首个路径点改为 `[200, 200]`，出发线段会变成斜线；若改为 `[180, 120]`，虽然 x 坐标对齐，但线段会向上穿过源节点内部而非从底部向外引出。两种改动均违反 `fromSide: "bottom"`，并触发 `clean-flow/endpoint-side-direction`。此示例仅说明端点方向约束：完整路由仍须避开无关节点，并满足上文其余几何规则。

<a id="spacing-and-labels"></a>
### 间距与标签

在 showcase 级别的 Architecture 中，未固定位置的连接标签在无碰撞时保持默认位置。若发生碰撞，渲染器会沿现有路由尝试一组有限的邻近位置，在解析后的画布内避开节点、边界标题、其他标签与其他路由。显式设置 `labelAt`、`labelDx`、`labelDy` 或 `labelSegment`（包括设为零）会禁用这一回退机制。路由与拓扑保持不变；若附近无净空位置，校验将报告原始碰撞。在添加手动控制项前，请先通过 `--layout-json` 查看解析后的标签位置。Standard 档位保留既有行为。

间距建议指的是方框之间的净空距离，而非中心距。宽度为 165px 的节点若中心距为 200px，净空距离仅剩 35px。

关系标签需满足：

```text
clear gap > label mask width + 8px breathing room
label mask width ≈ 6.5px × ASCII units + 13px
CJK characters count as two units
```

关系标签属于语义数据。若间距不足，请依次移动标签、调整路由或间距，再在保留语义的前提下精简措辞。仅当两端节点已完全隐含该含义，且标签不承载协议、动作、方向、同步/异步行为或跨边界机制时，才可省略文案。请保留所有有意义的标签，严禁把删除标签当作间距修复手段。如果某条关系因两端已完全隐含其含义而在起草时就未加标签，请说明文案冗余的原因；这是语义编写选择，而非间距修复。在 workflow v2 中，请先让编译器按实测遮罩分配空间，再根据诊断施加 `labelAt`、`labelDx`/`labelDy` 或 `labelSegment`。每次仅调整一个诊断指向的几何控制项，除非多条边共享受限走廊；在那种情况下，请依据实测几何规划最小的联动修改并一并验证。Architecture、workflow、sequence、dataflow 与 lifecycle 均可通过 `validate <type> <candidate.json> --layout-json` 输出布局证据（sequence/dataflow/lifecycle 会报告节点框与边路由点）；其余类型请使用校验诊断与渲染后的 SVG 几何进行判断。添加手动路由前，请先确认是否存在不必要的代理添加控制项导致自动端口分散被禁用；请保留用户要求的路由意图。务必依据上述实测净空规则计算，而非猜测坐标。

<a id="repair-evidence"></a>
### 修复证据

对于 architecture，`validate architecture <input.json> --layout-json` 会输出解析后的组件框、边界框、连接点与标签位置。可测量的被拒布局同样会返回这些字段，并包含 `ok: false`、`contract: "archify-architecture-layout-v1"`、诊断信息及退出码 1。这仅作为修复证据，不代表产物被接受，且不会写入 HTML。格式错误输入或实现异常仍返回不含布局信息的普通失败回执。所有原生图表类型均支持 `validate <type> <input.json> --layout-json`；每份报告包含 `ok`、`diagram_type`、`viewBox` 及该类型的实测元素几何信息（workflow、sequence、dataflow 与 lifecycle 为节点与边路由；其余类型为实体、类型、阶段段或条形）。若工具需要同时获取两种结果，可执行 `validate <type> <input.json> --json --with-layout`：通过时的回执会在一次渲染中同时给出 `--json` 判定结果，并在 `layout` 字段下附带同一份报告。失败的候选草稿仅返回不含 `layout` 的普通失败回执；若需被拒布局证据，请单独使用 `--layout-json`。图文详解页（Explainer）文档无布局报告，并会拒绝该选项。

针对 `layout/boundary-out-of-bounds`，请依据实测越界侧修复。左侧/顶部的负坐标需要向内移动节点；增大 `viewBox` 宽高只能解决右侧/底部溢出。边界可跨多行包裹成员，请保持真实归属关系不变，并在移动成员后重新检查相连路由。

自动 Architecture 画布会把路由点以及节点、边界框和标签一并纳入计算。显式编写的 `viewBox` 始终具有权威性。在 showcase 中，`layout/route-out-of-bounds` 会标出被裁剪的路由点；负坐标需要向内调整路由，右侧/底部溢出也可通过扩大显式画布解决。扩大画布后请重新检查桌面端可读性。

当多条交叉连线或走廊诊断涉及同一批节点时，请先整体审视这些节点的摆放位置，再决定是否添加路由控制项。每次执行一套连贯的修复并校验；零散微调标签无法消除共享的布局瓶颈。请按诊断码、作用对象（`subject`）与阶段（`stage`）对比诊断结果，而非仅看总数。

<a id="repair-order"></a>
### 修复顺序

1. 修复缺失或非法的 `meta.quality_profile` 以及 Schema 错误。
2. 修复节点重叠或越界摆放。
3. 修复连线穿透节点以及端点方向错误。
4. 修复交叉连线、歧义走廊、贴边走线、过度绕路以及路由节奏问题。
5. 依次修复标签与节点、标签与标签、标签与路由之间的净空冲突。
6. 修复超出画布的标签：使用 `labelAt`/`labelDx`/`labelDy`/`labelSegment` 移动标签，或扩大 `meta.viewBox`。诊断建议的 `labelDx`/`labelDy` 值会直接替换原有编写字段，而非在其基础上累加。

每次编辑后，均须按交付契约重新运行完整的 `finalize`；`validate` 仅用于两次 `finalize` 之间的定向诊断。请按稳定的 `code`、精确的 `subject`、实测 `evidence` 和 `supportedFixes` 消费 `diagnostics[]`。若诊断给出了 `labelAt`，请直接使用该坐标，不要自行估算其他偏移量。

若诊断提供了 `evidence.verifiedRepair`，请先阅读其适用条件再动手修改。请对照源码确认引用变更。将列出的所有改动按顺序一并应用到指定文档；同级诊断可能通过路径（`verifiedRepairAt`）或诊断索引（`verifiedRepairIndex`）指向同一组修复。候选草稿校验通过并不等同于确认作者意图，也不能替代定稿验证（finalize）。若未提供修复包，请依据实测证据与受支持建议操作；不要假定每条单独建议都能直接让整图通过。

<a id="mode-placement"></a>
## 模式摆放规则

<a id="architecture"></a>
### 架构

请参考[组合与语义](authoring-defaults.md#composition-and-meaning)选择概览层级或机制细节层级。建立一条清晰的主阅读路径；当所请求的拓扑需要更多空间时，可跨多行有意义地排布。在所选抽象层级下保持概览可读，并在能够解答读者疑问时展开实现细节。仅对真实的所有权、信任域、进程或部署边界进行分组；边界不能替代关系连线。

对于新的架构，在每个组件上将 `"layout": {"mode": "grid"}` 设置为顶层，并使用整数 0 索引 `row` 和 `col`。提供真实的组件和定向连接。当省略像素控件（`pos`、`size`、`origin`、`gapX`、`gapY`、`cellW`、`cellH`、`via`、`labelAt`、`meta.viewBox`）时，渲染器会自动计算精确的大小、间距和布线。例如：

```json
{
  "layout": {"mode": "grid"},
  "components": [
    {"id": "client", "type": "frontend", "label": "Client", "row": 0, "col": 0},
    {"id": "api", "type": "backend", "label": "API", "row": 0, "col": 1}
  ],
  "connections": [{"from": "client", "to": "api", "label": "HTTP"}]
}
```

将提供的绝对位置保留在组件的 `pos` 中。明确的尺寸、连接边、路径点和标签位置继续限制绘图。没有网格的文档保持引擎内部自动放置（切勿将`row`/`col`与`mode: "auto"`混合）。省略布局模式的文档保留其现有的坐标契约。当难以追踪分支时，使用 `validate architecture <source.json> --layout-json` 检查已解析的组件盒和连接路径。

若外部参与者事实上位于系统边界之外，请将其放在边界框外部。边界会绘制为包裹其全部成员的带内边距矩形框，因此请将成员摆放为一个紧凑的轴对齐簇（不要留出空凹槽让非成员落入内边距框内），并让所有非成员位于该框之外；在 showcase 质量下，若边界框吞入了非成员，会触发 `layout/boundary-encloses-non-member`。Standard 档位保留既有接受行为。

<a id="workflow"></a>
### 工作流程

遵循车道、例外路径、自动间距的[Workflow defaults](authoring-defaults.md#workflow)和`evidence.verifiedRepair`。请参阅 [layout and migration](#workflow-layout-contracts) 了解 `readable-v2` 和旧版 `fixed-v1` 几何体。

保持列进展在快乐路径上单调。垂直链内的分叉或循环或具有传出边缘的结果需要显式放置。路线重试和异常返回在主车道走廊之外。对于在共享 `(lane, col)` 中手动放置，请使用不同的 `yOffset` 值，并为矩形、标签和路线留出空间。

<a id="workflow-viewport-repair"></a>
#### Workflow 视口修复

当 `viewer/viewport-overflow` 包含 `workflowLanes` 时，请先检查渲染高度最高的泳道框及其节点跨度，再修改源文件。测量单位为 CSS 像素；节点上方/下方的空间包含泳道标题与路由区域，因此不属于可随意删除的空间预算。Frame ID 对应渲染出的泳道索引。

运行 `validate workflow <source.json> --layout-json`，将这些泳道框与源文件泳道和节点对应起来。检查是否存在大量步骤集中在最后一个逻辑列并使用了很大的 `yOffset` 值。`readable-v2` 会在偏移量周围对称预留空间。当采用同列纵向堆叠、隐式画布且没有绝对路由或标签固定时，它会独立测量每条泳道高度；其余情况为保持兼容性仍保留共享高度几何，详见规范的[泳道测量契约](../renderers/workflow/README.md#readable-v2)。

在所有权与显式几何允许的前提下，将属于同一阶段的单步泳道合并。对于符合条件的纵向链，请一并移除所有可选偏移量。否则，请将步骤重新分配到各逻辑列与有意义的泳道中，同时保持主路径单调推进。必须保留所有必需节点、关系、标签与语义校验。若所有权或绝对固定位置阻止了重排，请如实报告该约束，切勿自动合并泳道或移动固定点。修改 JSON 并交付新 HTML 后，须重新运行浏览器检查并查看首屏；仅静态校验通过不足以确认视口适配。以上内容为修复方向，而非保证可用的固定坐标。

<a id="sequence"></a>
### 序列

对于较长的新建时序图，在标签能放下的前提下，消息间距可尝试 28–30 单位。为备注与阶段边界留出额外空间，并保留已提供的时间信息。

参与者按对话角色排序。消息有其垂直顺序。使用 return/async/security 变体表示含义，而不是装饰；序列不使用自动端口扩展。段的 `from`/`to` 边缘必须与每个水平消息箭头保持至少 4px 距离，包括自消息的返回腿。沿着箭头的边缘使读者无法辨别消息属于哪个阶段，并展示质量报告`sequence/segment-message-border-run`。标准保留其现有的相边界接受行为。

初稿形状：每条消息都需要`from`、`to`、`label`，以及至少160的数字`y`。带有 `payload` 的消息也需要 `id`。 `from`和`to`可以为内部操作指定同一参与者。渲染器绘制一个循环并保留其完整高度、标签和注释空间。循环后为下一个消息标签和任何包装的注释留出空间。参见[Sequence layout budget](../renderers/sequence/README.md#layout-budget)。可选相位带为 `segments[]` 以及所需的 `from`、`to` 和 `label`（无段 `id`）。在参与者身上发明 `pos`/`size` 会导致模式验证失败——仅靠顺序来放置它们。省略 `meta.viewBox`，因此自动高度适合时间轴 + 图例（最小 327px 可读带），而不是固定的 760px 楼层，因此当标签适合时，2–3 参与者将包展开到低于 920px 默认值（4+ 保持在 920px；仍然存在长标签）加宽）。

<a id="dataflow"></a>
### 数据流

阶段（stage）用于表达转换或托管职责。首稿可将可选的 `row` 留空。为汇合（join）节点的每个已核实输入来源提供独立输入连线，并检查穿过中间阶段的绕行交叉连线。为每条数据流提供简洁的标签，说明数据内容或操作动作。请参照[数据流编写默认值](authoring-defaults.md#dataflow)选择视觉约定。

首稿结构：先声明 `stages[]`（每项为一个 `{label}`），再为每个节点赋予整数 `stage`。可选的 `row`（0–4）用于固定槽位；省略 `row` 时会使用该阶段的空闲槽位，并可能重排顺序以减少交叉连线。数据流放在 `flows[]` 中，必须包含 `from`、`to` 及非空 `label`。

在任一质量档位下，省略 `meta.viewBox` 都会让画布宽度自动适配全部阶段与节点（包括显式节点宽度）。宽度按内容加 24px 右侧内边距计算，最小 480px（五个默认阶段仍需约 1068）；左侧溢出仍需通过修复节点解决。显式编写的 `viewBox` 保持固定。Showcase 节点自动增宽、可读字号、内容高度计算、端口桥接以及有界标签定位，仅在同时省略画布与所有节点宽度时才会生效。`--quality` 会覆盖 `meta.quality_profile`；未传时，优先使用环境变量 `ARCHIFY_QUALITY_PROFILE`，否则采用 JSON 中的档位设置。

<a id="erd"></a>
### ERD

将 Schema 对应的 ERD 既视为关系映射图，也视为数据表目录。若数据库模式包含超过 8 张表或 50 个字段，则属于高密度全表结构图：请先使用 `meta.quality_profile: "standard"`，避免为了反复修复 showcase 路由而牺牲完整字段的可见性。将每个物理列写入 `attributes`，保留源 SQL 类型，并以 `SQL_TYPE｜中文备注` 的格式在类型字符串中保留字段中文注释，因为 Schema 没有独立的注释属性。默认交互查看器（Viewer）在 `read` 层级即可展示这些字段行；切勿依赖悬停/聚焦或卡片来呈现物理字段。卡片可用于解释约束、推断关系或领域规则，但绝不能替代字段清单。

在摆放方框前，先依据已核实的表名、注释、模块路径与外键含义将表划分为功能域。将域名写入 `tag`，并为每个功能域分配一块连续的矩形网格单元格——单行、单列或填满的矩形块（不可呈 L 形或对角线排布）——矩形内的每个单元格都须放置该域的一张表。同一 `tag` 的所有表必须聚在一起，严禁在成员间穿插无关表。填满矩形区域的功能域会在其成员表后方绘制带标签的背景带，使读者无需逐框阅读也能看出分组；未填满矩形区域的 `tag` 不会绘制背景带，且因背景带是唯一显示功能域名称的位置，渲染器会报告 `erd/domain-not-drawn`，而不会发布一张无法标出域名的图表。绝对坐标不存在网格单元格，因此带 `tag` 的表必须始终提供 `row`/`col`。将父表/核心表排在靠近共享边界的位置，并将直接子表放在其旁侧或下方。列从左到右阅读、行从上到下阅读，使相邻列之间的外键关系自然形成一条直线走廊。严禁在两个已对齐的锚点之间放置无关实体；虽然路由器可以绕行避开，但无遮挡的直连走廊更短且更易读。关联表（junction table）拥有两个父表：应将其放在两个父表旁侧或中间的单元格，而非放在其中一个父表下方并让其他表夹在它与另一父表之间，同时仍须保证共享其域 `tag` 的每张表都位于同一个实心矩形单元格块内。每条关系必须连接两个不同的实体；自引用（如 `manager_id`）应保留为外键列（可选配一张说明卡片），而不要画成 `employees`→`employees` 的连线。常规分组布局使用 `row`/`col`，仅当诊断指出具体几何问题后才使用显式 `pos`/`via`。

在 `key` 中声明列承担的全部键角色，并在 `references` 中声明真实引用。同一列往往身兼多职——例如关联表的 `tenant_id` 既是主键的一部分，又是指向 `tenant.id` 的外键——因此 `key` 接受单个角色或列表（如 `["pk", "fk"]`）；漏掉任一角色都会少陈述 Schema 的真实语义。多对多关联是模型中的真实事实，请如实表达，并在存在关联表时明确指出。每条关系有两端，每一端各自声明其最大基数，因此 `many`-to-`one` 外键需同时指定 `fromCardinality` 与 `toCardinality`；`fromOptional`/`toOptional` 仅将该端的最小基数从 1 降为 0（可选的 `one` 端读作零或一，可选的 `many` 端读作零或多）；`identifying: false` 用于绘制非识别虚线并接管虚线样式——Schema 会拒绝任何与其冲突并试图画成实线的 `variant`。基数脚标朝向它所描述的实体张开，因此绘制出的符号表示的是该端的最大基数，而非遍历方向。

表边能容纳的端点数量有限：端口分散间距上限为 `(side extent - 32) / (ends - 1)`，而单个基数符号高 14 单位。当关系端点超出可用空间时，会触发 `layout/marker-capacity`，诊断会指明表名、边及解决办法——增加字段以拉高表边、分散关系连线，或降低扇入。严禁通过隐藏基数来掩盖此问题。

当模型需要在笔记本视口内完整阅读时，可为每个功能域各分配一列。带自动画布的高个 ERD 允许纵向滚动以保持字段清晰可读。在长距离关系需要跨越某个功能域的位置，请留出一整格空白网格：穿过被占用单元格的连线会强制折弯，若折段低于内部线段下限则会触发 `composition/short-interior-segment` 失败。

自动画布会按默认图例始终包含在生成内容内的方式计算尺寸；通过 `meta.viewBox` 固定的画布则会报告图例容量，而不会丢弃图例说明。背景带、端口与读者交互契约详见 [`../renderers/erd/README.md`](../renderers/erd/README.md)。

<a id="tree"></a>
### 树

依据分支广度与实测高度选择布局方向。对于较深且较窄的树，可尝试 `"right"`。如果较宽的大纲纵向拉长至多屏，请对比 `layout.direction: "down"`（默认），并检查标签是否保持清晰可读。请保留用户指定的方向。

树形图回答的是“如何分解？”：全图有且仅有一个根节点，其余每个节点恰好指定一个 `parent`。连线仅表示包含关系，切勿用树形图表达调用、数据流转或跨分支依赖。渲染器不做任何推断：缺失父节点（`tree/missing-parent`）、零个或多个根节点（`tree/root-count`）、父指针成环（`tree/cycle`，同时涵盖挂在环下的所有节点）以及重复 ID 均会被拒绝。子节点按声明顺序阅读。

自动画布高度大于宽度的向右展开树形图，会从根节点附近开始展示并在阅读器中纵向滚动。标签会在词间换行。`collapsed: true` 可让某个分支在交互查看器（Viewer）中初始折叠；但所有导出产物均包含完整树结构。对于真实代码库，请将每个节点锚定到实测路径并附上 `sources`。

当用户要求绘制决策树时，如果每个结果恰好只有一个父节点且条件能放入子节点标签中，请使用 Tree；如果需要带标签的转换、汇合或循环，请使用 Workflow。详见 [`../renderers/tree/README.md`](../renderers/tree/README.md)。

<a id="class"></a>
### 类图

首稿中请省略所有类型上的 `row`、`col` 和 `pos`，并将画布、关系路由、连接边与标签保持未固定状态。包含已核实的方法参数与返回类型。

类图用于解释单个模块内的契约：存在哪些类型、哪些成员对解释至关重要，以及类型之间如何关联。按问题所需选取成员，类型也可以不展示任何成员。每个类型必须声明 `kind`（`class`、`abstract`、`interface`、`enum`、`record`）；除 `class` 外的每种类型都会绘制其 UML 关键字，因此接口不会被误读为空类。对于真实代码库，请让每个类型、成员与关系均有仓库证据支撑，并附上 `sources`。

每条关系均按 `from` -> `to` 解读，其 `kind` 决定了记法：`dependency`（`from` 使用 `to`，虚线空心箭头）、`association`（`from` 持有 `to`，实线空心箭头）、`inheritance`（`from` 继承 `to`，实线空心三角）、`realization`（`from` 实现接口 `to`，虚线空心三角）、`composition` 与 `aggregation`（`from` 为整体，实心或空心菱形画在 `from` 端）。实现关系必须由非接口指向接口；继承关系不得跨越接口边界；继承环路将被拒绝。

渲染器会测量类型尺寸并尽量将超类放在子类上方。兼容的自动泛化关系可共享同一条带单个三角箭头的层级总线。成员绝不会被截断：类型会随最宽成员增宽至 `layout.typeMaxW`，更长的成员则在参数边界处换行。添加手动行之前，请先用 `validate class input.json --layout-json` 检查实测换行与所选网格单元。如需固定位置，请为每个类型同时指定 `row` 和 `col`，或指定绝对坐标 `pos`。如需复现自动分配的网格单元，请复制其 `row`、`col` 以及报告中的 `layout`（包括 `typeMaxW` 和 `gapY`），并在每次运行时将环境变量 `ARCHIFY_CLASS_REPLAY` 设为报告返回的 `replay` 值，以还原按列标签间距与按类型标记净空；手动编写网格时则省略该环境变量。详见 [`../renderers/class/README.md`](../renderers/class/README.md)。

字段放入 `attributes[]`，操作放入 `methods[]`。`parameters` 写成如 `"msg: Message"` 的单一字符串，返回类型写入 `returns`。枚举成员作为仅含 `name` 的属性记录。关系必须包含 `from`、`to` 与 `kind`，`id` 可选。

<a id="timeline"></a>
### 时间轴

仅在确有语义区分时保留单事件泳道。当不同时间戳很少时，若压缩坐标轴将一段短间隔拉长到整页，可尝试对比更窄的 `layout.width`。同时发生的事件保持在同一时刻。

时间线回答“什么时候发生的事情，相隔多远？”。每个事件都需要一个 ISO 8601 `at` 以及明确的 `Z` 或 `±HH:MM` 偏移量；没有时间戳的时间戳会被拒绝而不是被猜测。 `meta.timezone`（IANA，默认`UTC`）是刻度和标签的显示时钟，轴标题说明了它。对于没有一天中的时间的里程碑，将每个 `at` 写为日历日期 (`YYYY-MM-DD`)：然后在没有时钟、偏移或区域的整天中绘制时间线，并且 `meta.timezone` 被拒绝 (`timeline/date-only-timezone`)。一条时间线使用一种形式；混合日期和时间戳失败`timeline/mixed-time-precision`。 `meta.evidence` 是必需的：`observed` 用于记录的事件（日志、git 历史记录、寻呼机记录），`illustrative` 用于解释性输入。切勿将发明的或近似的时间标记为观察到的时间，也切勿用输入不包含的事件来填补空白。

使用 `lanes` 表示来源或类别（发布、监控、响应）；定义后每个事件都必须指定一条泳道。事件的可见文案字段为 `title`（而非 `label`）。`kind`（`default`、`change`、`alert`、`action`、`recovery`）仅控制卡片着色；捏造如 `milestone` 之类的值会导致 Schema 校验失败。无论编写顺序如何，事件都会按时间先后绘制，同时或相近事件会堆叠展示。默认情况下，超过中位间隔 8× 且占总跨度 10% 的静默期会被绘制为固定宽度断轴，并标出省略时长；设置 `layout.breaks: "none"` 可保持单一等比例时间轴。详见 [`../renderers/timeline/README.md`](../renderers/timeline/README.md)。

<a id="waterfall"></a>
### 瀑布

选择能体现嵌套工作或性能瓶颈的端到端时间窗口。若直接子 span 之间存在显著空隙，请核实埋点完整性或解释未归因耗时。务必保留实测 span；仅凭空隙本身不能断言存在空闲时间或隐藏操作。

瀑布图回答的是“一次请求、任务或代理运行的时间花在了哪里？”。每个 span 包含 `id`、`name`、`start`，以及以 `meta.unit`（`us`、`ms`、`s`；默认 `ms`）为单位的 `end` 或 `duration`，并可选填 `parent`、`status`、`service` 与 `detail`。条形位置与长度仅由这些数值决定。`meta.evidence` 为必填项：`measured` 仅用于有记录的耗时数据（trace 导出、日志、profiler、计时运行），否则填 `illustrative`。严禁根据代码结构推断耗时，也严禁将估算数值标为 `measured`。

没有记录结束时间的 span 必须标记为 `status: "incomplete"`，渲染器会将其绘制为延伸至最后一个已记录时刻的开放下界。相互矛盾的 `end`/`duration`、结束早于开始、缺失父节点或父节点成环均会被拒绝。条形百分比始终相对于“总墙钟耗时”计算。父子耗时为包含关系，绝不可相加。除非输入中明确声明了依赖关系，否则不要标记关键路径或等待时间。详见 [`../renderers/waterfall/README.md`](../renderers/waterfall/README.md)。

成功执行 `finalize` 后，`timingReviewRecommendation` 会报告已完成直接子 span 之间、至少占父 span 总耗时 25% 的最长内部空隙。该提示不会改变追踪数据或门禁结果。

<a id="lifecycle"></a>
### 生命周期

按照守卫的[Lifecycle defaults](authoring-defaults.md#lifecycle)，尝试身份并重试交接。任何传出转换，甚至 `failed` → `queued`，都会删除状态的最终边界。

Schema v3 是生命周期图（lifecycle）的唯一契约。`mainPath` 按顺序列出从初始状态出发的正常主路径；每一对相邻状态都必须存在转换。渲染器接管全部几何布局：主路径排成一行，指向更早阶段的回退转换（或跳向更远阶段的跨越转换）成为上方弧线，其余状态按距离主路径的步数逐层向下排列在各自源分支状态下方。仅当等效退出的标签、备注和变体完全一致，且至少有两个主路径阶段唯一构成一个符合该目标的组时，这些退出才共享同一条箭头：连续阶段会获得复合外框，非连续阶段会共享总线。其他退出保持分离，包括原始转换上带有不同备注的情况；切勿为了强制共享而删除或复制备注。生命周期图不存在泳道、列、尺寸或路由控制项。布局重试会保留转换文本的最小间距，并在主路径行最小宽度超出原始文本可读性预算时停止继续加宽；最终的宽度与标签净空校验仍照常生效。

将主路径控制在读者易于跟踪的关键阶段内（约不超过六个状态），并保持转换标签简短。

状态可通过 `group` 指明所属分组，顶层 `groups[]` 声明每个组的 `id` 与 `label`。分组标签会成为该状态的读者上下文行，因此无需额外几何框即可表达归属。引用了未在 `groups[]` 中声明的 `group` 会报结构错误。

按希望读者关注的重点选择每个状态的 `type`，它会决定配色与默认图标：等待人工、时间或输入停顿用 `waiting`，评审或分支点用 `decision`，成功或失败结果用 `success` 或 `failure`，搁置状态及其他结果用 `neutral`，外部方持有工作时用 `external`，其余用 `active`。从 Mermaid `stateDiagram` 迁移时，`[*] -->` 对应 `mainPath` 的首个状态，带 `--> [*]` 的状态为结果状态（`success`、`failure` 或 `neutral`；若无其他出边则绘制为终态），`<<choice>>` 对应 `decision` 状态。复合状态 `state X { ... }` 需展平为内部子状态，并用同一标签为每个子状态重复其退出转换；共享该退出的连续主路径阶段会被自动加框。并发区域（`--`）没有对应的 lifecycle 形式：请为每个区域各画一张生命周期图。

<a id="repository-evidence"></a>
## 仓库证据

当图表需要反映真实代码时，编写前应先核查仓库入口点、运行时边界、存储、传输协议与部署配置，仅记录实际验证过的证据。每种图表类型的 `render`、`validate`、`deliver`、`preview`，以及 architecture 的 `compare` 和 workflow 的 `migrate` 均接受 `--repo-root <path>`；所有模式都以相同方式校验 `meta.repository`、节点 `sources` 与关系 `citations`。迁移带源码证据的工作流时必须传入相同的 `--repo-root`，以便在替换目标文件前先完成候选草稿校验。严禁仅凭文件位置相近或命名相似推断运行时因果关系。

声明`meta.repository.url`和一个完整的40字符`revision`，然后将`sources`附加到模式的节点集合（架构`components[]`、工作流和数据流`nodes[]`、序列`participants[]`、生命周期`states[]`、ERD`entities[]`、类） `types[]`、树`nodes[]`、时间线`events[]`和瀑布`spans[]`），以及仓库相关`path`、可选`line`、`end_line`和`label`。显式关系接受`citations`下的相同引用。参见[Evidence by diagram type](repository-authoring.md#evidence-by-diagram-type)。验证会在该提交时读取 blob，独立于工作树编辑。验证会忽略本地 Git 替换引用，包括由 `GIT_REPLACE_REF_BASE` 选择的引用，并始终读取固定 SHA 处的原始对象。它不会更改仓库配置或删除替换引用。每个链接模式都需要匹配的本地源、可用提交、有界路径、blob 和有效行范围。验证是本地的，不会发出远程请求；它既不规定公共可用性，也不规定当前读者的访问权限。

`link_mode` 默认为 `web`。GitHub、Gitee 与 GitLab 的 HTTPS 仓库地址会生成固定版本链接；公共托管域名 github.com、gitee.com 和 gitlab.com 会自动识别对应平台。在这三个域名上，标准 Git SSH 地址同样会生成 HTTPS 网页链接。可选字段 `provider: "github"`、`"gitee"` 或 `"gitlab"` 必须与公共域名一致。自建 GitLab 实例需显式声明 `provider: "gitlab"`；Archify 绝不会联网探测其托管平台。既有 GitHub 声明与默认交付回执字段均保持兼容。

GitLab URL 允许包含嵌套组（`group/subgroup/project`）。源码链接格式为 `<url>/-/blob/<revision>/<path>#L<line>-<end_line>`，仓库链接格式为 `<url>/-/tree/<revision>`。带行号范围的 Markdown 源码（`.md`、`.markdown`）会链接到纯文本视图（`?plain=1`），以便高亮引用行而非显示渲染后的文档。与 GitHub 相同，GitLab 仓库路径比较不区分大小写。

```json
{
  "url": "https://gitee.com/team/service",
  "revision": "0123456789abcdef0123456789abcdef01234567",
  "provider": "gitee"
}
```

```json
{
  "url": "https://git.example.com/platform/payments/service",
  "revision": "0123456789abcdef0123456789abcdef01234567",
  "provider": "gitlab"
}
```

对于内网或不受支持的托管平台，请选择 `link_mode: "local-only"`。交互查看器（Viewer）会保留 `SRC` 标记、可搜索文件路径、行号范围与版本标签，但不会生成仓库或源码超链接；证据回执中会新增 `linkMode: "local-only"`。`url` 仍为必填项，用于声明预期的 origin 标识——`local-only` 禁用的只是链接生成，而非身份校验。不支持没有 origin 的仓库。

```json
{
  "url": "http://git.internal:3000/Platform/Services/service",
  "revision": "0123456789abcdef0123456789abcdef01234567",
  "link_mode": "local-only"
}
```

`local-only` 接受 HTTP(S)、`git@host:path` 与 `ssh://git@host[:port]/path` 地址（包括嵌套命名空间）。请声明不含凭据的地址；本地检出 origin 上的 HTTP(S) 凭据在身份比对时会被忽略，并在诊断信息中脱敏。主机名比较不区分大小写；除 GitHub 与 GitLab 外，仓库路径保留大小写。末尾斜杠会被归一化移除。仅 GitHub、Gitee 与 GitLab（gitlab.com 或显式声明 `provider: "gitlab"` 的主机）会归一化末尾 `.git`，并将同一主机上的标准 HTTPS/443 与 Git SSH/22 视为匹配；不推断其他主机或端口上的 GitLab SSH 端点。对于其他主机，请填写实际克隆地址：传输协议、端口、`.git` 后缀以及远端相对路径与绝对路径均必须一致。例如，`git@host:Team/repo` 不同于 `ssh://git@host/Team/repo`，而 `git@host:/Team/repo` 与后者匹配。SCP 风格路径会保留字面量百分号转义，URI 路径则会将其解码。系统不会猜测 SSH 主机别名及平台特有的浏览/克隆前缀。当前版本尚未实现 Gitea/Forgejo/Bitbucket 网页链接；在有经过测试的链接提供器之前，请使用 `local-only`。未知 web provider 会报诊断错误，而不会输出猜测的链接。

<a id="hand-placed-fallback"></a>
## 手工摆放兜底方案

仅当没有任何渲染器可运行时使用。请从 `assets/template.html` 起步，保留语义 CSS 类名，维持内联 SVG/无障碍结构，并执行交付视觉检查清单。严禁引入破坏深浅色一致性（dark/light parity）的内联字面量颜色。

<a id="node-icons"></a>
## 节点图标

对于特定领域的图表，可在 architecture 的 `components`、workflow/dataflow 的 `nodes`、sequence 的 `participants` 或 lifecycle 的 `states` 上设置可选的 `icon`。[图标目录](../schemas/common.schema.json#/$defs/nodeIcon)包含面向智能体的 `bot`、`terminal` 和 `tool`，面向服务的 `gateway`、`cache` 和 `queue`，以及面向产品操作的 `bookmark`、`edit` 和 `search`。

在卡片上，图标位于标题、可选副标签与标签的左侧。使用 `icon: "none"` 可将该空间归还给文字；省略 `icon` 则保留类型默认图标。Lifecycle 的 `start`、`active` 与 `neutral` 状态默认无图标，除非它们是终态（此时会显示停止图标）。渲染器会将图标符号内嵌至 SVG 中，且仅接受目录中存在的名称。

节点类型依然决定配色与语义分组，品牌标记保持独立。例如在假期工作流中，可将 `type: "backend", icon: "calendar"` 与 `meta.legend.entries.backend.label: "假期"` 搭配使用，并用 `icon: "briefcase"` 配合恰当的图例标签表示调休补班。请保持节点标签本身语义清晰：图标仅作装饰用途，对辅助技术隐藏。

完整的假期规划工作流示例见[假期规划](../examples/holiday-planning.workflow.json)。
