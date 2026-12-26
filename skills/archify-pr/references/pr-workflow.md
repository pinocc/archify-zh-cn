# PR 工作流

仅在用户明确要求 PR 可视化，或接受可选提议后，才阅读并使用本参考文档。所有命令均通过配套封装器运行；它会原样委托给核心技能的 `archify pr` 命令。代码才是权威事实来源；图表仅展示改了什么、改在哪里、以及涉及哪些邻接对象。图表绝不对变更打分或定级。

## 1. 读取真实变更

针对已拉取最新远端引用的工作副本运行前置检查（preflight）。当 PR 的实际目标分支与远端默认分支不同时，显式传入目标分支。

```sh
node <archify-pr-root>/bin/archify-pr.mjs pr preflight --repo-root <repo> --base origin/<base> --head HEAD --init <pack-dir> --json
```

前置检查（preflight）会解析 merge-base 与 head，统计变更文件数与行数，对路径分类，并返回 `materiality` 与 `policy`。进行只读检查时省略 `--init`。使用 `--init` 时，在构建前需补全生成清单的标题与视图。已有的清单文件会被保留。使用 `git diff --find-renames <baseSha> <headSha>` 检查具体变更块。

在 GitHub 上，将 `policy.target` 用作 `attach` 的 `--target` 值。仓库根目录 `AGENTS.md` 或 `CONTRIBUTING.md` 中的独立规则行（例如 `[archify pr: ask, target=comment]`）用于设置团队偏好。前置检查（preflight）的优先级依次为：显式 `--mode` 与 `--target`，其次个人规则，再其次仓库规则，最后默认为 `ask` 与 `body`。只有个人规则或用户显式请求才能启用 `proactive` 自动附着。

<a id="personal-rule-discovery"></a>
### 个人规则发现

显式传入 `--global-rules <path>` 会选定单个个人规则文件。否则，前置检查（preflight）会检查当前宿主的文件：Codex 为 `$CODEX_HOME/AGENTS.md`（默认 `~/.codex/AGENTS.md`），Claude Code 为 `$CLAUDE_CONFIG_DIR/CLAUDE.md`（默认 `~/.claude/CLAUDE.md`），Cursor 为 `~/.cursor/AGENTS.md`，Devin 为 `$XDG_CONFIG_HOME/devin/AGENTS.md`（默认 `~/.config/devin/AGENTS.md`）。家目录依次取自 `HOME`、`USERPROFILE`，最后回退至操作系统默认值。上述均为自动发现位置；其他规则存储位置请使用显式路径。

宿主检测依据 Codex、Claude Code、Cursor 或 Devin 的进程标记；`ARCHIFY_AGENT=codex|claude|cursor|devin` 可显式指定宿主。命中宿主的规则优先级高于其他代理的偏好。如果其文件中没有指令，或无法识别宿主，前置检查（preflight）会检查其他位置并优先采纳 `on-demand`。其余回退规则解析为 `ask`。在最终模式（有 `on-demand` 时取 `on-demand`，否则取 `ask`）对应的规则中，若共享同一个显式 target 则予以保留；若出现不同的显式 target，则使用 `body` 且来源记为 `global-conflict`。当所有选中规则均未指定 target 时，未指定 target 的规则会继承仓库 target。回退发现绝不会启用 `proactive`。只有当前选中宿主的个人规则、显式个人规则路径或 `--mode proactive` 才能启用 `proactive`。位于仓库内部的文件（包括符号链接目标）始终保留仓库级的 `ask` 上限。

规则必须位于 Markdown 代码示例与 HTML 注释之外的独立行上。每个 CLI 策略字段会覆盖对应的个人或仓库字段。即使变更不足 40 行，小型的 Schema 与迁移改动仍属于实质性变更判定（materiality）候选；提议前请先检查代码。

## 2. 按依赖关系切片

按变更传播的方向安排视图顺序，只绘制该 PR 实际触及的层次：

1. **存储结构**——当迁移、表、列、键或索引变更时使用 `erd`。对修改类型的列，标记 `change: "modified"` 并附上 `previousType`。
2. **边界与状态**——状态机与状态转移使用 `lifecycle`，新增或下线的服务、存储、队列及其关系使用 `architecture`，发生变化的决策路径使用 `workflow`。
3. **交互与载荷**——调用顺序变化或新增跳转时使用 `sequence`，数据转换路径变化时使用 `dataflow`。将请求或事件正文填入 `messages[].payload` / `flows[].payload`（`summary`、`contentType`、`before`、`after` 或 `sample`）；交互查看器（Viewer）会在语义通行证（Semantic Passport）中对比 before/after 差异，而 SVG 中绝不会包含它。

单表迁移只需一张 `erd` 视图。新增服务并伴有新调用时，使用一张 `architecture` 视图加一张 `sequence` 视图。不要往图包里硬塞内容全部为 `unchanged` 的视图。

## 3. 带一跳上下文的合并超集

每张视图都是同时包含变更前后双方的单张图表：

- 编写变更前与变更后的并集。将每个元素保持在其编写位置上；渲染器会在原位将 `change: "removed"` 元素绘为幽灵轮廓，绝不会围绕它们重新布局。
- 为每个元素标记一次 `change`：`added`、`modified`、`removed`。将 `unchanged` 留给使变更易于理解的邻接对象——直接调用方、被写入的存储、迁出的状态——并止步于此（仅一跳）。普通图表中完全省略 `change`；仅当至少有一个元素携带变更状态时，图例才会出现。
- 在评审者必须最先找到的一两个元素上设置 `emphasis: true`。它会加粗描边和标签字重，但并非严重度标记。不要将其叠加在已变更元素上：变更配色、边框和徽章本身已经足够吸引视线。
- 一旦任意元素携带了变更状态，颜色即代表变更：未变更的节点与边转为中性色，节点类型色块从图例中移除（仍由图标标识类型），线型色块仅保留虚线样式与线宽。安全节点与边会失去玫瑰红配色提示，因此当评审依赖信任边界时，请在标签或 `security-group` 边界中写明。`removed` 绘制为细玫瑰红点线，与安全虚线相区别。
- 保持总览图足够精简，以便在 GitHub 列宽下清晰阅读。当某个分支超出列宽可读范围时，将其拆为独立视图并设置 `"collapsed": true`，以便 Markdown 将其折叠进 `<details>`。
- `change` 与 `emphasis` 支持用于：`architecture` 的组件、边界与连接；`workflow` 的泳道、分组、节点与边；`sequence` 的参与者、分段与消息；`dataflow` 的节点与流；`lifecycle` 的状态与转移；`erd` 的实体、属性与关系；`class` 的类型、属性、方法与关系；`tree` 的节点；`timeline` 的泳道与事件；以及 `waterfall` 的 span（`previousType` 亦支持用于已变更的 ERD 与类属性）。

## 4. 清单与图包

清单（`archify-pr` 会委托给 `<archify-root>/schemas/pr-pack.schema.json`；完整示例见 `<archify-root>/examples/checkout-ledger.pr-pack.json`）列出：

- `title`、`summary`；
- `baseRef`/`headRef` 或 `baseSha`/`headSha`；
- `views[]`，含 `id`、`title`、`type`、`input`（相对于清单的路径），以及可选的 `caption`、`collapsed`、`storyOnly`、`theme` 和 `preset`；
- 可选的根级 `preset`、`nodeBadges`（`"labeled"` 或 `"compact"`）、`story` 引导式演示规范、`changes[]` 表格（`changeTableLimit`）以及客观 `stats`。

未设置 `preset` 的视图会继承图包预设（未设置时默认为 `classic`）。仅当某个视图必须覆盖图包预设时，才在视图上显式设置它。

## 5. 引导式演示（Story walkthrough）

对于复杂或跨层 PR，可在 `pr-pack.json` 根级编写 `story`，以编译一个自包含的 960x560 动画演练 SVG（带当前步骤倒计时进度条）作为主视觉图：

- `duration`、`stages`、可选 `loop`（默认 `true`）、`nodeBadges`（默认 `"labeled"`）、`pair.shared`、`enter`/`connect`/`fade`/`focus`/`relabel`、`traces`、`metrics`、`detail` 以及有序的 `steps`。
- 省略 `steps[].at`（可在可选的开场节拍之后）以均匀自动分配字幕时间。
- 设置 `detail.mode: "diff"` 并提供 `baseLines` + `lines` 或 `maxLines`，以及可选的 `selections[].baseLines`，即可渲染 `baseSha` 与 `headSha` 之间经过 Git 验证的 `−` / `+` 摘录。
- 标准 4 阶段模板（`duration: 24`，可按需调整）：
  - `0s – 4.5s`：基线 `before` 阶段；高亮被移除的节点与路径。
  - `4.0s – 13.5s`：成对的 `after` 过渡（`pair.at: 4.0`；`4.8s–6.5s` 执行 `enter` + `connect`；`7.5s–12.5s` 执行 `traces`）。
  - `13.2s – 18.5s`：次要契约或数据视图（`erd` / `sequence`）。
  - `18.2s – 24.0s`：`code_focus` 配合右侧 `detail`（`mode: "diff"`）与变更前后的 `metrics`。
- 将辅助或聚焦视图标记为 `storyOnly: true`，使其仅合入引导式演示（Story）而不生成独立图片；并将深度参考视图（`erd`、`workflow`、`sequence` 等）标记为 `collapsed: true`，以便评审者按需在 `<details>` 中展开。

## 6. 命令循环

```sh
# each view: validate, deliver, check and browser-check one change-marked candidate
node <archify-pr-root>/bin/archify-pr.mjs finalize <type> <view.json> <view.html> --repo-root <repo> --quality showcase --json

# optional single-view export for a comment or another forge
node <archify-pr-root>/bin/archify-pr.mjs export-svg <type> <view.json> <out/view> --theme both --json

# GitHub pack (set target to policy.target or the user’s explicit choice)
node <archify-pr-root>/bin/archify-pr.mjs pr validate <pr-pack.json> --repo-root <repo> --json
node <archify-pr-root>/bin/archify-pr.mjs pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --json
node <archify-pr-root>/bin/archify-pr.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --dry-run --json
node <archify-pr-root>/bin/archify-pr.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --json
```

在 GitLab 上，使用 `--platform gitlab` 构建图包；`story` 引导式演示会按清单主题发布为单张动画 SVG（`both` 会构建浅色主题）。请使用支持 `glab api --form` 的 `glab` 版本登录 MR 所在宿主，并传入完整的 HTTPS MR URL。GitLab 默认目标为 `comment`。对于自定义 HTTPS 端口，请在 `glab` 中为该主机名配置对应的 `api_host`（含端口）与 HTTPS API 协议。

```sh
node <archify-pr-root>/bin/archify-pr.mjs pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --platform gitlab --json
node <archify-pr-root>/bin/archify-pr.mjs pr attach <gitlab-mr-url> --manifest <out>/pr-pack.receipt.json --dry-run --json
node <archify-pr-root>/bin/archify-pr.mjs pr attach <gitlab-mr-url> --manifest <out>/pr-pack.receipt.json --json
```

GitLab attach 会检查 MR 的 head 与任意固定的 merge base，将发生变更的 SVG 上传至目标项目，并创建或更新当前登录用户的 Archify 评论。如果上传或评论写入失败，请重试该命令。失败尝试期间已上传的文件可能会留在项目存储中。

`build` 会写出已固定的视图快照、离线 HTML、兼容 GitHub Camo 代理的双主题 SVG、含资产占位符的 `pr-pack.md` 以及 `pr-pack.receipt.json`。

刷新时，`attach` 会从所选正文或固定评论中的隐藏元数据读取资产哈希与 URL，并仅上传发生变更的 SVG。纯文本刷新会沿用现有 URL 原地写入图包。GitHub diff 链接会在 attach 期间填入实际的 PR URL。

在 GitHub 上，`attach` 会使用 `gh … --attach` 上传 SVG，将占位符改写为返回的 `user-attachments` URL，并仅替换 `<!-- archify-pr-pack:start/end -->` 区块，因此手写描述与重复运行都能完好保留。`--target comment` 会改为维护一条固定评论。仅需 SVG 时使用 `--no-html`，单主题图片使用 `--platform gitlab|generic`，仅在用户明确要求有限流程动画时使用 `--animate-flow`。

当仅适用默认目标且 PR 已有手写描述时，请先展示 dry-run 结果，或在写入前确认 body 目标。

## 7. 按诊断信息修复

修复原因后，重新运行同一条命令：

- `pr-pack/invalid-source-anchor`——选择已变更的文件，并对照固定的 Git blob 核对从 1 开始计数的行号。在变更行或演示步骤上填入 `path` 与 `line` 以生成 head 侧链接。删除内容使用 `baseLine`，重命名的变更行使用 `basePath` 填入旧路径。请选择在 PR diff 中可见的行；即使引用行真实存在，GitHub 也可能折叠未变更上下文或大文件。GitHub 构建会在表格内与演示下方生成链接；其他平台则以文本显示位置。
- `pr-attach/head-sha-outdated`——对比回执中的 head 与线上 PR 的 head，视情况推送或拉取后，在目标提交上重新构建。仅在有意附着旧版图包时使用 `--allow-stale`。
- `repository-evidence/*`——引用的路径或行号在固定修订版本下有误。已移除元素在 `meta.repository.base_revision`（即 merge-base）下校验，其余元素在 `revision` 下校验；`build` 会用经验证的 SHA 填充两者。请修正引用，绝不要篡改标记。
- `pr-pack/base-sha-not-merge-base`、`pr-pack/head-sha-mismatch`、`pr-pack/view-revision-mismatch`——回读第 1 步；清单或某张视图固定了不同的提交。
- `pr-pack/unknown-change-view`——某个 `changes[].view` 指向了未声明的视图 ID。
- `pr-pack/risk-verdict`——文本中包含 `SAFE`、`LOW RISK`、`MERGEABLE`、`NO IMPACT` 或 `VERIFIED PR`。请将其移除。
- `pr-story/empty-diff`、`pr-story/invalid-detail`——`detail` 未找到 `+/−` 行，或摘录遗漏了必需的 `lines`/`baseLines`。
- `pr-attach/*`——阅读回执：当附件超过 50 个、资产超过 5 MiB、旧版 `gh`（< 2.99.0）或未登录时，前置检查会在任何 `gh` 调用前中止；第二步失败时会恢复原始正文或删除临时评论，并在 `rollback` 下报告。在不熟悉的仓库上请先运行 `--dry-run`。
- 导出的 SVG 中若缺少变更图例，说明编写的画布过小：请加宽画布，而不是隐藏图例。
- `archify-pr/core-skill-missing`——核心 `archify` 技能不可用或 `ARCHIFY_BIN` 设置有误。请报告建议的安装命令；除非用户明确要求，否则绝不要安装或更新核心技能。

## 8. 收尾

报告已附着的 `user-attachments` URL、视图标题以及任何客观统计数字。不要添加严重度或可合并性判断，也不要声称拥有尚未核查的视觉质量。
