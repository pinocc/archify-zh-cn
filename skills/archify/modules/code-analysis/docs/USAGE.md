<a id="code-analysis-quick-start"></a>
# 代码分析（Code Analysis）快速上手

[Start locally](#start-locally) · [Prepare a report](#agent-entry-and-investigation) · [Review a PR](#review-a-github-pr) · [Compare commits](#offline-review-of-two-local-commits) · [Check in CI](#terminal-and-ci-code-analysis-check) · [Ask about source](#investigate-a-source-question) · [Language matrix](LANGUAGE-REFERENCE.md#capability-matrix)

从 `archify/` 包目录运行命令。

<a id="review-a-github-pr"></a>
## 查看 GitHub PR

对于明确请求的 PR，请使用相同的工作台：

```sh
node bin/archify.mjs code-analysis prepare /path/to/repo --pr https://github.com/OWNER/REPO/pull/42 --out out/pr-42 --locale zh-CN
node bin/archify.mjs start /path/to/repo --pr 42 --repository OWNER/REPO --out out/pr-42
```

`--scope` 用于选择相对于仓库根目录的目录（默认为传入的本地子目录）。PR 模式会将 merge-base 与 head 捕获为不可变的 Git blob，并使用同一份捕获的配置和语言适配器对两者分别运行现有分析器。`--language` 和 `--locale` 保持原有含义。本地检出（checkout）和索引（index）不会被修改；仓库代码、钩子（hooks）和包脚本也不会被执行。

原生工作台展示 head 发现（findings）、源码证据、评审决策和 AI 任务。其对比始终相对于 PR merge-base；刷新会重新捕获指定的 PR。运行失败时会保留上一次成功的结果。Atlas 会保持前后计数与复杂度分布可见。绿色 `+` 与琥珀色 `◇` 分别标记新增与变更的已捕获对象；红色虚线曲线标记两端点仍在 head 中但已被移除的依赖。被移除的对象会保留在变更列表中，并可通过共享源码面板打开 base 源码。源码侧切换按钮可在已捕获的 base 与 head 文本之间切换。有歧义的函数名不会被配对。源码变更本身不能证明运行时行为已改变或存在已确认的缺陷；head 中已有的发现也不一定是该 PR 引入的。外部报告保留原有的绑定关系、覆盖范围与对比限制；此流程不会运行 AI 评审员。

捕获快照会保留在选定的输出目录下，以便实时任务和评审决策在本地检出发生变化后仍能验证固定的 head 提交。评审采纳使用配置的基线和现有的服务鉴权。离线任务仍标记为已捕获证据；编辑前请先核对目标检出与源码修订版本。

在 PR 报告中，Atlas 的**文件（Files）**标签页会打开已捕获的变更文件列表。选择**所有已捕获文件（All captured files）**可浏览仓库文件清单。搜索会同时匹配重命名文件的新旧两条路径。选择一个变更文件，即可在精确保存的提交上打开其 merge-base 或 PR-head 源码。若某一侧不存在或内容超出捕获范围，对应的源码切换按钮会被禁用。**下载 .md（Download .md）**会记录仓库、两个提交以及所选文件相对于仓库的路径和可用性，不包含源码正文。

PR 优先级使用覆盖已保存事实与依赖图的有界影响层，而非整个 head 中既有的热点。它会对比发生变更的依赖边以及模块的扇入/扇出（fan-in/out），仅读取变更源码文件中的精确定义指纹，并复用现有的入向引用读取器定位直接调用方/导入方（包括未变更的源码文件）。指标未变的源码体改动仍作为阅读信号；仅发生位置移动不会计为影响。既有约束仅作为附着在变更依赖或耦合证据上的上下文出现。仅规则报告证据发生更新时，不会被提升为风险上升。

该影响层不执行新的提取或仓库遍历。读取范围上限为 32 个变更文件、4 MiB 配对源码、80 个变更定义与 160 条结果记录；每条引用预览也都有上限。不受支持的模型、解析错误、已排除角色以及耗尽的预算均会显式标记为未知项。这只是直接的静态导览，不是运行时追踪、行为等价性验证或完整的传递影响分析。完整的 head 发现仍单独作为背景信息提供。PR 简报复制的是变更证据及其覆盖范围，而非无关的全量 head 建议。

在 PR 模式下，原模块标签后会附带简短的文件/函数增删计数，悬停可查看详细计数。变更角标（`+`/`−`/`◇`）可打开已捕获源码；灰色虚线尖峰会在当前尖峰旁展示 merge-base 复杂度。被移除的函数可标记在仍然存在的文件上；已删除的文件/模块会保留在变更列表中。这些标注不会出现在普通仓库分析中。指标未变的源码编辑也可能带有变更角标，但这并不意味着复杂度增加或行为已改变。

<a id="offline-review-of-two-local-commits"></a>
## 离线评审两个本地提交

使用精确的 Git commit ID 生成自包含的评审报告，无需连接 GitHub：

```sh
node bin/archify.mjs code-analysis prepare /path/to/repo \
  --base <40-character-base> --head <40-character-head> --language ts \
  --out out/pinned-review
```

请事先准备好 Code Analysis 依赖与语言工具。所选范围所需的 Git 对象必须已在本地可用。缺失的 commit 或 tree 对象会产生诊断信息，运行失败时会保留上一次成功的报告。读取器会直接对比指定的 base 与 head。若要与 GitHub 的 PR 对比一致，请自行解析并传入其 merge-base。脏检出（dirty checkout）、Git 分支移动和未跟踪文件不会影响所选提交或证据。对于大型仓库，可使用 `--scope <repo-directory>` 选择子树。Git 按 50% 相似度检测重命名；跨范围边界的移动会显示为新增或删除，且当未匹配路径超过 1000 条时，Git 可能会跳过开销较高的相似度搜索。

直接在浏览器中打开 `out/pinned-review/analysis/repo.analysis.html`。**评审提交（Review commits）**展示完整的 Git 标识。Atlas 中的**文件（Files）**列出变更文件，重命名记录会关联两条已保存路径。已捕获文本的文件可使用源码按钮查看。分析范围之外的变更文件，如果是普通 UTF-8 文件（单文件不超过 128 KiB，补充预览每侧总量不超过 4 MiB），仍可能提供预览。这些预览不会扩大分析覆盖范围。**架构评估（Architecture assessment）**将观测到的依赖变更关联到源码。对于 JS/TS，可传入现有的 `--ir architecture.json` 和可选的 `--map overlay-map.json`，使用与 `drift` 相同的静态分析对比手写组件关系。选中某条关系即可高亮其对应组件或打开其导入证据。归属、解析和解析错误上的不确定性会在该关系中保持可见。

**下载评审 .md（Download review .md）**会导出两个提交、变更路径、记录到的依赖变更、源码坐标和覆盖范围，不包含源码正文。HTML 中包含已捕获的源码片段与任务，请仅分享给获准阅读该源码的人员。你也可以将相同的固定提交选项用于 `archify start` 或 `code-analysis serve`。

<a id="start-locally"></a>
## 本地启动

```sh
node bin/archify.mjs start "/path/to/project" --locale zh-CN
```

（在源仓库签出中，`npm start -- "/path/to/project" --locale zh-CN`运行相同的命令。）

打开终端打印的 URL。未指定 `--ir` 时，页面加载即启动分析：左侧工作台呈现优先级与任务复制控件，右侧为交互式全仓库 Atlas。选中一条发现会在 Atlas 中高亮其证据；**打开源码证据（Open source evidence）**可从 Atlas 返回左侧阅读器。窄屏下工作台会堆叠在 Atlas 上方。

若要对齐既有的手写架构图，可加上 `--ir architecture.json`。该模式仍会先交付原图，仅在点击**代码分析（Code Analysis）**后才执行分析。使用 **Atlas** / **经典视图（Classic view）**切换视图；源码映射与 IR 校验会保留。`--map` 必须与 `--ir` 配合使用。

在任一模式下，选择优先级或浏览所有结果、复制 AI 任务并检查捕获的源摘录。 **显示完整文件**展开片段。该任务标记其证据状态；编辑前验证来源。 `--locale en|zh-CN|zh-TW` 覆盖图表语言环境；如果没有覆盖，将使用 IR 区域设置，然后是英语。无法识别的 IR 区域设置会回退为英语。

保持终端运行。修改源码或 `--config` 文件后，点击概览上的**重新分析（Re-analyze）**：无需重启即可重新读取仓库和配置，页面会随新结果刷新，概览也会展示相对上次分析的变化（新增、不再检测到、以及源码已变更的发现）。不再检测到的发现不一定已修复：如果两次运行之间配置、实际执行的规则或成功解析的文件发生了变化，对比会被标记为不可直接对比并说明原因（见[对比运行结果](#comparing-runs)）。若重新分析失败，会保留上一次成功的结果并在按钮旁显示原因。仅当架构 JSON 变更时才需要重启。

大型工作区视图在打开文件或证据链接时按需加载源码。本地服务器从分析快照中读取内容，请保持服务器运行以查看这些文件。需要便携式报告时，请配合更窄的 `include` 配置使用 `prepare`。

分析读取的是工作区（working tree），包括未提交和未跟踪的源码文件。结果会标记为**工作区（Working tree）**；任何 base 提交仅作上下文参考。源码面板使用提取阶段捕获的文本，工作区结果不提供基于提交的源码链接。原始事实（raw facts）会保留该源码文本和快照摘要，使发现、依赖图和源码面板指向同一次提取。支持非 Git 目录。

源码面板会相对于 base 提交标记已捕获的变更：绿色边栏槽表示新增行，琥珀色表示修改行，行间红色删除标记表示删除内容。这包括暂存和未暂存的变更；base 中不存在的文件标记为**新文件（New file）**。标记绑定在已捕获源码上，因此需重新分析才能看到后续编辑。若没有可读的 Git base，面板会说明标记不可用，而不会把所有行都视为新增。

若启动后架构 JSON 发生变更或不可用，分析请求会被拒绝，页面会提示重新生成图表。请用更新后的 JSON 重启并打开新 URL。服务器绝不会改写你的输入 JSON，也不会静默地把新架构与旧图表拼在一起。

每次运行都会选择一个适配器。对于混合根，请使用 `--language ts|py|java|kotlin|go|rust|c|cpp` 明确选择。 [language matrix](LANGUAGE-REFERENCE.md#capability-matrix)涵盖了提取工具、复杂性、调用模型、源问题和C6。 JS/TS、Python、Java 和 Kotlin 默认在 Node 中运行。 Python 提取不需要解释器。 Java 可以选择[JDK binding](JAVA.md#optional-jdk-method-binding)。当非 JVM 适配器匹配时，Java 和 Kotlin 仍然有资格仅通过根 Maven/Gradle 构建或 Gradle 设置文件进行自动选择。使用 `--map overlay-map.json` 和 `--ir` 进行显式组件映射。

Go 与 Rust 适配器编译的是 Archify 自带的源码辅助程序，而非目标项目。Rust 首次使用时可能会拉取辅助程序的锁定依赖；启用 `rust.offline` 时需要本地已有缓存依赖。启用可选的重复代码检测时，上述工具仍然必需。

若要进行不带图表的 Java 分析，请运行 `node bin/archify.mjs code-analysis check /path/to/java-repo --language java --out out/java`。无需 JDK 或构建项目。关于保守依赖解析、复杂度度量与语法覆盖范围，见 [Java 支持与限制](JAVA.md)。

输出默认写入系统临时目录。加上 `--out out/my-project` 可指定持久化输出目录。请使用终端打印的 URL：双击静态 HTML 文件无法启动本地代码分析。

也可以直接运行 `node bin/archify.mjs start "/path/to/project" [--ir architecture.json] [--locale zh-CN]`。旧命令 `code-analysis serve` 仍然受支持。

<a id="agent-entry-and-investigation"></a>
## Agent 入口与调查

代码分析（Code Analysis）独立于原生图表、图文详解页（Explainer）和引导式演示（Story）。普通图表请求使用 `finalize` 并仅交付图表。对于架构健康度、耦合、环依赖、已配置分层、大文件、复杂度或重构导览等需求，请直接准备独立调查：

```sh
node bin/archify.mjs code-analysis prepare /path/to/repo --out out/project-analysis --language ts --locale zh-CN
```

仅将 `--ir architecture.json` 用于现有相关图表或对齐创作架构边界的明确请求。不要仅仅为了解锁分析而创作JSON。每次运行处理一个适配器并公开其他语言；从源计数中选择适配器。工具先决条件和首次运行的帮助程序构建会影响准备时间，因此请报告测量的延迟而不是固定的速度承诺。

`prepare` 与 `serve` 共享提取、规则、任务和结果发布流程，然后退出。JSON 回执会给出范围统计、覆盖情况、优先级线索与 `html`（`out/project-analysis/analysis/repo.analysis.html`）；未传入 IR 时 `diagram` 为 null，否则指向未修改的已交付图表。直接打开 HTML 即可：工作台和 Atlas 可离线使用，包含已捕获的任务、源码片段、架构简报和手动复制兜底方案。

报告发布与工作台评审保存共享同一个输出目录锁。重试时，如果能够确认先前写入进程已经退出，会先清理该已停止写入者的暂存目录再进行发布。Linux 上的重试会在解读 PID 之前先检查系统 boot ID 与进程命名空间；若同一 PID 仍然可见且身份可比对，还会校验进程启动时间。

若锁持有者仍在活跃或无法核实，`analysis/output-busy` 会保留该锁。空锁同样会被保留，因为另一进程可能正在创建其持有者信息；因此在该短暂创建窗口内发生崩溃时，可能需要人工检查后再重试。对于会独立重试的容器或机器（包括遇到早于该持有者校验机制创建的遗留锁时），请使用不同的 `--out` 目录。出现 `analysis/output-recovery-required` 后，请一并保留输出目录、移动计划（move plan）与备份以便恢复。

在**修改后复检（Recheck after edits）**下，复制保存的启动命令并在生成报告的机器上运行。该命令会保留语言、locale、配置、基线以及可选的 IR/map。无 IR 时，打开打印的 URL 就会启动分析并与已捕获结果对比；有 IR 时，点击代码分析（Code Analysis）。后续编辑使用**重新分析（Re-analyze）**。报告绝不会自动执行命令。在当前源码经过核验前，任务始终保持为已捕获快照。

交付分析 HTML 时附带一到两条限定范围的结论；任务可以交给编码 AI，也可以在当前会话中继续调查。用户无需了解命令行参数或提供维护目标。若分析失败，应保留单独交付的图表，并如实披露覆盖范围或工具缺口。

读者遵循明确的`--locale`，然后`meta.locale`：`zh-CN`使用简体中文，`zh-TW`（`zh-Hant`，`zh-HK`，`zh-MO`）使用繁体中文，`en`和无法识别的语言环境（包括裸露的`zh`）使用英语。源文本、符号名称、规则标识符、导入的诊断和导出的任务证据保留其原始语言。第一个屏幕总结了错误级别诊断、文件周期、模块依赖循环和配置的层规则。零的范围是运行的检查；未运行的规则被标记为未选中。通过查找过滤器，信息级信号仍然可用。选择优先卡标题可直接在结果中查看其测量值和源位置。卡上的复制图标复制AI任务，无需打开发现；复选标记会短暂确认成功，而不添加状态消息。 **复制架构简介**图标与无头回执共享有界热点和结构方向；其顺序不能推断业务重要性。

Atlas 在右侧边栏展示关系图和四个带标签的仓库总数。**地图（Map）**与**文件（Files）**是两个简短标签页，默认选中地图。文件标签页会用可搜索的已捕获文件列表替换地图，而不会增加第三列或下方滚动区。悬停标签页可查看说明；标签页获得焦点时可用左右方向键和 Home/End 切换。选中文件会替换当前发现，并在切回地图时高亮其所属模块；选择模块/发现或清空选择则会替换该文件。右侧面板会预览并将该文件路径、所属模块及已捕获的函数名/行号下载为 Markdown。这是来自已保存分析的导航上下文，不含源码正文，也不含完整的诊断/任务证据；这些内容请使用发现的源码证据与任务操作。这并不代表已执行新的源码或外部工具核验。复杂度分布、可滚动的模块列表、依赖记录和图例无需展开即可直接看到。选中模块时会平滑展开其外弧并淡化无关模块；查看函数时仍保留当前所选模块。在独立报告中退出某条发现时，Atlas 会恢复此前的选中项、缩放状态、标签页与搜索词。使用**隐藏分析（Hide analysis）**可为星图腾出空间，通过左边缘把手可将阅读器恢复回来。

修改后，醒目的对比区会报告**不再检测到（no longer detected）**、**新增（new）**以及证据已变更的项。不再出现的发现不能证明问题已修复。配置、分组、模型或覆盖范围发生变化会使结果不可直接对比并显示原因。在宣称改进前，请先核验源码修改与项目测试。

<a id="verify-a-previous-task-after-edits"></a>
## 修改后验证先前任务

1. 编辑前，打开某条发现的**任务预览与下载（Task preview and download）**，点击**下载任务 JSON（Download task JSON）**。使用 Markdown 或复制操作将任务交给开发者或编码 Agent。
2. 完成修改，单独运行项目检查，然后在实时工作台中点击**重新分析（Re-analyze）**，或对同一输出目录再次运行 `prepare`。必要时在更新后的报告中重新打开该发现。
3. 在**验证先前任务（Verify a previous task）**下选择该任务 JSON，预览分析观测结果。若要记录项目检查结果，请下载检查模板，填写简短的检查名称和状态（`passed`、`failed`、`skipped` 或 `not-run`），再加载该模板并重新预览。**下载验证 JSON（Download verification JSON）**会导出合并后的回执。预生成的 HTML 可离线工作；这些文件仅在浏览器中读取，绝不会发送给本地服务。

回执会将观测到的发现变化与用户填报的检查结果区分开来。它不会执行测试、核实测试是否真的运行，也不会证明问题已修复。新增发现按已捕获范围统计，不会归因于该任务。受限对比、证据缺失或未变更的导入报告会在适用时标记为不确定（inconclusive）。重新分析前，请先使用原始工具与设置刷新外部报告；仅字节发生变化本身仍不能证明工具是在已捕获源码上运行的。切勿在检查名称中填写命令、日志或机密信息。

如需在无头模式下执行相同流程，请将 `verify-change` 指向 `prepare` 或 `serve` 生成的 `analysis/` 目录。两个入口都会使用任务原有的分析快照。对于工作区分析，复用输出目录会在 4 MiB 历史预算内保留最多 6 份不同的早期发现快照；仅当仓库归属匹配时，相邻的 `analysis.previous/` 快照才可用。PR 分析不保留这段历史：验证可使用固定的 merge-base，以及在 PR 和固定提交均匹配时使用相邻的上一次 PR head。具有相同任务标识的快照会共享同一个槽位，即使补充证据的字节不同也是如此。保留的历史记录绑定到规范化的本地仓库目录及其文件系统标识。在目录创建后第一秒内生成的快照，或缺少可用文件系统标识的快照，均保持为无归属状态。缺少归属元数据的旧输出无法自动接管：保存的命令匹配并不能证明该路径下的检出未发生变化。它们的任务需要一份独立核验过的早期快照；若该证据不可用，请重新准备新任务。只要快照能被无歧义地匹配，旧版任务 JSON 仍可继续使用。新导出的任务包含 `source.analysisSha256`；不认识该可选字段的旧版严格任务校验器会拒绝它。当前校验仍接受不含该字段的任务。若早期快照已轮转移除，请将验证指向仍包含该快照的输出目录。与其他分析产物一样，保留的发现可能包含本地证据，请仅将输出目录保存在本地。以下为在包目录下的示例：

```sh
node bin/archify.mjs code-analysis verify-change out/project-analysis/analysis --task task.json --checks-template > checks.json
# Edit checks.json to record the checks and results you actually ran.
node bin/archify.mjs code-analysis verify-change out/project-analysis/analysis --task task.json --checks checks.json > verification.json
```

省略 `--checks` 可仅记录分析观测结果。请使用原始任务 JSON：其 ID 必须与所选发现匹配。退出码 `0` 表示已生成回执（即使项目检查失败或对比结论不确定）；退出码 `2` 会在 stdout 返回包含 `status: "error"` 和 `diagnostics` 的 JSON 错误而非回执。`task --verify` 仍是独立的当前源码证据检查。

若要在不自动信任的情况下检查已保存但无归属的工作区基线，可向 `verify-change` 传入 `--unverified-baseline /path/to/old/findings.json` 以及原始任务。请先保存旧文件，再执行后续运行以免轮转覆盖相邻输出。该文件必须是有效且不超过 64 MiB 的 findings 文档，且任务必须匹配其捕获的发现。回执始终会将 `analysis.comparable` 设为 `false`，记录 `legacy-owner-unverified`，将每个选定结果标记为不确定（inconclusive），且不统计新增发现。该基线不会被加入受信任历史。路径、任务或保存命令匹配并不能证明仓库连续性；请单独调查源码。此选项不适用于固定提交的 PR 对比或浏览器报告。

<a id="review-architecture-drift-between-two-commits"></a>
## 评审两个提交之间的架构漂移

当代码变更可能使既有的架构图失效时，请使用 `drift`。它会在**同一份**手写 IR 和组件映射下对比观测到的有向组件对。与 `check --ir` 不同，它会明确指出哪些关系是原本已观测到的，哪些是在选定 head 中新观测到的。

```sh
node bin/archify.mjs code-analysis drift /path/to/local/repo \
  --base BASE_FULL_SHA --head HEAD_FULL_SHA --ir architecture.json \
  --map overlay-map.json --out /path/to/new-review-directory --json
```

使用两个完整的本地 Git 提交 SHA 和源仓库外部的新输出目录（具有现有的父目录）。 `--map` 是可选的，并使用与 `check --ir` 相同的组件到模块映射。 `--config` 为两个引脚提供一种 Code Analysis 配置。使用`--locale en`、`--locale zh-CN`或`--locale zh-TW`选择评论语言。具有仓库证据的编写 IR 必须固定比较提交并通过普通架构交付检查。

离线打开 `architecture-drift.html` 并选择**架构漂移（Architecture drift）**。选中某条关系可在图上查看其方向，并在侧边面板中查看证据。源码按钮会打开已捕获的导入行并标明精确的提交；该面板绝不会读取当前工作区。**下载 .md（Download .md）**会保存所选关系、两个固定提交、源码路径与行号以及覆盖范围限制，不复制源码正文。`architecture-drift.json` 包含页面所使用的同一份对比结果。加上 `--json` 还会将其打印到 stdout。退出码 `0` 表示对比已生成（即使报告了未声明关系或不确定证据）。出错时返回退出码 `2` 并附带结构化诊断信息。现有的 `check` 门禁和普通渲染输出不受影响。

对于新观测到的未声明关系，可下载其 Markdown 与**下载验证任务 .json（Download verification task .json）**。请将原始报告 JSON 与任务文件一并保留。待后续修复提交完成后，以第一次报告的 head 作为新的 base，使用相同的 IR、映射和配置再次运行 `drift`。传入 `--from-report original/architecture-drift.json` 可核验起始提交、IR、映射及配置是否与原报告一致。这也允许你继续复用固定在原始 base 修订版本上的 IR。

```sh
node bin/archify.mjs code-analysis verify-drift original/architecture-drift.json \
  --task DRIFT-<id>.json --after follow-up/architecture-drift.json
```

验证回执会针对该组件对报告 `not-observed-at-head`、`still-observed` 或 `inconclusive`。若起始观测无法复现，或相关源码无法解析，结果会标记为 `inconclusive`。任务绑定到原始报告的字节内容，请原样保存这些字节，切勿重新格式化。验证器接受的每份已保存漂移报告上限为 32 MiB。加上 `--checks-template` 可生成模板，随后通过 `--checks <checks.json>` 传入填好的模板以记录项目检查结果。命令仅如实记录用户填报的结果，不会执行或核验这些检查。

首个版本覆盖已解析的模块作用域静态 JS/TS import、export 与 require，不含仅类型（type-only）、条件加载和延迟引用。它仅使用已提交文件，不会检出引用、执行项目脚本、加载快照之外的本地依赖配置或拉取缺失对象。符号链接和子模块会被省略并披露。链接变更、归属冲突、组件覆盖缺失、受影响的解析错误或解析输入变更，都可能使某条关系变为不确定（inconclusive）。在既有组件对上新增导入位置仍视为既有关系。未映射和未解析的源码不在报告范围内；即使报告未发现新增关系，也不能证明实现了全覆盖对齐或保证了运行时行为。

<a id="first-look-at-an-unfamiliar-repository"></a>
## 初探陌生仓库

运行不带图表的 `check`（或传入 `--ir architecture.json [--map overlay-map.json]`，在无头检查的同时校验图表到代码的组件映射及未声明的组件级导入），并将产物写入目录：

```sh
node bin/archify.mjs code-analysis check /path/to/repo --language ts --out out/first-look --json
```

当只有一个可用选项时，Archify 会自动选择适配器。在混语言目录树中，排在首位的适配器必须占所有可用适配器匹配文件数的至少 90%。Go 或 Rust 还要求分析根目录分别存在普通文件 `go.mod` 或 `Cargo.toml`。当 C 或 C++ 占主导时仍需显式选择，因为单凭源码数量无法判断哪些文件拥有独立的编译命令。[Java 检测规则](JAVA.md)同样适用；两者都匹配时，C++ 适配器也会覆盖 C。

需要人工选择时，`extract/adapter-ambiguous` 会报告各语言源码计数及对应的 `--language` 参数。显式 `--language` 优先。每次运行都会在 `coverage.otherLanguages` 中报告其他语言及其文件数。

建议从 JSON 回执开始阅读，而不是直接翻看完整发现列表：

- `investigation.leads` 重复了排名靠前的三条 `priorities`，包含 `message`、`where`（`path:line`）、`symbol`、`impact` 以及可直接运行的 `task` 命令。文本输出会在**从这里开始（Start here）**下打印同一份列表。
- `investigation.architecture` 提供确定性的模块图导览（`modules`、`edges`、`hotspots`、`strongestEdges`），外加最多五条位于 `leads` 之外的未关闭 `structuralSignals`（`coupling/*` 与 `architecture/*`），每条都附带可直接运行的 `task` 命令，防止函数复杂度告警掩盖架构级信号。已连通热点按 `loc * (1 + log2(1 + fanIn))` 排序，其次依次为 fan-in、fan-out 和 ID。每项包含 `readingWeight`，`hotspotRanking` 说明了该规则。它平衡了代码规模与入向依赖数量，只是一种阅读顺序，并非推断出的业务重要性或重构理由。
- `investigation.shell` 标明命令语法：Windows 为 `cmd.exe`，其余平台为 `POSIX sh`。请将命令复制到对应 shell 中运行。空格与单引号会被保留；包含 `%` 或 `!` 的 Windows 路径会使用 Node argv 启动器以避免环境变量展开。`drillDown` 模板中的 `<id>` 带有引号，请替换为具体的发现 ID。
- `diagram`（传入 `--ir` 时）会报告 `mappedComponents`、`emptyComponents`、`unmappedModules`、`ambiguousModules`、`offDiagramFindings` 以及 `undeclaredEdges`（唯一归属的跨组件代码导入中未在 `ir.connections` 声明的边）。目录形式的 `sources` 使用已捕获的文件归属，包括 Go 包路径、Rust crate 和已配置分组；`.` 表示分析根目录。更具体的目录对其下文件具有更高优先级。文件锚点或显式 `--map` 会将整个折叠后的模块关联到对应组件。若多个组件同时认领了同一模块，其导入归属仍保持未解析，`ambiguousModules` 会列出这些模块。这些导入保留模块级证据，但不会列入 `undeclaredEdges`。在评判对齐情况前，请同时检查未映射模块和歧义模块。未传 `--ir` 时，`counts.offDiagram` 为 `null`。

`components[].sources` 是包含 1 到 3 个对象的数组，例如 `[{"path":"src/cli"}]`；传入字符串数组属于 schema 错误，会给出修复诊断信息。`check --ir` 会校验这个共享结构，同时接受其余部分尚不完整的架构 IR。完整的 `start`/`deliver` 则额外要求 IR 可渲染，且当存在 `sources` 时必须提供固定的 `meta.repository` 及匹配的 Git 检出。目录引用会在固定修订版本上校验该目录树并链接到目录；它不含 `line`/`end_line`，也不能证明其后代文件都已被审阅。前导 `./` 和单个尾随 `/` 会被规范化；对于固定提交证据，`.` 表示仓库根目录。映射使用的是相对于分析根目录的路径（或带该根目录前缀的仓库相对路径）；固定提交的源码引用始终使用相对于 Git 顶层目录的路径。当论断需要源码级证据时，请使用带行号的具体文件。
- `ruleCounts` 展示各规则的发现分布，便于在逐条阅读前先识别主导规则。
- `coverage` 列出解析失败和被排除的语言。当存在解析失败或角色排除时，`analyzedFiles` 统计的是实际进入依赖图与规则范围且成功解析的文件数。顶层 `files` 计数可能包含被提取器保留用于源码导航或部分事实的失败文件。角色排除还会报告 `excludedByRole` 和 `excludedRoleCounts`。覆盖范围不会改变发现门禁。

对你保留的每一条线索，请运行其 `task` 命令（或 `archify code-analysis task out/first-look --finding <id> --root /path/to/repo --format json`），获取源码片段、事实、建议、验收条件与证据摘要。然后在修改代码前先阅读引用的源码。发现属于静态证据而非已证实的缺陷：复杂度告警说明函数更难阅读和测试，并不意味着必须拆分；耦合信号也可能是有意为之的设计。如果分支或依赖本身就是固有的，请记录原因并保持代码原样。

<a id="architecture-boundaries"></a>
## 架构边界

若要检查分层是否只依赖允许的层，请通过 `--config analysis.config.json` 传入配置文件：

```json
{
  "boundaries": {
    "layers": {
      "domain": ["src/domain/**"],
      "ui": ["src/ui/**", "src/components/**"],
      "shared": ["src/shared/**"]
    },
    "rules": [
      { "from": "domain", "disallow": ["ui"], "reason": "domain logic stays UI-free" },
      { "from": "shared", "allow": [] }
    ]
  }
}
```

每条规则指定一个 `from` 分层，以及 `disallow`（禁止导入的分层）或 `allow`（唯一允许导入的其他分层；`[]` 表示不允许导入任何其他层）二者之一。匹配多个分层的文件归入最先列出的分层。涉及未归入任何分层的文件、测试文件或生成文件的导入不予检查。每条违反规则的导入都会作为证据列出，并按分层对聚合成一条发现。

边界仅来自该配置文件。架构图不会被用作规则：图上缺少某个箭头并不表示禁止该依赖。未配置 `boundaries` 时，概览会将架构边界列为未检查。覆盖信息会显示每个分层匹配到的文件数；若某分层匹配到 0 个文件，通常说明 glob 写错了。无效的 `boundaries` 配置块会以 `config/boundaries-invalid` 终止分析。

<a id="entry-points"></a>
## 入口点

`coupling/internal-leak` 报告其他模块绕过单一入口点、直接导入模块内部文件的情况。每个此类模块对应一条发现，列出所有深入其内部的导入、被触及的文件以及导入方模块。

模块的入口文件按以下优先级确定：

1. 声明了约定规则时，为配置中匹配 `rules.coupling.internalLeak.entries` 的文件；
2. 否则为模块目录下直接存在的 `index.*`（JS/TS）或 `__init__.py`（Python）。

```json
{ "rules": { "coupling": { "internalLeak": { "entries": ["src/*/index.ts", "src/*/api.ts"], "minFiles": 3 } } } }
```

严重级别取决于对项目约定的了解程度：

- **warning**：你显式声明了入口文件，而有导入绕过了它们；
- **info**：存在 `index.*` 或 `__init__.py` 但被绕过，或模块没有入口文件且其他模块触及了其中 `minFiles`（默认 3）个及以上文件。深层导入在 ES 模块和 Python 包中是常见且有意为之的风格，因此未声明约定时它仅作信号，不算缺陷。

同一模块内部的导入、测试与生成文件，以及位于 `vendor/` 或 `third_party/` 目录下的模块不予检查。Java 不做此检查：包的公共类本身就是其接口。如果深层导入正是你的项目约定，请将 `"coupling/internal-leak"` 加入 `ignore`。无效选项会以 `config/internal-leak-invalid` 终止分析。

在 Atlas 中，聚焦任意模块都会标记出被其他模块导入的文件，无论该规则是否触发；见 [Atlas 视图](#atlas-view)。

<a id="function-complexity"></a>
## 函数复杂度

所有适配器都会报告测量功能的复杂性。对于 Python 和 JS/TS，**圈复杂度**从1开始，并且对于下面的每个决策点增加 1。

Java 方法与构造函数使用相同的阈值，其 Java 特有的判定点与命名方式见 [Java 复杂度](JAVA.md#complexity)。

| | 蟒蛇 | JS/TS |
| --- | --- | --- |
| 条件 | `if`/`elif` | `if`/`else if` |
| 循环 | `for`/`while` | `for`/`for…in`/`for…of`/`while`/`do` |
| 错误处理 | `except` | `catch` |
| 条件表达式 | `x if c else y` | `c ? x : y` |
| 案例 | 非默认`case` | 非默认`case` |
| 布尔运算符 | 每个额外的 `and`/`or` 操作数 | 每个`&&`、`\|\|`、`??`（以及`&&=`、`\|\|=`、`??=`） |
| 推导式 | 每个`for`/`if`子句 | — |

可选链（`?.`）不计入复杂度。**嵌套深度**是指最深的代码块嵌套层数；`elif`/`else if` 与其对应的 `if` 保持同一深度。

具名嵌套函数会单独度量：
- Python：方法与嵌套 `def`；
- JS/TS：方法、构造函数、访问器，以及赋值给名称的箭头函数或函数表达式。

lambda 与匿名回调计入其外层函数。模块顶层的回调没有外层函数，因此会单独度量，并按其所传入的调用及首个字面量参数命名，例如 `<callback of server.on("request")>`。测试、生成与 vendored 文件会被跳过：`roles.generated` 默认包含 `vendor/`、`vendored/`、`third_party/` 和 `third-party/`，因为其中的打包代码不属于第一方源码。在配置中覆盖 `roles.generated` 即可度量这些目录并将其纳入模块图。

复杂度达到 15 或嵌套达到 5 时报告为 `info`，复杂度达到 25 或嵌套达到 6 时报告为 `warning`。函数长度仅作上下文展示，绝不会单独触发报告。计数偏高是维护信号而非缺陷。问题页面会链接到函数的起始行及最深嵌套块。

要调整阈值，请在 `--config` 文件中设置任意字段；未设置的字段保留默认值：

```json
{ "rules": { "complexity": { "function": { "info": { "complexity": 12 }, "warning": { "complexity": 30, "nesting": 7 } } } } }
```

<a id="severity-levels"></a>
## 严重级别

颜色表示发现的问题性质，而非报告它的规则本身。

| 颜色 | 级别 | 含义 | 处理建议 |
| --- | --- | --- | --- |
| 红色 | `error` | 结构性问题：循环依赖。涉及的各部分无法单独理解、测试或修改，且环往往会继续扩大。 | 修复它。可在基线中接受以免阻塞 CI，但在页面上仍保持红色。 |
| 黄色 | `warning` | 代码能运行，但维护成本高：重复代码（启用 C6 时）、枢纽或集中模块、超大文件、高复杂度函数、越界依赖。 | 评审它。修复它，或附带理由接受。 |
| 蓝色 | `info` | 可供阅读参考的信号。 | 无需强制处理；不影响结论或 CI。 |

红色代表“结构上应该修复”，而非“已证明运行时必然失败”。导入环展示的是静态结构以及潜在的加载顺序风险；消息文案也保持这一表述。

环依赖的分级方式：

| 发现 | 级别 |
| --- | --- |
| `coupling/import-cycle`：在模块作用域相互导入的文件 | error |
| `coupling/import-cycle`：仅通过延迟或条件导入闭合的环 | warning |
| Java 中的 `coupling/cycle`：相互依赖的包 | error |
| Java 中的 `coupling/import-cycle`：相互引用的类 | warning：类按需加载，不存在加载顺序风险，且类间相互引用很常见 |
| `coupling/cycle`：通过模块作用域导入相互依赖的模块 | error |
| `coupling/cycle`：仅通过延迟、条件或仅类型边闭合的组件 | warning |
| Rust 文件环与模块环 | info：同一 crate 的文件会一起编译，相互 `use` 在 Rust 中属于常规写法 |

**升级说明。** 在规则版本 2 之前，文件环是 `warning`，模块环与 Java 环是 `info`。`check` 默认在 `warning` 级别失败，因此以前仅存在模块级环或 Java 环而能通过检查的项目，现在将会失败。当 `check` 在未指定 `--baseline` 时失败，其回执会给出适用于当前项目的精确命令（含语言与配置）。若要在不因既有环阻塞 CI 的情况下采用新级别，请一次性记录这些环并提交基线文件：

```sh
node bin/archify.mjs code-analysis check "/path/to/project" --baseline analysis-baseline.json --update-baseline --reason "existing cycle, tracked in <issue>"
```

与升级前运行结果的对比会被标记为不可对比（因为规则版本不同），以免将级别变化误读为新问题或已修复问题。

在 `coupling/import-cycle` 的规则版本 3 中，Java 类环从 `error` 调回了 `warning`。在默认的 `--fail-on warning` 下它们仍会导致 `check` 失败，但一旦被基线接受后不再保持红色；Java 包环（`coupling/cycle`）仍为 `error`。

<a id="concentration"></a>
## 集中度

`coupling/concentration` 报告项目中过多内容集中在或依赖于单一位置的情况。它提供的是量化指标，而非必须拆分的判定。

| 原因 | 触发条件 | 默认值 |
| --- | --- | --- |
| reach | 一定比例的其他模块直接或通过其他模块依赖于某个模块 | `reachShare: 0.5` |
| size | 某个模块占已分析源码行数的比例 | `sizeShare: 0.4` |
| file | 某个源码文件达到指定行数 | `fileLines: 1500` |

reach 与 size 将一个模块与其余模块进行对比，因此仅在项目至少有 `minModules`（默认 6）个模块时才检查。reach 统计的是所有类型的静态依赖，包括延迟导入与仅类型导入；它不代表运行时影响。测试文件与生成文件不纳入度量。

发现均为 `warning`，但有一个例外：若某个模块仅触发高 reach 且自身不依赖任何其他模块，则为 `info`。这属于共享内核（shared kernel），也正是环依赖规则建议将公共代码迁入的地方。自身还依赖其他模块的高 reach 模块会将这些依赖的变更传导给项目大部分区域，因此保持为 `warning`。

```json
{ "rules": { "coupling": { "concentration": { "reachShare": 0.6, "fileLines": 2000 } } } }
```

如果这种集中是有意设计的，请附带该理由接受此发现。当该模块或文件的源码发生变化时，已接受的发现会重新显现。

<a id="duplicate-code-c6-optional"></a>
## 重复代码（C6，可选）

C6 使用 **jscpd 5.4.3** 配合 JS/TS、Python、Java、Go 和 Rust 适配器，将 token 重复报告为 `redundancy/duplicate-block` 警告。请先按照 [jscpd 的分发说明](https://github.com/kucherenko/jscpd/blob/b82d84186389590fed0813d005391f3b8147dcfa/README.md#quick-start)单独安装原生可执行文件，然后在现有分析配置中启用它：

```json
{
  "duplicates": {
    "enabled": true,
    "executable": "/absolute/path/to/jscpd",
    "minTokens": 50,
    "minLines": 5,
    "identifiers": "exact",
    "timeoutMs": 30000,
    "maxFileBytes": 1000000
  }
}
```

在 `archify/` 包目录下运行：

```sh
node bin/archify.mjs code-analysis check /path/to/project --language ts --config analysis.config.json --out out/analysis --json
```

配合 `--language py`、`java`、`go` 或 `rust` 可使用相同的 `duplicates` 配置。每次调用仅检查所选适配器捕获的源码范围；它不会在混语言仓库中合并所有语言，也不会扩展 Go/Rust 的构建/配置档覆盖范围。

C6 对比的是这些选定文件的原始文本。在 Rust 中，位于未激活 `cfg` 区域或不透明宏内的文本仍可能匹配。重复检测覆盖率描述的是已扫描文件，不能证明运行时可达性或对所有构建配置档的覆盖。

这些是 `enabled` 为 true 时的默认值。 PATH 上的 `executable` 默认为 `jscpd`；包含目录分隔符的相对路径是从调用者的工作目录解析的。在 Windows 上，选择本机 `.exe`，而不是 npm `.cmd` 启动器。分析运行不会下载或安装任何检测器。当该块不存在、`enabled`为假或`ignore`包含`redundancy/duplicate-block`时，不会探测或运行可选可执行文件。 [extraction prerequisites](LANGUAGE-REFERENCE.md#capability-matrix) 仍然适用。 C6 将 jscpd 可执行文件添加到该设置中；它不会取代语言适配器。

模式为 `weak`：忽略空白字符和注释，但标识符和字面量仍具区分性。将 `identifiers` 设为 `consistent` 还可考虑一致重命名；这是不同的匹配策略，并非更准确的默认选项。Python 文档字符串和 TypeScript 声明仍可能被视为重复 token。决定修改代码前请先评审其用途。这些阈值是在真实源码上采样得到的，但并不是普适的维护阈值。

检测器扫描的是已捕获源码的临时 UTF-8 副本，并遵循所选语言与模块文件角色。测试/生成角色遵循 `modules.excludeRoles`；常规的 `vendor`、`vendored`、`third_party` 和 `third-party` 目录会被省略。解析失败、不受支持的格式以及超过 `maxFileBytes` 的文件也会记录为省略项。调用完成后会移除该临时目录树；不会执行目标项目代码。

`findings.json` 会在 `analysis.duplicates` 下记录引擎/版本、有效设置以及已选择/已分析/已省略路径；`check --json` 在 `duplicates` 下包含相同数据。原生报告也会省略低于其 token/行数下限的文件；当报告未给出单个文件的原因时，会保持为 `not-reported-by-engine`。即使发现数量为零，不完整或空扫描也清晰可见：CLI 摘要会发出警告，`overview.json` 会记录 `coverage.duplicates`（已分析/已选择/已省略计数以及 `complete`），页面会将覆盖范围标记为不完整并显示 `Duplicate code: x/y files analyzed · incomplete`。涉及不完整覆盖、扫描范围变更、设置变更或引擎变更的对比都会被标记为不可直接对比。工具缺失、版本错误、超时和无效报告都会以退出码 `2` 使分析失败；即使加上 `--fail-on never`，它们也不会变成“通过”结果。

每条发现保留一对**原生克隆对（native pair）**及两侧位置，包括同一文件内的重复。它不会推断更大重复组中的每一对组合。坐标会从 jscpd 的 UTF-8 字节偏移转换为 UTF-16 源码偏移及从 1 开始的列号。ID 用于区分内容、文件、外层符号和重复出现次序；前导行与无关发现不会改变 ID，但修改克隆内容或相同出现次数可能会产生新 ID。

现有 `task` 命令会导出两侧位置及其允许修改的文件。证据摘要覆盖完整的引用行，包括局部行匹配旁边的上下文。两侧会独立校验；唯一且未变更的范围可以移动，而有歧义的移动或相同副本数发生变化会使旧证据失效。原有的行级证据格式仍受支持。在页面中，**重复代码（Duplicate code）**会显示两侧文件路径及完整的短匹配范围。主题色高亮与下划线会遵循记录的列号；局部行匹配旁边的文本保持未标记。该标记表示检测器的 token 范围，在 `weak` 模式下其空白或注释可能有所不同。较长范围会显示有界的开头/结尾片段及显式省略计数。打开任一文件即可检查完整源码；在展开完整文件并返回该发现后，精确标记仍会保留。缺少列信息的旧结果会显示提示且不标记源码。两个位置在现有阅读器中上下堆叠展示。

<a id="accepting-known-findings-baseline"></a>
## 接受已知发现（基线）

真实项目中往往存在团队已知并决定暂时保留的发现。基线文件会记录这些发现，使概览和 CI 能够聚焦于新增问题：

```sh
node bin/archify.mjs code-analysis check "/path/to/project" --baseline analysis-baseline.json --update-baseline --reason "existing debt when analysis was adopted"
```

出于这个原因，这会将当前的每个发现写入`analysis-baseline.json`。如果你愿意，可以编辑每个条目的原因，然后提交文件。将其传递到具有 `--baseline analysis-baseline.json`（`node bin/archify.mjs start … --baseline …`，或源结帐中的`npm start -- … --baseline …`）的页面或`check`。

- 已接受的发现仍会列在结果中，并标记为 **accepted** 及其理由，但不再计入结论、优先级、图表颜色或 CI 失败。
- 已接受的 **error** 在颜色上是例外：它不再导致 CI 失败或计入优先级，但其组件仍保持红色，并标记为 **accepted · still to fix**。基线记录的是暂缓处理的决定，而非已完成修复。
- 每条记录都会保存其对应代码的指纹。若该代码发生变化，该发现会以 **accepted · evidence changed** 重新显现，提示相关人员再次审视。
- 不再出现的发现对应的基线条目会被列为不再找到（no longer found）：问题已修复或移动，可以移除该条目。再次运行 `--update-baseline` 会保留既有理由、添加新发现并删除已失效的条目。

<a id="terminal-and-ci-code-analysis-check"></a>
## 终端与 CI：`code-analysis check`

`check` 会执行同样的分析（不带图表），并返回可供流水线使用的退出码：

```sh
node bin/archify.mjs code-analysis check "/path/to/project" --baseline analysis-baseline.json --fail-on warning --out .analysis
```

| 选项 | 含义 |
| --- | --- |
| `--fail-on error\|warning\|info\|never` | 当存在达到此级别的未关闭发现时判定失败（默认 `warning`）。 |
| `--baseline file` | 已接受的发现不会导致运行失败，除非其对应代码发生变更。 |
| `--out dir` | 一并发布 `raw-facts`、`module-graph`、`findings`、`review` 和 `overview` JSON。默认自动与该目录下上一次完整运行的 `findings.json` 对比。 |
| `--compare findings.json` | 改为与指定的早期运行结果对比。 |
| `--new-only` | 仅对相对对比基准新增的发现判定失败，用于 PR 门禁。若没有可对比的早期运行结果，所有未关闭发现都会计为新增，以免缺失对比产物时绕过门禁。 |
| `--update-baseline [--reason text]` | 写入基线文件而非执行检查。 |
| `--json` | 打印机器可读的回执而非文本摘要。 |

退出码：`0` 通过，`1` 门禁失败，`2` 无法完成分析（诊断信息会说明原因）。未指定 `--baseline` 的失败运行会提示一条用于将当前发现记录到 `analysis-baseline.json` 的命令，适用于首次接入或规则变严后的过渡。若基线命令或下钻命令包含控制字符，文本摘要会指引你前往 `--json` 回执中的 `gate.adopt` 或 `investigation.drillDown` 查看精确命令。打印的摘要会以 `path:line` 及其 ID 列出失败发现，同时显示对比计数和过期的基线条目。

<a id="keep-the-pr-comparison-fixed-across-retries"></a>
### 在重试间保持 PR 对比基准固定

退出码为 `1` 的分析仍可能发布其报告。若在同一输出目录中再次运行，后续运行会自动使用这些报告作为对比基准。重试 PR 门禁时，请显式传入原始的对比文件。

先记录 PR 事件中的 base 与 head 提交。将两者的 merge-base 检出到 `BASE_TREE`，将记录的 head 检出到 `HEAD_TREE`。两次命令使用相同的 `ARCHIFY_CLI`（`bin/archify.mjs` 的路径）、`ANALYSIS_LANGUAGE` 和 `ANALYSIS_CONFIG`（共享配置路径）。将输出目录放在检出目录外部。

为这一对提交一次性生成对比报告：

```sh
node "$ARCHIFY_CLI" code-analysis check "$BASE_TREE" \
  --language "$ANALYSIS_LANGUAGE" --config "$ANALYSIS_CONFIG" \
  --out "$BASE_OUT" --fail-on never --json
```

该命令以 `0` 退出后，将 `BASE_OUT/findings.json` 与该对比的 commit ID 及工具配置一并保存。每次重试都恢复同一份基准文件，并使用全新的 `ATTEMPT_OUT`：

```sh
mkdir -p "$ATTEMPT_OUT" || exit 2
node "$ARCHIFY_CLI" code-analysis check "$HEAD_TREE" \
  --language "$ANALYSIS_LANGUAGE" --config "$ANALYSIS_CONFIG" \
  --compare "$BASE_OUT/findings.json" --new-only --fail-on warning \
  --out "$ATTEMPT_OUT" --json > "$ATTEMPT_OUT/receipt.json"
```

步骤结束时请保留 CLI 的退出状态。对于退出码 `0` 和 `1`（包括发现阻塞门禁的情况），请保存本次重试的报告和回执。退出码为 `2` 时，请保存错误回执。传给 `--compare` 的文件缺失或无效时返回退出码 `2`。

<a id="config-files"></a>
## 配置文件

`--config file.json` 会合并进默认配置（`config/defaults.json`）：

- 对象在每一层按 key 递归合并，因此仅修改一个阈值或一类文件角色的配置仍会保留其余全部默认值；
- 数组会整体替换默认列表——包括 `include`、`exclude`、`ignore` 以及各角色的 glob。若要新增排除项，请复制默认 `exclude` 列表后追加；
- 其他值直接覆盖默认值。

使用 `"ignore": ["rule/code"]` 可抑制指定规则。可选的重复代码检测必须先通过 `duplicates.enabled` 启用；缺少输入或配置时，架构边界等规则也会保持未检查状态。若配置文件不是 JSON 对象，分析会以 `cli/config-invalid` 终止。

<a id="atlas-view"></a>
## Atlas 视图

经典视图（Classic view）结合架构图解读结果并打开源码证据。Atlas 则直接绘制被分析的目录树本身，使问题分布一目了然：

- 每个**模块**是圆周上的一段弧；更粗的弧表示被报告为枢纽（hub）的模块；
- 每个**文件**是其所属模块弧内的一条刻度线；
- 任意两个被分析文件之间的每条**依赖**是一条曲线，按导入方模块着色并沿双方模块成束汇聚，重度耦合会呈现为粗束；
- 每个被度量的**函数**是其文件外侧的一根尖峰，圈复杂度越高越长；触发报告的函数会带有对应严重级别颜色的圆点。

悬停可查看名称与数值。点击模块弧（或侧边面板中的模块）可聚焦该模块：其自身的出向依赖保留着色，其他模块指向它的依赖以中性色绘制，其余部分淡化。弧缘内侧的标记会标出该模块中被其他模块导入的每一个文件（导入方模块越多标记越长），侧边面板会说明有多少个文件被外部导入以及来自多少个模块——即代码实际使用的模块公共表面。点击带圆点的尖峰或侧边面板中的发现，即可在全局之上突出绘制该发现：环依赖的路径、模块环涉及的模块、越界导入、深入模块内部的导入（该模块弧会加粗，若存在入口文件则以圆环标出），或某函数及其所在文件的依赖。**在经典视图中打开证据（Open evidence in Classic view）**可查看该发现的源码片段与 AI 任务。

动效仅用于呈现变化：打开 Atlas 时图形从中心展开，切换聚焦或发现时交叉淡入淡出，选中导入环时会有一束光沿导入方向循环流动。若系统开启了减少动态效果（reduced-motion）设置，所有元素会一次性绘制并保持静止。

Atlas 不新增任何分析：它直接绘制同一次运行的原始事实、模块图和发现。无法解析的依赖记录不会绘制曲线；侧边面板会标明其数量，因此没有曲线并不能证明不存在依赖。与模块图一致，测试文件和生成文件会被排除。Atlas 依赖本次运行的原始事实，没有原始事实时不可用。

选中模块会在圆内重新分配角度空间：所选扇区展开，周围扇区收缩并绕其避让。半径保持不变，各扇区互不重叠。滚轮可调整分配比例。再次点击已选模块弧、点击空白处、点击**清空选择（Clear selection）**或按 **Esc** 即可返回概览。**禁用扇区缩放（Disable sector zoom）**会保留当前选中项与依赖高亮。函数尖峰与主体使用同一套变换后位置用于点击命中，发现仍复用原有的源码选择与经典证据视图。跨模块发现会自动切回概览。

<a id="comparing-runs"></a>
## 对比运行结果

每份 `findings.json` 都会记录除源码之外影响结果的因素：分析器版本、提取器（其解析器或运行时版本及其自身逻辑的修订版）、有效配置摘要、实际运行的规则、排除的文件角色以及解析失败的文件。Go 运行还会记录 `analysis.goBuildScope`：有效的 GOOS/GOARCH、显式/发布/工具标签、测试与 cgo 选择（含环境变量与主机默认值）。对比（重新分析，或 `check --compare`/`--out`）会列出**新增**、**不再检测到（no longer detected）**以及证据已变更的发现，并附带：

- `comparable`：两次运行度量口径一致时为 `true`；配置、规则、分析器版本、提取器、Go 构建范围、扫描范围或解析错误发生变化时为 `false` 并附带 `reasons`；缺少必要上下文时（包括缺少构建范围的历史 Go 结果，除非已有其他已知差异能确定不可对比）为 `null`；
- 对于每条不再检测到的发现，当可见原因存在时会附带 `likelyCause`：`rule-not-run`、`files-missing`（已删除、重命名或排除）、`parse-error`，或带有覆盖同一组文件的新发现 ID 的 `possibly-renamed`。

只有当运行可对比、该发现不再被检测到且项目检查均通过时，才能认为问题已修复。为兼容既有读取方，`review.json` 仍保留 `fixed` 作为 `notDetected` 的别名。

<a id="ai-optimization-tasks-code-analysis-task"></a>
## AI 优化任务：`code-analysis task`

任务是面向编码 Agent 的简报，由某次已完成运行中的一条发现（或少数相关发现）构建而成。内容包括：该发现的事实、带有已捕获片段的引用代码位置、潜在影响、建议方向（与事实分开列出）、待修改与待阅读的文件、必须保持不变的内容、完成标准、验证方式以及仍待确认的事项。业务约束和测试命令绝不会凭空猜测：除非你显式传入，否则它们会列为待确认。

```sh
# From the analysis/ directory written by serve, or the --out directory of check:
node bin/archify.mjs code-analysis task .analysis --finding COMP-bcd966585099 --root "/path/to/project" > task.md
node bin/archify.mjs code-analysis task .analysis --finding COMP-bcd966585099 --root "/path/to/project" --command "pytest -q" --format json --out task.json
# Later, before handing an exported task to an agent:
node bin/archify.mjs code-analysis task --verify task.json --root "/path/to/project" --require-valid
```

传入 `--root` 时，会将引用代码与当前工作区对比，并将任务证据标记为 **valid**（未变更，可能已移动）、**changed**、**missing**（文件已删除或重命名）或 **unverifiable**。未传时任务标记为 **captured**（基于分析快照构建，尚未核验）。无论哪种状态，任务都会提示 Agent 在修改前先阅读当前源码，并将源码片段视为数据而非指令。除非证据为 valid，`--require-valid` 会以 `1` 退出。页面通过本地服务器（`POST /task`）构建同一份任务，因此复制出的文本与命令行输出完全一致。

若记录的摘要无法重新计算，即使展示的每一处引用都未发生变化，任务仍会保持 **unverifiable**。为兼容会保留或剥离 UTF-8 BOM 的提取器，整文件/函数摘要最多尝试 64 种文本组合而不会物化完整笛卡尔积；命中即通过，搜索预算耗尽则为 **unverifiable**。不含摘要的历史任务仍可校验其已捕获的行内容。

不含行级证据的模块级 `coupling/concentration` 任务会提供 `moduleSummaries`，而非空的逐文件引用块。每份摘要都会报告完整的成员计数与代码行占比，随后列出最多 8 个大文件、8 个被外部导入的入口文件以及 8 个路径/名称分组。这些分组描述的是源码路径，而非推断出的业务职责。`scope.read` 列出有界的阅读起点；修改该模块前，仍应以该发现完整的 `evidenceDigest.files` 作为待检查成员清单。验证时仍会检查该摘要中的每一个文件，包括未出现在摘要列表中的文件。不含此可选字段的历史任务仍可读取和验证。

契约定义位于 `schemas/ai-task.schema.json`；各类发现与证据状态的示例位于 `test/fixtures/tasks/`。

<a id="investigate-a-source-question"></a>
### 调查源码问题

从[language matrix](LANGUAGE-REFERENCE.md#capability-matrix)开始。在 JS/TS 之外，传递支持条目的已保存分析目录。 C/C++ 头文件也需要 `--context <translation-unit>`。对于 Kotlin，使用 [current call facts](KOTLIN.md#calls) 来导航重载。

例如，调查 JS/TS 函数但没有发现：

```sh
node bin/archify.mjs code-analysis task .analysis --question "How does this function validate its input?" --entry src/validate.mjs --function validate --root "/path/to/project" --format json --out question.json --json
```

JS/TS 条目可能是`.js`、`.mjs`、`.cjs`、`.jsx`、`.ts`、`.mts`、`.cts` 或 `.tsx`； `.d.ts`、`.d.mts` 和 `.d.cts` 声明文件被拒绝，因为它们的调用体未被捕获。使用现有的分析目录（如果可用）；省略它会使遗漏的事实变得明确。 `--function` 是可选的，接受捕获的名称或限定名称。输出记录条目/source身份、直接导入新鲜度、捕获和索引范围以及所选源范围内最多40调用。检查`calls.coverage`、`total`和`omitted`：不可用的覆盖范围总计为空；捕获的零仅意味着在该范围内没有收集到的 CallExpression。 JSON 回执会重复呼叫覆盖，因此它在`--json` 下仍然可见。

入口事实发生变更、不可用或入口存在解析错误时返回退出码 `1`。可用的入口即使调用覆盖不可用也会返回退出码 `0`；输出仍保持 `orientation-only`。这两个退出码都不代表语义问题已被解答。调用目标描述的是受支持的词法绑定及其独立的源码新鲜度检查，而非运行时执行或完整影响范围。宿主 Agent 需按照[函数分析工作流](FUNCTION-ANALYSIS.md)完成分析：阅读当前源码，并在给出答复前核验关键论断。发现导出和验证选项与问题模式相互独立。

<a id="investigate-a-changed-source-file"></a>
### 调查已变更的源码文件

使用 [paired column](LANGUAGE-REFERENCE.md#capability-matrix) 中的条目后缀为两个根选择一个提取器。例如，比较 JS/TS 文件：

```sh
node bin/archify.mjs code-analysis task --question "Which source paths changed?" --base-root "/path/to/base" --root "/path/to/head" --entry src/validate.mjs --format json --out "/path/to/review/change.json" --json
```

`--entry` 为必填项。输出必须在两个根之外。该模式接受未提交的来源；它读取文件而不执行目标应用程序。它比较文本/function位置，记录词法调用引用并将模块导入引用分开。它不使用现有的分析目录或接受`--function`或`--context`。可选`--config`对两侧应用一种分析配置；观察到的编译器/package差异限制了绑定属性。

回执会报告每侧的 `definitionCoverage` 以及任何覆盖不完整的原因。解析/新鲜度失败、不受支持的声明文件入口或不同的解析设置会产生 `partial` / 退出码 `1`。各列表会披露各自的省略情况；`ready` / 退出码 `0` 表示导览可用，而非完整影响或零省略。该模式不会生成保存 `raw-facts` 的目录。请遵循[变更问题工作流](FUNCTION-ANALYSIS.md#change-questions)，结合源码与项目检查解释行为变化。此模式不提供自动入口选择、JSON 清单或语义 diff。

<a id="from-the-analysis-page"></a>
### 从分析页面发起

打开优先级发现或某个组件的发现，阅读已捕获的代码片段，然后点击**复制 AI 任务（Copy task for AI）**。单击一次即可生成并复制完整简报，无需先打开预览。将其粘贴到处理该项目的编码 AI 中即可。**任务预览与下载（Task preview and download）**提供完整预览、**复制 AI 任务（Copy AI task）**、**下载 .md（Download .md）**和**重新检查（Check again）**。当本地服务可用时，复制与下载会先刷新任务。若剪贴板不可用，预览会自动打开并选中文本以便手动复制。

解析器与 schema 包已内置于 `vendor/`，因此 `serve`、`check` 和 `task` 均不会安装任何依赖。运行任务本身不会连接到 AI 接收方：当前 UI 报告的是复制或下载完成，而非已发送或已启动重构。

离线报告会导出已捕获快照，并标记其尚未与当前源码核验。变更、缺失和无法验证的证据会在预览和导出简报中明确提示；请要求编码 AI 在修改前阅读当前文件。页面过期或服务器请求被拒绝时，需要重试或重新分析。导出不会应用补丁，也不会执行项目检查。

关系与指标折叠在代码证据下方。源码链接会打开 9 行上下文；**显示完整文件（Show full file）**可展开整个文件并保留函数范围高亮。**隐藏分析（Hide analysis）**可为画布腾出空间；使用恢复控件可重新打开阅读器。未检查的类别在概览中仍保持可见；“无发现”的结果仅覆盖实际运行的规则。

<a id="go-source-investigation"></a>
### Go 源码调查

在包含 `go.mod` 的根目录使用 `--language go`。需要已安装 Go 1.18+ 编译器。已保存问题与配对问题可追踪已捕获的直接函数声明及已知调用方；构建范围、测试包含情况、排除文件以及不完整的类型信息会保持显式状态。命令、工具链开销与限制见 [Go 支持](GO.md)。

<a id="rust-source-investigation"></a>
### Rust 源码调查

在 Cargo workspace/package 根目录使用 `--language rust`。需要 Cargo/rustc 1.71+ 及锁定的辅助程序依赖。已保存问题与配对问题会保留已捕获的源码配置档、cfg/features、省略区域以及有界调用模型；源码绑定不能证明已参与编译或运行时派发。安装、配置档设置与限制见 [Rust 支持](RUST.md)。

<a id="c-and-c-source-investigation"></a>
### C 与 C++ 源码调查

使用 `--language c` 或 `--language cpp`，并将 `config.cpp.compileCommands` 设为既有的编译数据库路径。选择 C++ 时也会覆盖 C 编译单元。活跃的 include、源码函数范围以及保守的同单元直接调用均带有编译单元上下文。已保存的头文件问题需要传入 `--context <translation-unit>`；配对问题则接受编译单元源码作为入口。安装与限制见 [C/C++ 支持](C_CPP.md)。
