# 交付契约

<a id="failed-finalize-and-candidate-repair"></a>
## 定稿验证失败与候选草稿修复

`finalize` 会在第一个未通过的门禁处停止。请优先读取精简的 stdout 或 `evidence.summaryReceipt`；仅当摘要缺少完成一致性修复所需的证据时，才读取完整伴随文件（sidecar）。仅包含 4 项产物检查的回执只是基础校验，并非 showcase 验收：showcase 验收要求全部 9 项检查通过、0 个构图错误且 0 个警告。处理几何布局前，请先修复 `meta.quality_profile` 与 Schema 错误。密集的全字段 ERD 可在首轮全字段通过阶段保留 `standard`：此时要求 0 个结构错误、无连线穿节点失败、字段行完整且分组网格可读，并将构图警告记录下来，而不必在此耗费无休止的时间。

携带 `--candidate-sha256` 时，`finalize` 会校验所提供的摘要，并保持候选草稿不被改动。校验失败时只返回诊断信息，不会自动编辑，也不会指示原地修改。请保持用户冻结的输入文件原样不动；所有经授权的修正都应写入新副本，并省略旧摘要。

对于未携带该参数的可编辑候选草稿，若首次内嵌校验返回的**每一条**诊断均为 `repository-evidence/line-out-of-range`，`finalize` 可将既有引用的 `end_line` 收窄到所固定文件的最后一行，并重试一次完整门禁。前提是起始行已存在于该非空文件中，且源路径、修订版本以及所有其他 authored 内容保持不变。自动修复还要求原始字节与 `JSON.stringify(parsed, null, 2)` 加单个 LF 完全一致；其他格式、BOM、CRLF，或经解析与序列化后会改变的数字写法，均须由作者手动修复，以避免重新序列化改动无关字节或数字精度。文件缺失、起始行非法以及混合错误同样需要作者修复。此操作仅限定引用行号范围，并不证明或修正引用所陈述的事实。`autoRepair` 会在两份回执中记录变更范围及修复前后的哈希。重试通过时保留修复后的候选草稿；此后发生的任何失败或异常都会尝试按字节完整还原（受修复后候选草稿的文件身份与字节保护），并仅使该次重试的当前交付伴随文件失效。外部修改会被保留；若无法安全完成还原，返回的回执会报告 `restore-failed`。失败诊断和 `specification` 描述的是已检查的那次重试，`autoRepair.outcome` 说明原始文件是否已还原。抛出的异常仍属于命令失败，并可能使最后一次持久化的回执停留在较早阶段；只有完整执行并通过的命令才构成交接依据。

遇到 `input/read` 时，请对照当前工作目录检查报错路径，在重试前先定位到可读输入文件，并保持其内容不变。`--repo-root` 参数仅用于定位源码证据。

对于可编辑草稿的校验失败，请先在诊断指出的连通邻域内修改现有 JSON，再重新运行命令。务必保留所要求的语义、有意义的标签、源码证据以及已固定或约定好的拓扑结构。若多条连线共用节点，应做一次整体的布局位置修复，详见[架构布局修复](architecture-layout-repair.md)。遇阻的主路径应整体重排，而不是去微调无关标签。对于构图已经清晰易读的无关区域，保留其现有几何位置。仅当精简证据缺少必要测量值时，才在编辑前使用 `--layout-json`。Workflow v2 以其稳定的编译器回执而非求解器内部状态作为编写依据。

在进行视口修复前，请保留已通过连线检查的最佳候选草稿。如果视口修复引入了新的连线碰撞，应还原先前通过测量的布局，转而解决剩余的画布或文本约束。

编辑完成后，请重新运行完整的 `finalize` 命令（携带 `--quality showcase`；涉及仓库证据的工作同时携带 `--repo-root <repo-root>`）。如果该输出路径已存有其他候选草稿生成的浏览器证据，请为新的 `finalize` 和后续任何 `visual-check` 指定全新的 `--out-dir <output-stem>.review-<revision>`。编辑后请省略此前的 `--candidate-sha256`，因为它绑定的是上一版候选草稿。比较诊断结果时应依据代码、对象、阶段和证据，而绝不能只看错误数是否在减少。修复上限按持久化问题逐一追踪（同样以代码、对象、阶段和证据为键）：新暴露的问题开启自己独立的修复序列。若同一问题经过两次聚焦修复仍未解决，请检查实测几何数据或相关契约；再做一次基于证据的重试后，如仍失败，直接报告具体差距。

仅在需要聚焦诊断时才单独运行 `validate`（涉及仓库证据的工作须传入 `--repo-root`）。其通过回执会标记 `candidateFrozen: true`；此时应直接执行 `nextAction.arguments`（仅替换 `<output.html>`），不要再编辑、重新校验或重读候选草稿。后续的环境失败或证据失败应对着同一份冻结字节重试。若实测结果显示确需修改，则相当于创建了新候选草稿，应省略旧哈希并运行完整的 `finalize`。

<a id="batch-delivery"></a>
## 批量交付

可以并行调研仓库并分别写出独立的候选 JSON 文件。但执行时须按**输出 HTML 所在的物理目录**对任务分组；在同一组内，必须**串行**执行完整的 `finalize` 与 `deliver` 调用。即使文件名不同或使用了符号链接路径，也必须等待前一条命令退出后再启动下一条。若要并发交付，请为每个工作进程分配彼此独立的物理 HTML 目录和独立的审查证据目录（省略 `--out-dir`，或为每个工作进程传入不同路径）。`finalize --out-dir` 只会迁出审查证据，HTML 目录锁仍保留在原处。

目录锁会以 `delivery/concurrent-attempt` 拒绝竞争写入方。请等待持锁方完成，再按顺序重试被阻塞的命令；期间保持锁文件、日志和溯源信息原样不动。所有权校验与陈旧锁恢复规则见[验证与交付](#validate-and-deliver)。

<a id="validate-and-deliver"></a>
## 验证与交付

`render` 以及直接调用的渲染器入口会将分类后的编写失败打印到 stderr（可读诊断信息），并以退出码 1 结束。输入读取或 JSON 解析失败使用 `input/read` 或 `input/json-parse`；输出文件系统失败使用 `output/write` 并指明输出路径；Schema 与布局失败沿用既有规则代码。需要机器可读回执时，请使用公开接口 `validate --json` 或 `deliver --json`；`render` 没有 `--json` 参数。非预期的实现故障在人类可读模式下保留调试信息，在机器回执中统一归为 `internal/unclassified`。

声明的本地图文详解页（Explainer）图表数据文件与原生图表规范文件均属于受保护输入（包括其物理别名）。交付和定稿验证会拒绝任何可能覆盖这些输入的伴随文件，即使在资源准备阶段失败也是如此；无法检查的草稿不会发布失败证据。

每个交付产物都配有两条产物专属的元数据路径。当输出文件名主干（stem）过长而无法容纳这些派生文件名时，Archify 会将其截断并追加稳定哈希：

- `<output-stem>.delivery.json` 记录最近一次已完成的尝试。
- `<output-stem>.delivery-pending.json` 是进行中尝试的恢复日志（journal）。

对于字面上已匹配 Archify 预留有界名称标记的产物主干，当编码后的伴随文件缺失时，旧版无命名空间原始溯源伴随文件仍作为读取回退。而旧版无命名空间原始挂起日志则是一道独立的 fail-closed 屏障：即使编码后的挂起日志同时存在，它也会阻止检查与重新交付，且两个日志都不会被静默替换。

一个目录级锁 `.archify-delivery-lock.json` 用于串行化解析到同一物理输出目录的所有交付。此举有意防止大小写差异、Unicode 规范化差异、Windows 短文件名以及符号链接别名在同一文件系统位置创建出互不感知的多个持有者。其权衡是：同一目录下不同产物名的交付也会串行运行；溯源信息与挂起日志则仍保持产物级独立。

为保证迁移安全，Archify 还会检测并保留位于目标产物旁的旧版 `<output-stem>.delivery-lock.json`。既有的旧版锁条目同样构成 fail-closed 恢复屏障。新版本交付在持有目录互斥锁期间，还会为“请求拼写”和“已有产物的物理目标拼写”临时持有旧版格式的围栏（fence）。加锁顺序是先获取目录锁，再在写入日志或产物前获取所有必需的兼容围栏；释放顺序则是先删除目录锁，再删除这些围栏。这可阻止使用任一已知拼写的旧版 Archify 二进制文件闯入本次交付。若某个旧版围栏的原始 HEAD 时代文件名超出宿主机的单级文件名长度上限，则会予以省略，因为旧版二进制文件在该宿主机上同样无法创建该锁或交付该产物。

`deliver` 在创建或替换恢复日志之前，通过独占的 `open(..., "wx")` 获取目录锁。独占创建成功后，会生成绑定到本次尝试的内部不透明所有权凭证（ownership capability）。日志创建、失败溯源记录、双文件提交、回滚、日志定稿以及锁释放中的每一步，都会在即将变更共享状态的操作内部核验当前凭证。被拒绝的竞争方既不会创建日志，也不会写入失败溯源。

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

该锁协议面向本地文件系统上协作运行的 Archify 进程（Node.js 18 及以上）。PID、回执和文件身份比对属于防御性检查，而非原子 compare-and-swap。兼容围栏覆盖请求拼写和已有产物的物理目标拼写，但无法枚举任意硬链接名称或此前未知的文件系统别名，因此经由这类别名的跨版本混用交付不在保障范围内。本契约不宣称在 NFS、SMB 或其他网络文件系统上具备分布式锁正确性，也无法阻止无视该协议的外部进程替换共享路径。

所有防覆盖（no-clobber）HTML 发布器（`render`、`deliver`、`compare` 与 `preview`）都会在暂存之前捕获请求的目录项、规范写入槽位、物理父目录，以及已有目标的类型、设备/inode 身份与权限模式，并在替换前立即重新校验该快照。既有的写入目标必须是**仅有一个硬链接名**的常规文件。拥有多个硬链接名的目标会以 `output/target-hardlinked` fail-closed 失败：因为替换请求名称无法将未知的兄弟名称作为同一次发布一并更新。硬链接仍可用于读取身份识别及输入/别名冲突检查，仅不支持作为写入目标。指向单链接常规文件的符号链接仍然受支持：发布会保留符号链接条目本身，并对解析后的目标执行同一套协议。目录、FIFO、套接字、设备文件、权限变更、新出现的占位者以及身份无法确定的情况，均会在替换前失败。

发布机制提供的是防覆盖与可恢复性，而非针对既有目标的崩溃原子替换。为避免覆盖在最后一次身份检查之后才出现的占位者，Archify 会先将绑定的旧文件保留在私有恢复备份中，通过身份绑定的隔离操作移除公开名称，再以独占硬链接创建新的公开名称。若捕获到异常，只要公开槽位和恢复绑定仍允许，就会执行回滚。如果进程在这些命名空间操作之间被中断，公开路径可能会暂时缺失，而经过校验的旧字节仍保留在相邻的私有恢复备份中。单产物发布会将原始槽位/别名身份以及备份的 inode、权限模式、SHA-256 与字节数记录在私有目录 `.archify-remove-*/publication-recovery-v1.json` 中，与 `previous` 并列存放。如需让某次被中断的发布重新可见，请停止并发写入方并运行：

```bash
node bin/recover-output.mjs /absolute/path/to/.archify-remove-<id> --json
```

这是显式恢复操作，而非目录扫描器。在建立硬链接前，该辅助工具会检查父目录或别名是否变化、记录或备份是否被篡改或存在多硬链接、摘要或 inode 是否不匹配，以及公开目标是否已存在。它只通过防覆盖硬链接进行还原，因此会保留新出现的占位者而不予覆盖；也绝不会递归删除未知条目。已完成的恢复操作是幂等的。该记录只是供独立校验的证据，而非恢复任意私有字节的授权：工具仅接受位于原始物理目标父目录下、由工具生成且目录身份一致的子目录中的记录。请准确传入被中断进程所报告的目录路径，遇到存疑记录时人工检查。非协作进程仍可能在这些检查完成之后、Node.js 调用 `linkSync` 之前交换路径名（Node 未暴露绑定文件描述符的 link 操作）；此时链接后的身份校验会 fail-closed 失败并保留恢复证据，而不会声称恢复成功或删除身份存疑的名称。如果恢复过程本身在建立链接后被中断，旧的公开字节和私有备份可能同时留存；再次运行恢复时将保留公开目标，需要运维人员显式处理。在支持目录同步的平台上，记录文件会在旧公开名称退役前执行 fsync；经测试的保证范围是进程被杀死后的恢复，不宣称涵盖断电、存储控制器故障、NFS 或 SMB 持久性。双文件流程会将备份保存在私有事务暂存区中。对 `deliver` 而言，挂起日志和锁会使严格检查器保持 fail-closed。可移植的 Node.js 文件系统 API 不具备既原子替换既有名称又拒绝覆盖迟到占位者的路径名 compare-and-swap：`rename` 虽能消除可见性窗口，但代价是直接覆盖该占位者。

确立所有权后，`deliver` 会在渲染前创建恢复日志，并一直保留到可恢复的 HTML/伴随文件双文件提交完成，提交完成后才删除该日志。因此，校验、渲染、双文件提交失败或进程中断都可能遗留日志。日志是一道安全屏障：只要日志或锁路径上存在任何目录项（包括不可读文件、符号链接或悬空符号链接），`check`、`browser-check` 和 `visual-check` 都会 fail-closed 失败。针对同一物理输出目录的交付必须串行执行；前一次尝试必须完成或恢复后，才能开始下一次。

成功的伴随文件包含 `schemaVersion: 1`、`status: "current"`、`command: "deliver"`、唯一的 `receiptId`、图表 `type`、绝对路径 `input`、与受检产物匹配的绝对路径 `output`，以及规范与产物的 SHA-256 和字节数。检查器会将任何缺失、格式错误、不支持或不一致的字段视为无效，也会拒绝作为符号链接（包括悬空符号链接）的伴随文件。检查器会将溯源信息绑定到它实际检查的产物字节上，并在报告成功前再次核验该绑定；并发字节变更会导致检查失败。溯源目录项本身必须是单链接常规文件：当它存在其他硬链接时，`deliver` 和严格检查会以 `delivery/provenance-hardlink-unsupported` fail-closed 失败，且不会扫描或猜测兄弟硬链接名称。

如果当前已验证的持锁方在已存在旧 HTML 的情况下失败，Archify 会写入新的 `status: "failed"` 伴随文件，并保留日志直至恢复完成。若交付在发布前因检查器回执不一致而拒绝发布，则会在记录失败溯源或确认产物与溯源路径均仍不存在之后删除日志。即使旧 HTML 不可读，也不会妨碍写入该失败标记；此时其产物哈希与字节数可以缺失。如果伴随文件被锁定或不可写，Archify 会保留旧伴随文件而非删除证据，同时依靠日志阻止检查器信任它。被拒绝的并发、陈旧或无效锁尝试不会写入失败溯源。若丢失所有权，Archify 会报告 `delivery/ownership-lost`，不会覆盖或删除继任者的产物、溯源、日志或锁，也不会声称已记录失败溯源；失败回执可能报告 `provenance: "unrecorded"`。如果所有元数据路径均不可用，同样适用该未记录状态；任何工具都无法跨进程保存这一事实。请先恢复元数据路径的访问权限并完成一次成功的 `deliver`，再信任输出产物。

为兼容旧流程以及底层的 `render` 命令，没有伴随文件、日志或锁的产物仍受支持，其检查器回执会报告 `provenance: "unknown"`。当工作流要求产物必须经过成功交付时，可使用 `--require-provenance` 将该状态转为非零失败：

```bash
node bin/archify.mjs check <output.html> --require-provenance
node bin/archify.mjs browser-check <output.html> --json --require-provenance
```

<a id="output-path-contracts"></a>
## 输出路径契约

Archify 有意将持久化的 authored 路径与命令行路径区分开来：

- 必填的 authored 字段 `meta.output` 是可移植的 POSIX 相对路径，例如 `reports/diagram.html`。它必须使用 `/`，以非空的 `.html` 文件名结尾，且不得包含绝对路径或盘符相对前缀、URI、反斜杠、空段或点段（`.`/`..`）、控制字符、未配对的 UTF-16 代理项、Windows 备用数据流分隔符或非法文件名字符、末尾点号或空格、DOS 设备名，或任何超过 UTF-8 255 字节 / UTF-16 255 码元上限的层级。它从当前工作目录解析，并在跟随符号链接后仍须物理位于该目录内、且目标以 `.html` 结尾。持久输出/归档配置文件还会保守地拒绝 Windows 8.3 短文件名形态（如 `PROGRA~1`）；描述性的仓库/Git POSIX 路径使用另一套配置文件，不受此限。
- 显式传入的 CLI 输出参数采用当前宿主机的原生语法。它们可以是相对或绝对路径，使用原生分隔符，并可解析到当前工作目录之外。在 Windows 上，支持普通盘符绝对路径、UNC 路径和相对路径（包括普通的 `.` 与 `..` 导航）。当 Archify 能够证明已有文件或目录的物理身份时，也接受系统解析出的 8.3 拼写；这项原生别名支持并不会放宽持久输出/归档配置文件对 8.3 形态名称的拒绝规则。扩展长度路径仅限于纯反斜杠、不含点段的 `\\?\C:\...` 与 `\\?\UNC\server\share\...` 形式；设备命名空间、畸形根路径、盘符相对路径（如 `C:file.html`）、当前盘根路径（如 `\file.html`）、备用数据流、保留设备名、非法或末尾文件名字符以及超长路径段均会 fail-closed 失败。POSIX CLI 路径保留 POSIX 文件名规则，不套用 Windows 拼写限制。所有宿主机都会拒绝 NUL、未配对代理项以及超出受支持上限的路径段。

这两套契约不可互换：显式 CLI 输出不会掩盖非法的持久化 `meta.output`（包括缺失该值），且 `validate` 即使不向该路径发布也会检查 authored 输出。工作流 v1 到 v2 的迁移是一个例外：可通过 `migrate workflow old.json new.json --to-schema 2 --output reports/diagram.html` 显式传入可移植的持久替换值；该值仅写入独立校验后的 v2 目标文件。这项迁移候选例外不会修复源文件，也不会绕过任何非输出相关的 Schema 或编译器错误。其他所有修复均须为 `meta.output` 补充可移植的 POSIX 相对 `.html` 路径；除非另有要求，否则无需变更 Schema 版本。

请在完整的首版候选草稿以及每次修复编辑后直接运行 `finalize`。其内嵌校验会在交付前检查候选草稿；仅在聚焦诊断时才单独使用 `validate`。编辑后请省略此前的 `--candidate-sha256`，因为它绑定的是上一版候选草稿。CLI HTML 输出路径必须以 `.html` 结尾（包含跟随符号链接解析后的结果），对比回执路径必须以 `.json` 结尾。类型不匹配会在写入前以 `output/cli-extension` 或 `output/cli-resolved-extension` 失败。这些检查可防止误覆盖不同类型文件，但不会对显式 CLI 目录做沙箱隔离，也不阻止替换同类型的既有产物。

仅在候选草稿冻结后执行最终验证交付：

```bash
node bin/archify.mjs deliver <type> <candidate.json> <output.html> --quality showcase --json
```

`deliver` 会一次性读取规范，将完全相同的字节写入同一目录下的私有候选快照，渲染该快照，运行完整的产物检查器，并且仅在全部产物检查通过后替换目标文件。JSON 回执包含 `specification` 与 `artifact` 两者的 SHA-256 及字节数。`deliver` 在运行检查器前会添加必需的[更新感知](update-awareness.md)提示。哈希绑定的是已交付字节，回执中记录 `updateNotice`。在标题和工具栏留有空间的宽屏交互查看器（Viewer）图表中，这个可关闭提示位于顶部栏，否则位于页脚；它包含一键复制本地化 Agent 更新提示词的按钮和官方发行说明链接。打开页面和复制提示词均可离线工作，且不发起任何网络请求。

对于常规的 Agent 交接路径，请优先使用定稿验证器：

```bash
node bin/archify.mjs finalize <type> <candidate.json> <output.html> --quality showcase --json
```

`finalize` 会调用一次经验证的 `deliver`，复用其内嵌的 showcase 校验结果，然后运行严格的 `check --require-provenance` 和 `browser-check --require-provenance`。它会在第一个失败或跳过的阶段停止，并保留该阶段的完整回执。其 stdout 是一个精简 JSON 对象，包含门禁状态、有界的可执行诊断、产物身份以及证据路径。完全相同的精简对象也会原子写入 `<output-stem>.finalize-summary.json`；常规失败修复请直接读取该文件。当诊断被截断时，`diagnosticSummary.omittedByCode` 会按诊断代码统计未显示的条目数，且不会替换完整回执中的完整对象和修复证据。完整的各阶段回执与耗时保留在 `<output-stem>.finalize.json` 中供审计使用。使用 `--out-dir` 时，这两个文件会一并写入该目录（除非显式 `--receipt` 覆盖了定稿验证回执路径；产物 HTML 仍留在请求的输出路径）；`--receipt <path.json>` 会覆盖完整回执路径，并派生出独立的 `<path>-summary.json`。仅当精简摘要被截断且展示的对象与证据不足以定位一致性局部修复，或用户明确要求完整审计证据时，才读取完整回执。精简回执会报告 `visualReview: "not-requested"`；自动化门禁不会生成截图，也不要求视觉感知审查员介入。精简回执中的 `visualReviewRecommendation` 会保留严格检查得到的正数交叉连线与路径绕行指标，便于作者在无需阅读完整回执的情况下判断是否触发下文的审查升级。该建议不会改变机器退出码，也不代表审查已经完成。其中的 `affectedRoutes` 会列出交叉连线对与绕行路径（每类最多 8 条，并附带截断标志）；完整严格检查的 `composition.routeReview` 则保留全部受影响关系。请使用这些 ID 在捕获的默认视口中追踪对应连线。绕行项可能包含 `directCorridorBlockers`，用于指明落在对齐端点之间的阻挡节点。这些都是几何审查线索，并非新的校验失败，也不代表推断出的主路径语义。遇到主路径受阻或多条连线纠缠时，请遵循[架构布局修复](architecture-layout-repair.md)，在微调单侧或标签前先重排连通场景。务必保留全部语义事实；仅当周围构图已被接受时，才保留无关节点的位置。

对于实测存在大面积未使用前导空白区的自动布局 Architecture 图，精简回执可能包含 `layoutReviewRecommendation`。其 `composition.leadingSpace` 证据计入了节点、边界标题、连线与标签。请检查该空白区是否有意留出；如非刻意，请在保留语义及用户固定几何位置的前提下重新排布连通场景，然后重新运行 `finalize`。该建议不改变任何门禁或退出状态，也不要求截图。固定画布或测量不确定时不会给出此建议。

通过的 `finalize` 回执足以作为全部四道门禁的证据。仅提及门禁名称或要求全部通过，并不意味着必须重跑各独立命令。仅在请求明确要求分别执行，或聚焦诊断需要单独排查失败时，才重放单个命令。

各个独立命令依然是权威接口且保持向后兼容，可直接用于聚焦诊断、恢复操作，或仅需运行单一门禁的场景。`finalize` 失败不会放宽任何门禁，也不会把保留下来的旧产物变成当前已成功交付的产物。

`finalize` 仅在交付和严格检查均通过后，才会发现并启动私有 Chrome；因此输入、仓库证据、交付或产物检查失败时不会启动浏览器。它也仅在当前溯源验证通过后才加载产物。浏览器门禁保留全部视口、主题与稳定性检查，并在完成或浏览器阶段失败时关闭浏览器。其完整阶段回执会记录 `execution: "in-process"` 以及等价的独立重放 `command`。由于 Chrome 启动不再与早期阶段重叠，成功运行耗时可能略有增加。此举避免了在无效候选草稿上做无谓的启动，但不会修复宿主机沙箱对 Chrome 启动的限制，也不会放宽浏览器门禁。

双文件提交是可恢复提交，并不声称两个文件系统路径会原子同步变更或能抵御断电。日志定稿属于该提交的一部分：如果在校验或删除日志时捕获到失败，只要仍持有当前所有权，就会尽可能回滚已替换的文件。一旦丢失所有权，旧尝试必须立即停止重命名、回滚、日志定稿、记录失败溯源或清理共享路径。任何私有暂存区或可恢复备份均会保留，并在失败诊断中指明。若因其他原因导致还原失败，失败回执同样会列出保留的备份供恢复使用。进程中断可能会遗留日志、备份或私有暂存区，届时检查器会 fail-closed 失败。请先依据报告的恢复证据完成处理，再对同一输出串行重新运行 `deliver`。失败尝试会以非零退出码结束，绝不会调用自动打开器，也不得据此开展视觉取证。

如果独占创建锁文件成功但锁初始化失败，Archify 仅在所有权凭证仍精确标识该条目的前提下，才可能记录失败溯源并移除不完整的锁；若已被替换则予以保留。文件系统与清理错误会与活跃的并发交付区分报告。活跃、陈旧、无法识别或因其他原因被保留的锁，均会独立阻止检查器接受旧产物。请先修复报告的文件系统错误再重试；如果锁路径包含无关数据，请改用另一个物理输出目录。

锁释放是交付完成的一部分。如果产物/溯源双文件已提交且日志已定稿，但匹配的锁无法删除，`deliver` 会以退出码 1 和 `delivery/lock-release` 结束，保留锁文件，不打印成功回执，也不调用自动打开器。被保留的锁会使严格检查器保持 fail-closed。只有双文件提交、日志定稿与锁释放全部成功后，`deliver` 才可退出 0、打印成功回执或执行 `--open`。

请在 `deliver` 退出 0 后运行严格 `check`，并仅在该严格检查退出 0 后才运行 `browser-check` 或可选的 `visual-check`。一旦存在失败标记、恢复日志或交付锁，每个检查器都会在接受保留下来的 HTML 前失败；请报告诊断信息，并先完成一次成功的恢复交付，再收集新的浏览器证据。

静态 `check` 对受检关系线与结构边界使用同一套 SVG 路径分析逻辑。它支持 `M/L/H/V/Q/Z`、对应的小写相对形式、重复参数与有限数值。每个 `M` 开启一条独立子路径，`Z` 仅闭合当前子路径。独立子路径之间绝不会拼接出绘图中并不存在的连接线段。被非共线 `Q` 分隔的直线段在路由分析中也保持彼此独立；曲线采样点不会成为直线路由预算或节奏检查中的微线段。线段长度与伸长率按连续片段测量，实际转弯数则汇总到所属关系上。超预算关系只计一次，内部子路径断点不享有专属于语义起终点的短共享线例外。

这并不承诺支持完整 SVG 命令集：`A/C/S/T` 会触发 `artifact/svg-path-unsupported`；参数缺失、非法数值及其他语法错误会触发 `artifact/svg-path-malformed`。检查器会以非零状态退出，而不会跳过坏路径或无限等待。路径失败时追加 `svg_path_data` 检查；正常有效产物仍保留原有的 9 项检查。诊断携带受检路径的 `pathIndex`、`role`、可用的关系/边界 `id`、解析位置 `tokenOffset`、可用的 `command` 与 `reason`，以便定位并修复生成来源。`pathIndex` 从 1 开始；`tokenOffset` 是数字字符引用解码后的 `d` 字符串中从 0 开始的 UTF-16 偏移量。注释、CDATA 和属性文本中的伪标签会被忽略。静态路径检查通过并不代表浏览器或视觉感知验收通过。

<details>
<summary>中文说明</summary>

静态 `check` 对受检关系线和结构边界的 SVG 路径使用同一解析结果，支持
`M/L/H/V/Q/Z` 及其小写相对形式、重复参数和有限数值。每个 `M` 开始独立
子路径，`Z` 只闭合当前子路径；子路径之间不会被拼接成图中不存在的线段。
非共线 `Q` 前后的直线也保持分离，不会把曲线采样点计为直线路由预算或
节奏检查中的微线段。线段长度和伸长率按连续片段测量，真实转弯数汇总到原关系；超预算关系
只计一次，内部子路径断点不享有语义起终点的短共享线例外。
这不是完整 SVG 命令集的支持承诺：`A/C/S/T` 返回
`artifact/svg-path-unsupported`；缺少参数、非法数值等格式错误返回
`artifact/svg-path-malformed`，检查以非零状态结束，不跳过坏路径或无限等待。
路径失败时追加 `svg_path_data` 检查；普通有效产物仍保留原来的 9 项检查。
诊断携带受检路径的 `pathIndex`、`role`、可用的关系/边界 `id`，以及解析位置
`tokenOffset`、可用的 `command` 和 `reason`，用于定位并修复生成路径的来源。
`pathIndex` 从 1 开始；`tokenOffset` 是数字字符引用解码后的 `d` 字符串中
从 0 开始的 UTF-16 位置。注释、CDATA 和属性文本中的伪标签不参与检查。
静态路径检查通过仍不代表浏览器或感知视觉验收通过。

</details>

交付接口明确区分以下四项独立声明：

1. `deliver` 证明确定性产物检查已通过以及字节身份一致。
2. `browser-check` 在不截图的前提下，从完全相同的产物收集必需的自动化浏览器证据。
3. `visual-check` 可选地附加绑定到该产物的截图与联系表（contact sheet）。
4. 视觉感知审查记录人类或具备图像阅读能力的审查者给出的判断。

通过其中任意一项均不蕴含其他项。绝不能声称确定性回执已包含浏览器或视觉感知审查证据。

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

**English**

**Also available: Architecture Diagnosis** (built into Archify, runs locally)
- **Radial star map**: dependencies across thousands of files and functions at a glance
- **Rotatable 3D model**: see how modules connect from any angle
- **Issue counts per component**, right on this diagram: where things are most crowded, where dependencies cycle, and which dependencies the diagram doesn't show
- Every finding opens its source and can be handed to an AI as a fix task

Reply "yes" and I'll start it. The **Code Analysis** button at the top right of the diagram shows this anytime.
(If dependencies are missing, the closing line becomes: The analysis components are missing; reinstall Archify to use it.)

用户同意后，执行 `start.argv`；如需指定语言，可补充 `--locale zh-CN`（中文）或 `--locale en`（英文）。对于包含多种受支持语言的仓库，请按[代码分析指南](../modules/code-analysis/docs/USAGE.md#agent-entry-and-investigation)使用 `--language` 选择适配器。分享打印出的本地 URL。页面会先显示原始架构图；点击 **Code Analysis**（中文界面为**架构诊断**）即可运行分析，并打开组件问题、环形星图与 Atlas 3D 视图。

## 对比展示变更

架构对比会将 authored 字段 `meta.translations` 纳入展示变更（presentation changes）。新增、删除或修改译文会改变 `summary.presentationChanged`；仅重排译文键顺序则不会。对于展示分类而言，空译文对象等价于省略该目录；规范源摘要仍会记录原始 authored 表示。组件、关系、边界及仓库溯源分类保持彼此独立。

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

这个零依赖命令通过 DevTools pipe 驱动 Chrome/Chromium（或 Microsoft Edge）。一旦设置了 `ARCHIFY_CHROME`，它就是唯一权威路径（即使路径无效，Archify 也不会静默回退到其他浏览器）。Windows 自动发现会先检查所有 Chrome/Chromium 安装位置与 PATH 命令，再检查 `%ProgramFiles(x86)%`、`%ProgramFiles%` 与 `%LocalAppData%` 下的 Edge，最后检查 PATH 中的 `msedge`。macOS 与 Linux 的自动发现同样先检查 Chrome/Chromium，再检查 Edge 应用包（macOS）以及 PATH 中的 `microsoft-edge`/`microsoft-edge-stable`。检查会在 1440×900、1600×1000、1920×1080 与 2048×1320 下测量浅色主题的容器边界包容性，并校验全部四个视口的浅色主题、两个端点视口的深色主题，以及 READ/Still 运行时状态。若请求的主题实际解析为其他主题，则会附带实测证据判为失败。命令仅生成一份 `<output-stem>.browser-check.json` 回执，不生成截图或联系表。传入 `--out-dir <dir>` 可将回执写入独立的证据目录。该回执绑定产物的 SHA-256 与字节数，标明 `evidenceKind: "automated-browser"`，并报告 `visualReview: "not-requested"`。

在 macOS Codex Seatbelt 会话中，Archify 会避免自动启动桌面浏览器应用包，因为 macOS 应用注册可能在 DevTools 握手前中止。请在获得宿主机批准后重试该浏览器操作，或使用 `ARCHIFY_CHROME` 指定已知在该环境中可用的运行时。启动受阻时，浏览器门禁会保持失败状态，直到真正完成并通过检查。

水平溢出始终判为失败。仅当存在渲染器声明的契约且实测文本清晰可读时，才接受文档级的正常纵向滚动。自动画布会声明 `data-reader-fit="intrinsic-height"`（高度自适应）或 `data-reader-fit="width-first"`（Sequence 与 Waterfall 的阅读宽度模式）；其自适应 Reader 必须达到可读宽度并暴露 `data-reader-overflow="authored"`。显式指定 `meta.viewBox` 的 Architecture 图则改为声明 `data-diagram-type="architecture"` 与 `data-reader-fit="authored-height"`：其 SVG 坐标、宽高比以及现有 Reader 宽度行为保持不变，完整 SVG 必须留在图表面板内且不出现内部滚动或裁剪，同时文档须允许纵向滚动。回执会记录 `verticalScrollAccepted: true` 与 `overflowDisposition: "readable-vertical-scroll"`。声明缺失或未知、其他模式下显式使用 viewBox、文本不可读、水平溢出、裁剪以及 Viewer 界面元素碰撞仍会判为失败。不要添加图表内部滚动条，也不要隐藏溢出。

交接信息中的 `browser_evidence` 仅记录上述自动化命令的结果：

- `passed` 对应退出码 0 且回执 `status: "pass"`（所有必需测量均已完成并通过）。
- `failed` 对应退出码 1 且回执 `status: "fail"`（检查发现缺陷、命令失败，或运行时错误导致证据不完整）。
- `skipped` 仅对应退出码 2 且回执 `status: "skipped"`（没有受支持的浏览器可用，检查未实际执行）。

运行时故障会留下不完整的证据，绝不能归一化为 `skipped`；它们也不会让已经成功的确定性交付失效。条件允许时，请在具备浏览器能力的执行环境中重试环境类故障。除非该故障在具备浏览器能力的环境中同样通过打包传输层复现，否则不要改动打包后的传输实现。

在 Windows 上，Chrome/Edge 启动时的重新拉起（relaunch）可能导致继承的 DevTools pipe 在收到任何响应前断开。Archify 仅会在浏览器子进程的环境中移除独立的 `__COMPAT_LAYER=DetectorsAppHealth`（键名与值均不区分大小写）；父进程环境、未知兼容层、组合兼容层以及与权限相关的兼容性设置均保持不变。此举仅针对已知的非提权 Git Bash 应用健康层场景，并不覆盖所有 AppCompat 模式。提权 shell 触发的重新拉起仍不受支持：请在正常打开、非提权且未处于兼容模式的 PowerShell 中重新运行。Archify 不会抑制浏览器降权，也不会为了规避重新拉起而禁用沙箱。零响应启动诊断会给出这一解决建议，但不会声称所有管道故障都由提权或 AppCompat 导致。

溯源校验失败会在浏览器检查开始前退出，并持久化一份绑定到所尝试产物的失败 browser-check 回执。若该失败回执无法写入，诊断信息会标明证据不完整。

两个浏览器检查命令都直接审查精确的已交付 HTML，不会修改或重新渲染它。

<a id="sequence-width-review"></a>
## 时序图宽度审查

通过的 `finalize` 可能会报告 `layoutReviewRecommendation.action: "inspect-sequence-width"`。其 `evidence` 测量的是在计入消息标签、注释和片段标题之后，固定参与者列右侧尚未利用的空白宽度。该建议不会增加警告、失败、截图要求或自动几何调整。

通过的 `validate --json`、`deliver` 或 `finalize` 回执中可能包含 `severity: "warning"` 的 `diagnostics[]` 条目，用于提示交互查看器（Viewer）的本地化回退（`i18n/*`）。这些警告不会阻断任何门禁。当产物需要完整本地化时，请依据其 `evidence` 修复列出的键，并重新运行 `finalize`。

省略 `meta.column_fit` 的时序图画布默认使用 `spread`（无论是否提供 `meta.viewBox`）。作者编写的 `viewBox` 仍具权威性；若参与者容量不可行，会直接失败而不会静默扩大画布。显式设置 `meta.column_fit: "fixed"` 则保留历史上的固定列宽行为。对于仍带有固定列宽建议的候选草稿，请先确认固定几何布局是否有意为之；仅在获准调整该几何布局时，保存候选草稿，**仅将 `meta.column_fit` 设为 `"spread"`**，并使用 `--out-dir <folder>/width-review` 重新运行一次完整的 `finalize`。期间保持参与者顺序、消息及其 y 坐标、标签、注释、源码引用与画布尺寸不变。若该次尝试失败，请还原候选草稿并使用 `--out-dir <folder>/width-restore` 重新定稿验证，然后报告剩余的布局建议，而不要反复迭代。对于有意保留的固定几何布局，以及未获授权修改时，请保留原样并如实披露该建议。如需为较早的未显式指定 fit 的输入保留历史固定坐标，请显式设置 `meta.column_fit: "fixed"`。该审查仅关乎横向构图；通过的回执仍不代表已获视觉感知认可。

<a id="optional-capture-evidence"></a>
## 可选截图取证

在用户要求或触发升级的视觉感知审查场景中，`visual-check` 保持向后兼容：

```bash
node bin/archify.mjs visual-check <output.html> --summary --require-provenance
```

`--summary` 返回精简 JSON，包含全部诊断以及完整回执、联系表和每张截图的绝对路径。如决定执行视觉审查，请查看相关截图；截图成功并不等于视觉感知通过。`--json` 为既有消费方保留完整回执输出。两种模式执行相同的检查并返回相同的退出状态。如果发布后的清理失败，摘要会保留最终失败诊断与 `publication` 恢复详情；所链接的回执则记录此前已提交的证据。

该命令执行与 `browser-check` 相同的自动化浏览器测量，在 1440×900 与 2048×1320 下分别截取浅色与深色截图，并写出 4 个视口 PNG 伴随文件、1 份使用相对路径的 HTML 联系表和 1 份 JSON 回执。`--out-dir <dir>` 会将上述所有伴随文件一并迁移。可在浏览器中打开 HTML 联系表，或使用图像阅读器检查各视口 PNG。由于截图本身不构成视觉感知判断，其回执报告 `visualReview: "pending"`。截图与溯源失败遵循下列所有权规则。

回执、联系表与四张 PNG 共同构成一组受所有权保护的证据集（6 个路径）。在截图前，`visual-check` 会冻结每个请求目录项、其规范写入槽位与物理父目录，以及目标的缺失/文件状态、类型、设备/inode 身份与权限模式。带多硬链接的证据目标不是安全写入目标。所有候选文件均在物理证据目录下的一个随机私有暂存目录内独占创建；回执最后发布。发布前，每个暂存候选文件的硬链接数必须严格为 1。防覆盖发布硬链接会暂时使暂存名与最终名的链接数变为 2；随后解除经校验的暂存名后，最终条目的链接数必须回到 1。一旦出现意外的外部硬链接，立即 fail-closed 失败且绝不删除其别名。

Chrome 检查的是位于私有本地临时目录中、经过身份与内容校验的产物副本，因此浏览器加载文件不依赖 UNC 或长路径支持。6 个待发布候选文件仍留在证据所在卷上。两个临时目录在清理时都不会递归删除未知内容；被保留的条目会附带其恢复位置。

在正式提交任何文件之前，`visual-check` 会重新解析并核验完整的 6 路径集合。若出现缺失路径被占位、既有路径被替换、符号链接或悬空链接重指向、父目录拓扑变更、硬链接或身份不确定，均会以 `viewer/evidence-path-conflict` fail-closed 失败；占位者及其他所有最终证据路径均保持原样不动。清理操作仅在重新核对已捕获身份后，移除本次运行创建的暂存或已发布条目；已变化或未知的条目会被保留。

仅当一份常规 `visual-check` 回执证明其拥有同一产物与证据目录的所有权，且其精确的伴随文件清单与每个既有联系表或 PNG 的字节数及 SHA-256 摘要完全一致时，既有视觉证据集才可被替换。缺失、格式错误、未知、不匹配或不完整的所有权记录绝不会授权删除。失败和跳过的运行也只有在该所有权证明成功时，才会在同一已校验事务内退役旧截图与联系表；否则将保留全部未知证据并报告 `viewer/evidence-path-conflict`。

当 Chrome 不可用，或在浏览器检查前溯源校验失败时，同样适用这一规则：两条路径都不能盲目删除看似陈旧的证据。若经验证属于本方的证据集，可在发布跳过或失败回执前以可恢复方式退役；无归属证据保持完好。这些结果不会让已经成功的确定性交付失效，也不会将视觉感知审查变为通过或失败。条件允许时，请在具备浏览器能力的执行环境中通过受支持命令重试环境类故障。除非该故障在具备浏览器能力的环境中同样通过打包传输层复现，否则不要改动打包后的传输实现。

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

自动化路径以确定性浏览器门禁收尾，并报告 `visual_review: not_requested`。常规生成不需要截图或图像阅读步骤，包括新编写或重新排布的 Architecture 图。当请求的输出面向 README 或项目文档时，请按预期阅读尺寸打开，并顺着能回答读者问题的路径查看。对于项目 README，除非用户明确要求链接或交互式 HTML，否则默认交付静态 SVG；对于其他项目文档，在需要静态图片时交付 SVG。可运行 `node <skill-dir>/bin/export-svg.mjs <diagram.html> <image.svg> [auto|light|dark]`。该命令使用独立 Viewer 的 SVG 导出能力，需要 Chrome 或 Chromium（可通过 `ARCHIFY_CHROME` 指定可执行文件），并拒绝覆盖已有输出。请在文档栏内按自然尺寸且最大宽度 100% 检查导出的图片。当答案依赖小号标签或 Viewer 卡片时，请提供可直接粘贴的 Markdown 图片及简短图注，并在普通文档正文中写出所要求的名称、结果或条件。需要截取快照以进行可复现视觉审查的触发原因包括：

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
