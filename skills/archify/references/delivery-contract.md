<a id="delivery-contract"></a>
# 交付契约

<a id="failed-finalize-and-candidate-repair"></a>
## 定稿验证失败与候选草稿修复

`finalize`停在第一个非通行门处。从紧凑的 stdout 或 `evidence.summaryReceipt` 开始。仅打开完整的边车以查找丢失的修复证据。

- 在几何之前修复`meta.quality_profile`和模式错误。四项检查涵盖基本验证。 Showcase 要求全部九项检查、零构图错误和零警告。
- 密集全模式 ERD 可以使用 `standard` 进行其第一次全场传递。要求零结构错误、无边缘通过节点故障、完整的字段行和可读的分组网格。记录构图警告。
- 使用 `--candidate-sha256` 验证摘要并关闭自动编辑。即使出现故障，也能保持冻结输入完好无损。仅将授权的更正应用于没有先前摘要的新副本。

<a id="citation-repair"></a>
### 引文修复

当所有初始诊断均为 `repository-evidence/line-out-of-range` 时，只有没有 `--candidate-sha256` 的可编辑的候选草稿者才能获得一次自动重试。对于规范 JSON（`JSON.stringify(parsed, null, 2)` 加 LF），如果起始点存在，`finalize` 可能会将 `end_line` 缩小到最后固定的行。其他格式、无效启动、文件丢失和混合故障需要作者修复。亲自验证引用的事实。

检查 `autoRepair` 是否有更改的范围和哈希值。通行证保留维修。失败时，`specification` 和诊断描述重试。检查`autoRepair.outcome`是否恢复。保留外部编辑并在重试之前检查 `restore-failed` 结果。抛出的异常可能会留下旧的回执。只有完成的传递命令才算数。

<a id="repair-an-editable-candidate"></a>
### 修复可编辑的候选草稿

1. 对于`input/read`，找到相对于工作目录的可读文件。保持其内容不变。 `--repo-root` 仅定位源证据。
2. 对于失败的验证，请编辑由诊断命名的连接邻域。保留语义、有意义的标签、证据和商定的拓扑。仅当缺少测量值时才使用 `--layout-json`。对于工作流程 v2，请使用稳定的编译器回执。
3. 对于共享节点的多条路线，制作一个[placement repair](architecture-layout-repair.md)。回流阻塞的主路径并保持清除不相关的几何图形。在视口修复之前保存最佳的路线检查布局。如果出现新的冲突，请将其恢复并解决剩余的画布或文本约束。
4. 以相同的有效质量重新运行完整的`finalize`。将 `--quality standard` 或 `--quality showcase` 与 `meta.quality_profile` 匹配。包括用于仓库工作的`--repo-root <repo-root>`。省略前面的任何`--candidate-sha256`。对于来自其他候选人的现有浏览器证据，请对 `finalize` 和 `visual-check` 使用新的 `--out-dir <output-stem>.review-<revision>`。
5. 按代码、主题、阶段和证据跟踪每个问题。仅较低的计数并不能证明取得了进展。新的问题开始它们自己的顺序。两次集中维修后，检查测量的几何形状或相关合同。经过一次基于证据的重试后，报告具体差距。

仅使用独立的`validate`进行集中诊断，使用`--repo-root`进行仓库工作。在`candidateFrozen: true`上运行`nextAction.arguments`，仅替换`<output.html>`，无需编辑、重新验证或重读。针对这些冻结字节重试环境或证据失败。经过衡量的编辑原因会创建一个新的候选草稿，需要完整的`finalize`，而无需旧的哈希值。

<a id="batch-delivery"></a>
## 批量交付

可以并行调研仓库并分别写出独立的候选 JSON 文件。但执行时须按**输出 HTML 所在的物理目录**对任务分组；在同一组内，必须**串行**执行完整的 `finalize` 与 `deliver` 调用。即使文件名不同或使用了符号链接路径，也必须等待前一条命令退出后再启动下一条。若要并发交付，请为每个工作进程分配彼此独立的物理 HTML 目录和独立的审查证据目录（省略 `--out-dir`，或为每个工作进程传入不同路径）。`finalize --out-dir` 只会迁出审查证据，HTML 目录锁仍保留在原处。

目录锁会以 `delivery/concurrent-attempt` 拒绝竞争写入方。请等待持锁方完成，再按顺序重试被阻塞的命令；期间保持锁文件、日志和溯源信息原样不动。所有权校验与陈旧锁恢复规则见[验证与交付](#validate-and-deliver)。

<a id="validate-and-deliver"></a>
## 验证与交付

`render` 以及直接调用的渲染器入口会将分类后的编写失败打印到 stderr（可读诊断信息），并以退出码 1 结束。输入读取或 JSON 解析失败使用 `input/read` 或 `input/json-parse`；输出文件系统失败使用 `output/write` 并指明输出路径；Schema 与布局失败沿用既有规则代码。需要机器可读回执时，请使用公开接口 `validate --json` 或 `deliver --json`；`render` 没有 `--json` 参数。非预期的实现故障在人类可读模式下保留调试信息，在机器回执中统一归为 `internal/unclassified`。

声明的本地图文详解页（Explainer）图表数据文件与原生图表规范文件均属于受保护输入（包括其物理别名）。交付和定稿验证会拒绝任何可能覆盖这些输入的伴随文件，即使在资源准备阶段失败也是如此；无法检查的草稿不会发布失败证据。

<a id="verified-delivery-and-finalization"></a>
### 验证交付和最终确定

每次修复后，直接在完整的第一个候选对象上运行 `finalize`。

```bash
node bin/archify.mjs finalize <type> <candidate.json> <output.html> --quality showcase --json
```

对于冷冻候选人的独立交付，请使用相同的有效质量。

```bash
node bin/archify.mjs deliver <type> <candidate.json> <output.html> --quality showcase --json
```

`deliver` 渲染私有同目录快照，并且仅在所有产物检查通过后才替换目标。验证 SHA-256 以及`specification` 和 `artifact` 的字节计数。检查前，发货嵌入所需的[update notice](update-awareness.md)，记为`updateNotice`。打开页面并复制本地化提示可以离线工作。

每次尝试，`finalize` 都会重用来自一个已验证的`deliver` 的嵌入式验证。只有[bounded citation repair](#failed-finalize-and-candidate-repair)可以自动重试完整序列。冻结的候选人永远不会进入重试。提交后，它会严格运行`check --require-provenance`，然后运行`browser-check --require-provenance`（对于原生图表或带有`--browser-check`的解释器）。每次尝试都会在第一个失败或跳过的阶段停止。稍后检查失败不会撤消交付。

- 读取紧凑的标准输出或`<output-stem>.finalize-summary.json`以获取门、产物标识、诊断和路径。 `diagnosticSummary.omittedByCode` 计算隐藏条目。
- 当要求审核或紧凑证据无法指导维修时，请使用`<output-stem>.finalize.json`作为阶段回执和时间安排。
- `--out-dir` 移动两张回执。 `--receipt <path.json>`覆盖完整路径并派生`<path>-summary.json`。 HTML 都没有移动。
- `visualReview: "not-requested"` 意味着没有捕获或感知审查。 `visualReviewRecommendation` 是建议性的。在默认视口中追踪 `affectedRoutes`（最多八对交叉路口和八条绕道）。对于截断的列表，请参阅严格检查中的`composition.routeReview`。检查`directCorridorBlockers`是否有中间节点。对于阻塞的路径，请在调整标签或端口之前遵循[Architecture layout repair](architecture-layout-repair.md)。

通过的 `validate --json`、`deliver` 或 `finalize` 回执中可能包含 `severity: "warning"` 的 `diagnostics[]` 条目，用于提示交互查看器（Viewer）的本地化回退（`i18n/*`）。这些警告不会阻断任何门禁。当产物需要完整本地化时，请依据其 `evidence` 修复列出的键，并重新运行 `finalize`。

对于实测存在大面积未使用前导空白区的自动布局 Architecture 图，精简回执可能包含 `layoutReviewRecommendation`。其 `composition.leadingSpace` 证据计入了节点、边界标题、连线与标签。请检查该空白区是否有意留出；如非刻意，请在保留语义及用户固定几何位置的前提下重新排布连通场景，然后重新运行 `finalize`。该建议不改变任何门禁或退出状态，也不要求截图。固定画布或测量不确定时不会给出此建议。

路过的当地人`finalize`覆盖了所有四个门。没有 `--browser-check` 的 Explainer 记录该阶段的 `not-run`。仅根据明确请求重放各个命令，以进行集中诊断或恢复。切勿在发生故障后将保留的旧产物视为当前产物。

私人Chrome只有在严格检查通过后才开始。完整阶段回执包括`execution: "in-process"`和等效的独立`command`。

当作者拥有锁时，HTML和 sidecar 提交可以回滚。检查保留的暂存和备份的诊断。中断的提交可能会留下日志，而检查器则无法关闭。失败的尝试永远不会调用开启器或授权捕获。即使提交后，`delivery/lock-release`也意味着失败。在信任该对之前先解决锁定问题。

请在 `deliver` 退出 0 后运行严格 `check`，并仅在该严格检查退出 0 后才运行 `browser-check` 或可选的 `visual-check`。一旦存在失败标记、恢复日志或交付锁，每个检查器都会在接受保留下来的 HTML 前失败；请报告诊断信息，并先完成一次成功的恢复交付，再收集新的浏览器证据。

<a id="static-path-diagnostics"></a>
### 静态文件路径诊断

静态`check`支持`M/L/H/V/Q/Z`及其相对形式。 `A/C/S/T`触发`artifact/svg-path-unsupported`。无效语法触发`artifact/svg-path-malformed`。两者都添加了 `svg_path_data` 并且检查失败。使用从一开始的 `pathIndex`、`role`、`id`、`command`、`reason` 和 `tokenOffset`（解码后的 `d` 中从零开始的 UTF-16 偏移量）定位源。

<a id="evidence-boundaries"></a>
### 证据边界

1. `deliver` 证明确定性产物检查已通过以及字节身份一致。
2. `browser-check` 在不截图的前提下，从完全相同的产物收集必需的自动化浏览器证据。
3. `visual-check` 可选地附加绑定到该产物的截图与联系表（contact sheet）。
4. 视觉感知审查记录人类或具备图像阅读能力的审查者给出的判断。

通过其中任意一项均不蕴含其他项。绝不能声称确定性回执已包含浏览器或视觉感知审查证据。

<a id="delivery-metadata"></a>
### 交付元数据

每个交付产物都配有两条产物专属的元数据路径。当输出文件名主干（stem）过长而无法容纳这些派生文件名时，Archify 会将其截断并追加稳定哈希：

- `<output-stem>.delivery.json` 记录最近一次已完成的尝试。
- `<output-stem>.delivery-pending.json` 是进行中尝试的恢复日志（journal）。

<a id="delivery-locks"></a>
### 交付锁

一个目录范围的 `.archify-delivery-lock.json` 保护物理输出目录，包括别名。甚至可以序列化不同的文件名。旧的 `<output-stem>.delivery-lock.json` 条目也会阻止交付。切勿仅仅因为存在较新的锁而清除兼容性锁。

在 Node.js 18+ 上使用本地文件系统和合作编写器。避免通过别名混合版本。锁定无法防止不相关的写入者或保证 NFS 或 SMB 上的分布式访问。

既有的目录锁或旧版锁均按以下规则处理，不做自动恢复：

| 观测到的锁状态 | 必需的 `deliver` 结果 |
| --- | --- |
| 不存在目录项 | 尝试独占创建；仅当创建成功时才授予所有权。 |
| 有效的 schema-v1 锁，且其 PID 仍在运行或无法确认已退出 | 以退出码 1 和 `delivery/concurrent-attempt` 结束；保留所有共享路径。 |
| 有效的 schema-v1 锁，且其 PID 已知已退出 | 以退出码 1 和 `delivery/lock-stale` 结束；原样保留锁、产物、日志与当前溯源信息。 |
| 不可读、格式错误、符号链接、悬空符号链接、目录或其他非常规锁条目 | 以退出码 1 和 `delivery/lock-invalid` 结束；保留该条目及所有其他共享路径。 |
| 已取得的凭证不再匹配当前锁或日志 | 以退出码 1 和 `delivery/ownership-lost` 结束；停止所有共享路径变更。 |
| 匹配的持锁方无法删除自己的锁 | 以退出码 1 和 `delivery/lock-release` 结束；保留该锁。 |

`delivery/lock-stale` 诊断会指明绝对输出路径、锁路径以及原始 PID 和回执 ID。恢复过程有意要求显式且串行地执行：先停止针对该物理输出目录的全部交付尝试，确认没有任何活跃交付持有该目录、且报告的陈旧锁未被替换，然后**仅删除所报告的锁文件**，再重新运行 `deliver`。在陈旧锁恢复过程中，不要删除产物、当前溯源信息或挂起日志。

在重试之前修复文件系统错误。如果不相关的数据占用了锁定路径，请使用另一个物理输出目录。被拒绝的竞争者既不会写日记，也不会写失败的出处。

<a id="interrupted-publication"></a>
### 发布中断

`render`、`deliver`、`compare`和`preview`重新检查输出槽并拒绝变化的、不确定的或不规则的目标。写入目标的多个硬链接会导致 `output/target-hardlinked`。硬链接仍然计入读取身份和别名检查。更新其解析目标时，会保留单链接常规文件的符号链接。

发布可以防止破坏并允许恢复。中断可能导致公共路径缺失。对于单个产物，请在 `previous` 旁边查找 `.archify-remove-*/publication-recovery-v1.json`。停止并发写入。仅使用准确报告的恢复目录。

```bash
node bin/recover-output.mjs /absolute/path/to/.archify-remove-<id> --json
```

帮助程序验证目录、记录、备份和目标。它保留任何现有的索赔人。手动检查不确定的记录。如果恢复本身因公共字节和备份字节都存在而停止，则保留两者以供操作员解析。完整的恢复是幂等的。恢复涵盖过程中断，没有断电保证。

对于配对发布，请改为遵循报告的日志和私有备份路径。保留恢复证据，解决文件系统错误并连续重试`deliver`。对于`compare`，请参阅[comparison recovery](#recovering-a-failed-comparison)。

<a id="provenance"></a>
### 出处

即使不可读或悬空链接，锁或挂起的日志也会阻止 `check`、`browser-check` 和 `visual-check`。即使与编码日志一起，遗留的原始待处理日志也会阻止重新传递。保持两者完好无损。对于保留的词干，仅当编码的 sidecar 不存在时才读取原始遗留来源。

严格检查需要具有`status: "current"`、`command: "deliver"`、唯一的`receiptId`、图表`type`、绝对`input`和`output`路径以及规范和产物SHA-256和字节计数的`schemaVersion: 1`回执。产物路径和字节仍然必须匹配。丢失、不一致或带有符号链接的回执无法确定出处。使用单链接常规文件。额外的链接失败并显示 `delivery/provenance-hardlink-unsupported`。

保留的 HTML 文件可能有 `status: "failed"` 或被日志阻止的旧回执。 `delivery/ownership-lost` 保留继任者的档案。对于 `provenance: "unrecorded"` 恢复元数据访问。在信任输出之前完成成功的`deliver`，即使没有失败标记幸存。

为兼容旧流程以及底层的 `render` 命令，没有伴随文件、日志或锁的产物仍受支持，其检查器回执会报告 `provenance: "unknown"`。当工作流要求产物必须经过成功交付时，可使用 `--require-provenance` 将该状态转为非零失败：

```bash
node bin/archify.mjs check <output.html> --require-provenance
node bin/archify.mjs browser-check <output.html> --json --require-provenance
```

<a id="output-path-contracts"></a>
## 输出路径契约

Archify 有意将持久化的 authored 路径与命令行路径区分开来：

- 所需编写的 `meta.output` 是可移植的 POSIX 相对路径，例如 `reports/diagram.html`。它使用 `/`，以非空 `.html` 基本名称结尾，并且不能包含绝对或驱动器相对前缀、URI、反斜杠、空或点段、控制字符、不成对的 UTF-16 代理项、Windows 备用数据流分隔符或无效文件名字符、尾随点或空格、DOS 设备名称或 255 字节上的组件UTF-8 或 255 代码单元 UTF-16 限制。它从当前工作目录解析，并且在符号链接之后必须物理地保留在该目录内，并具有 `.html` 目标。持久输出和存档名称拒绝 Windows 短名称形状，例如 `PROGRA~1`。描述性仓库/Git 路径不受此限制。
- 显式 CLI 输出参数使用活动主机的本机语法，并且可以在工作目录之外解析。在 Windows 上更喜欢普通的绝对驱动器、UNC 或相对路径。避免不明确的根、设备路径和流。现有的本机别名需要经过验证的物理身份。在 POSIX 上使用 POSIX 名称。所有宿主均拒绝 NUL、未配对的代理和过长的组件。

这两套契约不可互换：显式 CLI 输出不会掩盖非法的持久化 `meta.output`（包括缺失该值），且 `validate` 即使不向该路径发布也会检查 authored 输出。工作流 v1 到 v2 的迁移是一个例外：可通过 `migrate workflow old.json new.json --to-schema 2 --output reports/diagram.html` 显式传入可移植的持久替换值；该值仅写入独立校验后的 v2 目标文件。这项迁移候选例外不会修复源文件，也不会绕过任何非输出相关的 Schema 或编译器错误。其他所有修复均须为 `meta.output` 补充可移植的 POSIX 相对 `.html` 路径；除非另有要求，否则无需变更 Schema 版本。

CLI HTML 输出路径必须以 `.html` 结尾，包括在符号链接解析之后。比较回执路径必须以 `.json` 结尾。在使用 `output/cli-extension` 或 `output/cli-resolved-extension` 写入之前，类型不匹配会失败。这些检查可防止意外的文件类型覆盖；它们不会对显式 CLI 目录进行沙箱处理，也不会阻止替换预期类型的现有产物。

<a id="architecture-diagnosis-offer"></a>
## 架构诊断提示

携带 `--repo-root` 且通过 `finalize architecture` 后，如果有限范围扫描发现了适合默认分析的源码，完整回执与精简摘要中会包含 `codeAnalysisOffer`。该对象会携带当前生效的定稿验证 `quality`，将其传入 `start.argv`，并记录 `dependencies` 状态（`installed` 或 `missing`）。`finalize` 只执行上述检查，不会启动分析或安装任何依赖。

在本次任务中，每个仓库只需在交付摘要末尾附带一次以下能力说明（使用用户的语言）。它属于交付摘要的一部分，而非单独提问，因此即使用户不回复，也能了解“架构诊断”的作用。如果用户在本任务中已经要求或拒绝过分析，则跳过该段。请保留各条要点；只可调整措辞，不得改动功能声明。若 `dependencies` 为 `missing`，说明安装的 Skill 副本不完整：此时分析无法启动，请将结尾一句替换为重装提示句。若该对象包含 `linkedDiagrams: true`，请补充说明兄弟图表链接只在原始交付图表中生效，在诊断服务中不可用。仅当 `codeAnalysisOffer.diagramButton` 为 `true` 时才提及图上的按钮；否则删去该句。务必在用户同意后才启动。

**中文**

**还可以：架构诊断**（Archify 自带，在本机运行）
- **环形星图**：几千个文件、几万个函数之间的依赖一眼看全
- **可旋转的 3D 模型**：换个角度看模块怎么连在一起
- **组件问题数**：直接标在这张架构图上，哪里最拥挤、哪里有循环依赖、哪些依赖图里没画
- 每条发现都能点开看源码，也能一键交给 AI 修

回复「好」我就启动。图右上角的「架构诊断」按钮也随时能看到这个功能。
（依赖缺失时，最后一句改为：分析组件缺失，需要先重新安装 Archify 才能使用。）

**英语**

**还提供：架构诊断**（内置于Archify，本地运行）
- **径向星图**：数千个文件和函数的依赖关系一目了然
- **可旋转3D模型**：从任意角度查看模块如何连接
- **每个组件的问题计数**，就在这张图上：哪里最拥挤，哪里依赖循环，以及图表没有显示哪些依赖
- 每项发现都会开放其来源，并可以交给人工智能作为修复任务

回答“是”，我就会开始。图表右上角的 **Code Analysis** 按钮随时显示这一点。 （如果缺少依赖项，结束行将变为：分析组件丢失；重新安装Archify以使用它。）

同意后，运行`start.argv`。如果需要，添加 `--locale zh-CN`、`--locale zh-TW` 或 `--locale en`。对于支持多种语言的仓库，请选择具有 `--language` 的适配器，如 [Code Analysis guide](../modules/code-analysis/docs/USAGE.md#agent-entry-and-investigation) 中所述。共享打印的本地 URL。首先出现的是原始架构图。单击**Code Analysis**（**架构诊断** / **架构诊断**）运行分析并打开组件结果、径向星图和图集3D 视图。

<a id="comparison-presentation-changes"></a>
## 对比展示变更

架构对比会将 authored 字段 `meta.translations` 纳入展示变更（presentation changes）。新增、删除或修改译文会改变 `summary.presentationChanged`；仅重排译文键顺序则不会。对于展示分类而言，空译文对象等价于省略该目录；规范源摘要仍会记录原始 authored 表示。组件、关系、边界及仓库溯源分类保持彼此独立。

<a id="recovering-a-failed-comparison"></a>
## 恢复失败的对比

`compare` 会将 HTML 产物与其 JSON 回执成对提交。若提交失败，它会尝试还原之前的旧文件；完整回滚成功后会照常清理临时目录。

如果某个旧文件无法还原，`compare` 会以非零退出码和 `delta/commit-rollback-failed` 结束，并保留恢复目录。在 JSON 失败回执中，`diagnostics[].evidence.recoveryDirectory` 指明该目录，`recoveryFiles` 列出还原失败文件的 `{ backup, target }` 路径。人类可读诊断同样会打印这些恢复路径。

重试前，请先解决文件系统错误，检查当前目标文件，并将列出的每个备份还原到对应目标路径。在两个旧文件均已恢复并核验完毕前，请保留恢复目录；该目录中可能还存有被拒绝的候选文件，切勿将其误认为备份。成功的对比以及提交前发生的失败仍沿用正常的清理流程。

<a id="automated-browser-evidence"></a>
## 自动化浏览器取证

`finalize` 会针对这份完全相同的可信 HTML 运行必需的浏览器门禁，期间不会重新渲染或修改产物。如需聚焦诊断，等价的独立命令为：

```bash
node bin/archify.mjs browser-check <output.html> --json --require-provenance
```

使用 Chrome/Chromium 或 Microsoft Edge。设置 `ARCHIFY_CHROME` 选择特定的可执行文件。无效的覆盖会禁用回退。自动发现在 Edge 之前尝试 Chrome/Chromium。该命令测量1440×900、1600×1000、1920×1080和2048×1320处的浅色主题遏制，并验证所有四个视口处请求的浅色主题、两个端点处的深色主题以及READ/Still运行时状态。所请求的主题解析为不同的主题，但经过衡量的证据却失败了。它会创建一张 `<output-stem>.browser-check.json` 回执，并且没有屏幕截图或联系表。通过`--out-dir <dir>`将回执放入单独的证据目录中。回执绑定产物 SHA-256 和字节计数，识别`evidenceKind: "automated-browser"`，并报告`visualReview: "not-requested"`。

在 macOS Codex Seatbelt 会话中，Archify 会避免自动启动桌面浏览器应用包，因为 macOS 应用注册可能在 DevTools 握手前中止。请在获得宿主机批准后重试该浏览器操作，或使用 `ARCHIFY_CHROME` 指定已知在该环境中可用的运行时。启动受阻时，浏览器门禁会保持失败状态，直到真正完成并通过检查。

水平溢出始终判为失败。仅当存在渲染器声明的契约且实测文本清晰可读时，才接受文档级的正常纵向滚动。自动画布会声明 `data-reader-fit="intrinsic-height"`（高度自适应）或 `data-reader-fit="width-first"`（Sequence 与 Waterfall 的阅读宽度模式）；其自适应 Reader 必须达到可读宽度并暴露 `data-reader-overflow="authored"`。显式指定 `meta.viewBox` 的 Architecture 图则改为声明 `data-diagram-type="architecture"` 与 `data-reader-fit="authored-height"`：其 SVG 坐标、宽高比以及现有 Reader 宽度行为保持不变，完整 SVG 必须留在图表面板内且不出现内部滚动或裁剪，同时文档须允许纵向滚动。回执会记录 `verticalScrollAccepted: true` 与 `overflowDisposition: "readable-vertical-scroll"`。声明缺失或未知、其他模式下显式使用 viewBox、文本不可读、水平溢出、裁剪以及 Viewer 界面元素碰撞仍会判为失败。不要添加图表内部滚动条，也不要隐藏溢出。

交接信息中的 `browser_evidence` 仅记录上述自动化命令的结果：

- `passed` 对应退出码 0 且回执 `status: "pass"`（所有必需测量均已完成并通过）。
- `failed` 对应退出码 1 且回执 `status: "fail"`（检查发现缺陷、命令失败，或运行时错误导致证据不完整）。
- `skipped` 仅对应退出码 2 且回执 `status: "skipped"`（没有受支持的浏览器可用，检查未实际执行）。

运行时故障会留下不完整的证据，绝不能归一化为 `skipped`；它们也不会让已经成功的确定性交付失效。条件允许时，请在具备浏览器能力的执行环境中重试环境类故障。除非该故障在具备浏览器能力的环境中同样通过打包传输层复现，否则不要改动打包后的传输实现。

在 Windows 上，重新启动可能会在第一次响应之前破坏 DevTools 管道。从任何提升或兼容模式父级之外的普通非提升 PowerShell 重试。不要禁用沙箱或禁止降低高度。仅凭零响应故障并不能确定原因。

溯源校验失败会在浏览器检查开始前退出，并持久化一份绑定到所尝试产物的失败 browser-check 回执。若该失败回执无法写入，诊断信息会标明证据不完整。

两个浏览器检查命令都直接审查精确的已交付 HTML，不会修改或重新渲染它。

<a id="sequence-width-review"></a>
## 时序图宽度审查

`layoutReviewRecommendation.action: "inspect-sequence-width"` 是建议性的。它的`evidence`测量消息标签、注释和分段标题之后固定参与者列右侧的未使用空间。它不添加警告、失败、屏幕截图要求、自动编辑或感知批准。

即使使用 `meta.viewBox`，`meta.column_fit` 默认为 `"spread"`。创作的 viewBox 保持固定并且容量不足失败。使用 `meta.column_fit: "fixed"` 保留历史固定坐标，包括旧的省略拟合输入。

1. 检查固定几何形状是否是故意的。保留有意的几何形状，并在未经授权的情况下披露建议。
2. 仅当更改被授权时，保存候选并仅将 `meta.column_fit` 设置为 `"spread"`。保留参与者的顺序、消息及其 y 位置、标签、注释、来源和画布尺寸。使用 `--out-dir <folder>/width-review` 重新运行一次完整的 `finalize`。
3. 失败时恢复候选草稿并以 `--out-dir <folder>/width-restore` 结束。报告剩余的建议并停止。

<a id="optional-capture-evidence"></a>
## 可选截图取证

在用户要求或触发升级的视觉感知审查场景中，`visual-check` 保持向后兼容：

```bash
node bin/archify.mjs visual-check <output.html> --summary --require-provenance
```

`--summary` 返回精简 JSON，包含全部诊断以及完整回执、联系表和每张截图的绝对路径。如决定执行视觉审查，请查看相关截图；截图成功并不等于视觉感知通过。`--json` 为既有消费方保留完整回执输出。两种模式执行相同的检查并返回相同的退出状态。如果发布后的清理失败，摘要会保留最终失败诊断与 `publication` 恢复详情；所链接的回执则记录此前已提交的证据。

该命令执行与 `browser-check` 相同的自动化浏览器测量，在 1440×900 与 2048×1320 下分别截取浅色与深色截图，并写出 4 个视口 PNG 伴随文件、1 份使用相对路径的 HTML 联系表和 1 份 JSON 回执。`--out-dir <dir>` 会将上述所有伴随文件一并迁移。可在浏览器中打开 HTML 联系表，或使用图像阅读器检查各视口 PNG。由于截图本身不构成视觉感知判断，其回执报告 `visualReview: "pending"`。截图与溯源失败遵循下列所有权规则。

回执、联系表和四个 PNG 构成一套自有证据。改变的路径、新的请求者、硬链接和不确定的身份都无法通过 `viewer/evidence-path-conflict` 关闭。保留现有文件和任何报告的恢复位置。在新的 `--out-dir` 中重试已更改的产物。

仅当一份常规 `visual-check` 回执证明其拥有同一产物与证据目录的所有权，且其精确的伴随文件清单与每个既有联系表或 PNG 的字节数及 SHA-256 摘要完全一致时，既有视觉证据集才可被替换。缺失、格式错误、未知、不匹配或不完整的所有权记录绝不会授权删除。失败和跳过的运行也只有在该所有权证明成功时，才会在同一已校验事务内退役旧截图与联系表；否则将保留全部未知证据并报告 `viewer/evidence-path-conflict`。

即使Chrome不可用或出处失败，也永远不要删除无主证据。只有经过验证的集合才能因回执失败或跳过而被淘汰。这些结果使确定性交付和感知审查保持独立。在支持浏览器的上下文中重试环境故障。

`browser-check` 对其单一 JSON 回执应用完全相同的私有快照、身份、所有权与防覆盖规则。它与 `visual-check` 使用各自独立的命名空间，因此仅运行浏览器检查不会删除截图证据。

<a id="a-new-candidate-at-an-existing-output-path"></a>
## 在已有输出路径上交付新候选草稿

浏览器证据归属于精确的产物字节。当编辑了候选草稿、且旧 HTML 已存在浏览器证据时，请在运行下一次 `finalize` 前选择全新的证据目录；这样可保留旧回执与旧截图，避免可预见的所有权冲突重试。`--out-dir` 会迁出新的 browser-check 回执以及默认的定稿验证回执与摘要。显式 `--receipt` 会覆盖定稿验证回执路径，摘要随之跟随。成功交付仍会重写所请求的 HTML 及其旁边的 `*.delivery.json`。此前的浏览器或视觉证据仍绑定在原本的产物字节上，绝不能当作改动后 HTML 的证据：

```bash
node bin/archify.mjs finalize architecture candidate.json diagram.html --quality showcase --repo-root <root> --out-dir diagram.review-2 --json
node bin/archify.mjs visual-check diagram.html --out-dir diagram.review-2 --summary --require-provenance
```

证据目录并不是 HTML 的归档副本；仅把 HTML 复制进去不会重新绑定回执路径或溯源信息。如需保留历史快照，请在覆盖前单独保存候选草稿与产物；切勿假设复制的回执能验证已搬移的产物。

保持所请求的 HTML 路径稳定。每次修改候选草稿后使用新的修订目录，对未改动字节重试时则沿用同一目录。不涉及仓库证据的图表请省略 `--repo-root`。让命令自行创建输出目录。先前未生成 HTML 或浏览器证据的校验失败无需新建目录。绝不要为了重试通过而删除未知证据。

<a id="optional-opening"></a>
## 可选自动打开

仅当用户希望立即本地预览时才添加 `--open`。它会在已校验双文件提交完成、恢复日志删除且交付锁成功释放之后执行。它通过单次参数数组调用操作系统打开器，macOS 与 Linux 的超时上限为 5 秒，Windows 上 PowerShell 启动的超时上限为 15 秒。回执记录 `open.status`；启动失败或不可用时还会包含规范化的 `open.failure` 详情。在 CI、无人值守 Agent 和非交互环境中请保持关闭。打开失败或不支持自动打开不会让交付失效；其状态仅证明本地打开器调用是否成功。

<a id="last-good-live-preview"></a>
## 最后可用版实时预览

仅用于活跃的桌面编写循环：

```bash
node bin/archify.mjs preview <type> <input>.json <output>.html --quality showcase
```

`preview` 仅在回环地址（loopback）上监听一个显式输入文件，将每次稳定的摘要绑定到私有快照，且仅在既有验证交付流水线通过后才推进预览版本。非法、写到一半、已删除或被取代的输入会让屏幕和磁盘保留上一份已验证版本；完全相同的字节不会重新构建或刷新页面。

预览运行时随零依赖的 Skill ZIP 一并分发，必须能在没有 `node_modules` 的情况下工作。

切勿默认启动预览。不要在 CI、无人值守 Agent、远程共享或移动端使用它。`--no-open` 仅适用于用户自行打开打印的本地 URL 或用于循环测试。交接前请按 Ctrl-C 停止预览。第一次 Ctrl-C 会排空当前进行中的交付而不予发布；第二次 Ctrl-C 会强制关闭交付进程与 HTTP 连接（包括未完成的请求）。关闭时会保留最后一份已验证产物，并仅移除所有权可核验的暂存文件。若交付在回执送达 Preview 之前被中断，私有暂存目录中可能残留未确认文件与恢复材料；关闭逻辑不会递归删除未知内容。服务状态、端口、源路径、诊断信息、错误文本和重载令牌绝不得进入生成的产物或任何导出物。

<a id="perceptual-review"></a>
## 视觉感知审查

自动路径以确定性浏览器门结束并报告 `visual_review: not_requested`。普通生成不需要屏幕截图或图像读取步骤，包括新创作或重新定位的架构。当请求的输出是自述文件或项目文档时，以预期的阅读大小打开它，并遵循回答读者问题的路径。

对于项目自述文件，默认情况下提供静态SVG，除非用户特别要求链接或交互式HTML。对于其他项目文档，当需要静态图像时，请提供SVG。运行`node <skill-dir>/bin/export-svg.mjs <diagram.html> <image.svg> [auto|light|dark]`。这使用独立查看器的SVG导出并需要Chrome或Chromium（`ARCHIFY_CHROME`可以选择其可执行文件）。它拒绝替换现有的输出。使用自然尺寸和最大宽度 100% 检查文档列中导出的图像。当答案取决于小标签或查看卡时，请提供可粘贴的 Markdown 图像，后跟简短的标题。用普通文档文本说明所请求的名称、结果或条件。

当其中一项适用时，捕获屏幕截图以进行可重复的审查。

- 精简定稿验证回执包含交叉连线或绕行相关的 `visualReviewRecommendation`（仅供参考建议，并非交付门禁）；
- 用户明确要求审美或视觉审查；
- 模板、渲染器或 Viewer 变更需要视觉回归证据；
- 新颖布局或浏览器诊断令置信度偏低；
- 当前运行被抽样选入审计或 dogfood 检验。

对于默认的独立桌面交互查看器（Viewer），请测量 1440×900、1600×1000、1920×1080 与 2048×1320。每个受检尺寸均须满足 `document.documentElement.scrollWidth <= window.innerWidth`。优先满足 `scrollHeight <= window.innerHeight`；仅通过上文定义的 Reader 声明可读例外才接受页面级纵向滚动。在最大受检视口下，请检查渲染构图底部是否存在显眼的空白带：主面板与必要结论卡片应作为一个均衡整体利用可用高度，而不是缩成一条窄带。若出现非预期溢出，应先删除真正冗余的内容或紧凑间距，再考虑缩小节点、标签或主面板。不要为了通过测量而隐藏溢出、裁剪内容、添加图表内部滚动条，或缩小节点/标签字号。窄屏/移动端容器包容检查可保留页面纵向滚动。

升级审查时，请对当前已定稿验证的产物运行 `visual-check`，用具备图像阅读能力的工具或人工查看其联系表，检查两端端点主题、默认 READ 视图、连线交叉与走廊、标签遮罩、节点/卡片贴合度、聚焦/搜索/护照卡关闭状态以及导出洁净度。该审查仅作补充，绝不改变 `browser_evidence`。未经约束的浏览器浏览只能用于辅助视觉感知审查。

在诊断或结构化交接中，请如实报告以下可选审查状态之一：

- `visual_review: not_requested` — 未触发任何审查条件；这并不代表视觉验收通过。
- `visual_review: passed` — 仅在真正检视过渲染产物后方可使用。
- `visual_review: skipped (image reader unavailable)` — 已请求或已触发的审查因缺乏图像阅读能力而无法执行。
- `visual_review: failed` — 须附带具体的可见缺陷说明。

升级审查时使用 `correction_rounds: 0`、`correction_rounds: 1` 或 `correction_rounds: 2`，绝不得超过两轮聚焦修正。未请求审查时使用 `correction_rounds: 0`。未实际检视产物绝不得报告 `visual_review: passed`。如果视觉感知审查引发了候选草稿修改，必须重新运行 `finalize`，因为先前的规范与产物回执均已失效。

<a id="handoff-receipt"></a>
## 交接回执

若请求的是诊断或结构化交接，请从现有回执中提取以下详情。普通面向用户的回复请遵循[输出](../SKILL.md#output)；此清单不是默认的聊天回复格式。

```text
diagram_type: <actual diagram type>
output: /absolute/path/to/file.html
specification_sha256: <receipt value>
artifact_sha256: <receipt value>
validation: <actual quality profile, check counts, errors, and warnings>
browser_evidence: passed|failed|skipped
visual_review: not_requested|passed|skipped (image reader unavailable)|failed
correction_rounds: 0|1|2
```

仅从绑定当前产物的最新 `browser-check` 回执（通常是 `finalize` 内嵌阶段）提取 `browser_evidence`。可选的截图或人工浏览器检查须与其产物绑定信息、视口/主题范围及观察结论分开记录，绝不得用它们或 `visual_review` 覆盖自动化状态。

自动打开、预览状态、分享卡片（Share Cards）以及其他 Viewer 导出物均不构成校验声明。

定稿验证回执发布使用与上文相同的身份绑定防覆盖发布器及显式恢复记录。完整回执与精简回执必须区别于候选草稿、产物、交付元数据以及浏览器回执。其目标路径必须尚不存在或为单硬链接常规文件；符号链接回执条目与多硬链接目标均会 fail-closed 失败。迟到的占位者或发生变化的父目录会中止发布并保持原样不动。默认回执名称共享物理产物命名空间，并针对宿主机文件名长度上限做了有界处理。两份回执是分别发布的，而非崩溃原子的双文件配对；只有完整执行并通过的命令才构成成功的交接。
