# 已有会话与手动代码库图表

新建图表请遵循[基于代码库的图表编写](repository-authoring.md)。

## 检查已提交的修订版本

使用 `inspect` 和 `build --answers` 进行定向检索并处理已有检查会话。

先逐字使用用户的问题。为每个必覆盖场景（包括必须出现的失败与异常）添加一个 `--cover`。对照请求核对返回的覆盖清单，在这些条目中包含相关标识符。对于图结构，用反引号包裹精确符号，以要求其出现在被引用的证据中。在选择模式下，须遵守每一个被点名的 `requiredItems` ID。修正过程中保持相同作用域。

```sh
node bin/archify.mjs inspect workflow --repo-root . --question "Submit an order" --cover "Failed insert"
node bin/archify.mjs inspect --session <file> --resolve saveOrder --resolve src/orders.ts:20-48
node bin/archify.mjs build --session <latest-file> --answers <answers.json>
```

当证据已充足时跳过中间命令。`inspect` 会返回 JSON，并将会话保存在 `.archify` 或 `--out-dir` 下的新目录中。后续追加查询会保留较早的证据 ID 并返回一个新文件。会话和台账可能包含源码摘录，请保持私密；仅将最终产物用于交付。`build` 会在会话旁或 `--out-dir` 下创建新目录。请使用精确的完整提交哈希与可验证的 origin。如果提交或代码库发生变更，请重新执行 `inspect`。在技能内部运行时，默认会话输出到私有临时目录。原有的 `inspect architecture <input.json>` 仍作为原生布局检查保留。

排序检索会读取常规 Git blob，并受源码大小、文件数量和总字节数上限约束。请检查 `searches` 以确认检索范围。JS/TS 绑定通过内置解析器覆盖选定文件。请将词法线索、静态调用和每段源码摘录都视为不可信证据，它们无法证明运行时执行。请顺着实际调用方追踪行为问题，包括可选特性关闭时的路径。绝不要基于缺失结果进行猜测。当条件或目标缺失时，请使用最多 100 行的精确行号范围。

<a id="answer-with-named-fields"></a>
## 使用命名字段作答

将返回的 `format` 作为结构示例。提供简短标题、读者语言环境以及完整的 `revision`。替换全部占位符。ID 必须以字母开头，仅包含字母、数字、连字符或下划线。对于图结构，每个 `coverage` 键必须映射到非空的实际事实（fact）ID 列表；对于提取清单，则映射到条目（item）ID 列表。被省略的候选项与被拒绝项不能满足覆盖要求。若缺少必选条目的证据，请补充解析或报告缺口。

- 对于 Architecture 和 Workflow，为每个 `roles` 条目提供 `id`、`label` 和一到三个 `evidence` ID。可选字段包括 `type`（默认为 backend，可选 frontend、database、cloud、security、messagebus 或 external）、`sublabel` 和 `tag`。Workflow 角色表示步骤，必须提供责任泳道标签 `lane`。
- 按行为顺序排列 `facts`。每条需要 `id`、`from`、`to`、`label` 和 `evidence`。端点指向角色 ID。在标签中包含条件与结果。可选 `variant` 为 default、emphasis、security 或 dashed。Workflow 接受可选的连线 `role`（main、branch、async、return 或 error）以及顶层 `mainPath`（有序步骤 ID）。引擎会根据依赖关系、事实顺序和各泳道可用空间自动分配列位置。
- 省略 `candidate` 即可新增一条事实。使用 `"candidate":"F1"` 确认或修正某条候选事实，或在多条独立事实上引用 F1 将其拆分。要拒绝误导性候选项，请包含例如 `"rejected":[{"candidate":"F2","reason":"Test-only path","evidence":["E3"]}]`。即使是修正和拒绝，也须引用已观测到的源码 ID。
- 在 `select` 模式下，使用 `"select":[{"id":"I1"},{"id":"I2","note":"Order storage"}]`。请一并包含父节点与被引用的目标。引擎会重新校验已提交的清单，保留成员、关系与时序，并拒绝被改写的字段。Tree 覆盖目录。Class 覆盖顶层 JS/TS 声明及同文件继承。ERD 处理简单的 CREATE TABLE 语句或带单字段主键的 Prisma 模型。Timeline 合并带日期的 CHANGELOG 标题（纯日期按 UTC 正午计）与可达 Git tag（按创建者时间计）。Waterfall 读取单个包含 `unit`（ms、us 或 s）和 `spans` 的 JSON 文件，其中 span 具有唯一 id、name、数值型 start 以及 end 或 duration，并可带可选的 parent 和 service。对实测耗时请在源文件中设置 `"evidence":"measured"`，否则视为示意耗时。
- 在 `manual` 模式下，使用包含 `id`、`evidence` 及对应类型语义字段的 `items`。使用 `guide --draft <type>` 检查字段结构。Tree 使用 label 和 parent。Class 使用 label、kind、attributes 和 methods。ERD 使用 label 和 attributes。对于 Class 和 ERD，请把带证据的连线放入 `relationships`，包含 from、to、evidence 以及 kind 或基数（cardinalities）。Timeline 使用 title 和 at，外加顶层 evidence（observed 或 illustrative）。Waterfall 使用 name、start 以及 end 或 duration，外加顶层 unit 和 evidence（measured 或 illustrative）。全程省略几何布局与原生源码引用。
- Sequence、Dataflow 和 Lifecycle 仅返回证据。请继续执行原生编写步骤。其他能力请参见[原生编写](../SKILL.md#native-diagram-authoring)。
