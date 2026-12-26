# PR 评审图表编写

当用户要求解释或可视化 Pull Request、分支变更、`git diff`，或希望把变更图表附加到 PR 上时，请使用本参考文档。整条流程完全基于本地检出目录和标准 `gh` CLI 运行：无需额外 API Key，也无需托管服务。代码是唯一权威；图表展示改了什么、改在哪里、以及涉及哪些相邻节点，绝不对变更打分评级。

## 1. 读取真实变更

针对具备最新远程引用的检出目录运行 preflight。当 PR 的实际目标分支与远程默认分支不同时，请显式传入。

```sh
node bin/archify.mjs pr preflight --repo-root <repo> --base origin/<base> --head HEAD --init <pack-dir> --json
```

`preflight` 会解析 merge-base 和 head，统计变更文件数与行数，对路径分类，并返回 `materiality` 与 `policy`。只需只读检查时省略 `--init`。指定 `--init` 后，在构建前请补全生成清单的标题和视图；已有清单会被保留。使用 `git diff --find-renames <baseSha> <headSha>` 检查变更 hunk。

在 GitHub 上，将 `policy.target` 用作 `attach` 的 `--target` 参数值。在仓库根目录的 `AGENTS.md` 或 `CONTRIBUTING.md` 中写入独立规则（例如 `[archify pr: ask, target=comment]`）即可设置团队偏好。`preflight` 的优先级顺序为：显式 `--mode` 与 `--target` > 个人规则 > 仓库规则 > `ask` 与 `body`。只有所选宿主的个人规则、显式个人规则路径或用户显式请求，才能启用主动附加（proactive）。个人规则发现通过 `HOME` 或 `USERPROFILE` 支持 Codex、Claude Code、Cursor 和 Devin；回退发现遵循 `on-demand` 且绝不启用主动附加。如需指定特定个人规则文件，请传入 `--global-rules <path>`。即使变更行数低于常规阈值，小型的 schema 或迁移变更仍会作为候选对象。

## 2. 按依赖关系切片（变更栈）

按变更传播顺序排列视图，并只绘制 PR 实际触及的层级：

1. **存储结构** — 当迁移脚本、表、列、键或索引发生变更时使用 `erd`。对于类型变更的列，标记为 `change: "modified"` 并附上 `previousType`。
2. **边界与状态** — 状态机与状态流转使用 `lifecycle`，新增或下线的服务、存储、队列及其关系使用 `architecture`，发生变更的决策路径使用 `workflow`。
3. **交互与载荷（payload）** — 调用顺序变化或新增跳点使用 `sequence`，数据转换路径变更使用 `dataflow`。将请求或事件体放到 `messages[].payload` / `flows[].payload`（`summary`、`contentType`、`before`、`after` 或 `sample`）；交互查看器（Viewer）会在 Semantic Passport 中展示 before/after 差异，而 SVG 永不携带该载荷。

单表迁移只需一张 `erd` 视图。新增服务并伴有新调用则是一张 `architecture` 视图加一张 `sequence` 视图。不要为了凑数往图表包里塞入全部内容都是 `unchanged` 的视图。

## 3. 含一跳上下文的合并超集

每个视图都是同时包含变更前与变更后两侧内容的单张图表：

- 编写变更前与变更后的并集。保持每个元素在原始编写位置；渲染器会在原地将 `change: "removed"` 元素绘制为半透明幽灵态，绝不会围绕它们重新布局。
- 每个元素只用 `change` 标记一次：`added`、`modified`、`removed`。保留 `unchanged` 给使变更可读的直接相邻节点——直接调用方、被写入的存储、离开前的状态——并到此为止（一跳）。普通图表中请完全省略 `change`；图例仅在至少一个元素带有变更状态时才会出现。
- 在评审者最先需要找到的一两个元素上设置 `emphasis: true`。它会加粗描边与标签字重；这并不代表严重程度。不要将其叠加在已变更元素上：变更颜色、边框和徽标已经能引导视线，仅当评审重点取决于某个未变更元素时才对其强调。
- 一旦有任何元素带有变更状态，颜色就只表达变更。未变更节点和连线转为中性色，已变更节点以变更色作为边框与底色，节点类型色块退出图例（节点图标仍标明类型），线型色块仅保留虚实与粗细。因此，在带变更标记的图表中，安全节点或安全连线会失去玫红色提示：如果它对评审很重要，请在标签中点明信任边界，或使用 `security-group` 边界。`removed` 绘制为细玫红点线，与安全虚线相区分。
- 保持总览图小巧到能在 GitHub 正文栏宽度下清晰阅读。当某个分支需要更多空间时，请将其拆为独立视图并设置 `"collapsed": true`，以便 Markdown 将其折叠进 `<details>`，同时总览图仅保留变更节点及其一跳相邻节点。每条线都彼此交叉的图表不是证据；请拆分它。
- `change` 和 `emphasis` 适用于：Architecture 组件、边界与连接；Workflow 泳道、分组、节点与连线；Sequence 参与者、分段与消息；Dataflow 节点与数据流；Lifecycle 状态与流转；ERD 实体、属性与关系；Class 类型、属性、方法与关系；Tree 节点；Timeline 泳道与事件；以及 Waterfall span（已变更的 ERD 和 Class 属性还接受 `previousType`）。不含这些键的图表会与此前完全一致地校验和渲染。

## 4. 选择路径

| 情况 | 路径 |
| --- | --- |
| 解释某个 PR 跨一种或多种图表类型的变更 | 在合并超集候选草稿上使用内联 `change` 标记，再运行 `archify pr build` 生成带 Markdown 和双主题 SVG 的多视图图表包。 |
| 审计两份完整架构快照（base 与 head），包括统计每个移动、新增或移除的组件数量 | 运行 `archify compare architecture <base.json> <head.json> --json` 获取其 Before \| Delta \| After 报告。两份快照请编写为不含 `change` 键的完整架构图。 |
| 两者兼需 | 运行 `compare` 获取审计数字，将计数引用到清单 `stats` 中，同时为读者绘制带内联变更标记的视图。 |

`compare` 需要两份完整快照且仅覆盖 `architecture`；内联标记每个视图只需一份候选草稿并覆盖十种图表类型。两种路径都不会输出风险结论。

## 5. 命令循环

```sh
# each view: validate, deliver, check and browser-check one change-marked candidate
node bin/archify.mjs finalize <type> <view.json> <view.html> --repo-root <repo> --quality showcase --json

# optional single-view export for a comment or another forge
node bin/archify.mjs export-svg <type> <view.json> <out/view> --theme both --json

# GitHub pack (set target to policy.target or the user’s explicit choice)
node bin/archify.mjs pr validate <pr-pack.json> --repo-root <repo> --json
node bin/archify.mjs pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --json
node bin/archify.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --dry-run --json
node bin/archify.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --json
```

在 GitLab 上，请使用 `--platform gitlab` 构建图表包。`story` 引导式演示会发布为一张使用清单主题的单张动画 SVG（`both` 会构建浅色主题）；GitLab 通过 `<img>` 渲染它，能够播放其中的 CSS 动画且不执行脚本。请使用支持 `glab api --form` 的 `glab` 版本登录 MR 宿主。请使用完整的 HTTPS MR URL。GitLab 的默认目标为 `comment`。如果 URL 使用非默认 HTTPS 端口，请为该主机名配置 `glab` 的 `api_host` 为 `hostname:port` 且 `api_protocol` 为 `https`。

```sh
node bin/archify.mjs pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --platform gitlab --json
node bin/archify.mjs pr attach <gitlab-mr-url> --manifest <out>/pr-pack.receipt.json --dry-run --json
node bin/archify.mjs pr attach <gitlab-mr-url> --manifest <out>/pr-pack.receipt.json --json
```

GitLab `attach` 会校验 MR 的 head 以及回执中固定的 merge base（如有）。它会把变更的 SVG 上传到目标项目，再次校验修订版本，然后创建或更新当前登录用户的 Archify 评论。如果上传或评论写入失败，请重试该命令；失败尝试期间已上传的文件可能仍留在项目存储中。

清单文件（`schemas/pr-pack.schema.json`；可运行示例见 `examples/checkout-ledger.pr-pack.json` 及其三张带变更标记的视图）列出了 `title`、`summary`、`baseRef`/`headRef`（或 `baseSha`/`headSha`）、`views[]`（包含 `id`、`title`、`type`、`input`（相对于清单的路径）、可选的 `caption`、`collapsed`、`storyOnly`、`theme`、`preset`、可选的 `story` 引导式演示规格），以及可选的 `changes[]` 表格和客观的 `stats`。

- 未指定 `preset` 的视图会继承图表包清单中的 `preset`（未设置时为 `classic`），且 `pr build` 会将该统一 preset 写入所构建视图快照的 `meta.visual_preset`；仅当某个视图必须覆盖整包 preset 时才为其设置 `preset`。
- 对于复杂或跨层 PR，请编写 `story`（`duration`、`stages`、可选的 `loop`（默认 `true`）、`nodeBadges`（在 story 与静态 PR 包视图，含 ERD/Class 表头上默认均为 `"labeled"`）、`pair.shared`、`enter`/`connect`/`fade`/`focus`/`relabel`、`traces`、`metrics`、`detail` 以及有序的 `steps`），从而编译出一张自包含的 960x560 动画引导式演示 SVG，作为 PR 的主视觉，并带有当前步骤倒计时进度条。
  - 省略 `steps[].at`（可在开场节拍之后省略）即可在已定时步骤之间或整个 `duration` 内自动均匀分配字幕时间。
  - 设置 `detail.mode: "diff"`（搭配 `baseLines` + `lines` 或 `maxLines` hunk 选择，外加可选的 `selections[].baseLines`），即可渲染基于 Git 验证的 `baseSha` 与 `headSha` 之间真实 `−` / `+` 前后 diff 摘录，而非单版本摘录。
  - 标准 4 阶段时间模板（`duration: 24`，按需调整）：
    - `0s – 4.5s`：基线 `before` 阶段（高亮被移除的节点/路径）。
    - `4.0s – 13.5s`：配对 `after` 过渡（`pair.at: 4.0`，`4.8s–6.5s` 执行 `enter` + `connect`，`7.5s–12.5s` 沿新路径运行 `traces` 动态轨迹）。
    - `13.2s – 18.5s`：次要契约/数据视图（`erd` / `sequence`）。
    - `18.2s – 24.0s`：`code_focus` 左侧节点 + 右侧 `detail`（`mode: "diff"`）+ 前后 `metrics`。
  - 将辅助性的基线视图或聚焦视图标为 `storyOnly: true`，使其合入 story 而不输出独立图片；将深度参考视图（`erd`、`workflow`、`sequence` 等）标为 `collapsed: true`，以便评审者在 `<details>` 内展开静态图表。

`build` 会写出已固定到经核实修订版本的 `views/<id>.json` 快照、离线版 `views/<id>.html`（源码链接与载荷 diff 位于此处）、符合严格 XML 及 GitHub Camo 限制的 `views/<id>-light.svg` / `-dark.svg`、含资产占位符的 `pr-pack.md` 以及 `pr-pack.receipt.json`。刷新时，`attach` 会从所选正文或置顶评论的隐藏元数据中读取资产哈希和 URL，只上传发生变更的 SVG；纯文本刷新会沿用现有 URL 原地写入图表包。GitHub diff 链接会在 `attach` 期间填充为真实 PR URL。

在 GitHub 上，`attach` 会通过 `gh … --attach` 上传 SVG，将占位符重写为返回的 `user-attachments` URL，并仅替换 `<!-- archify-pr-pack:start/end -->` 区块，因此手写描述与重复运行都能完好保留。`--target comment` 会改为维护一条置顶评论。仅需要 SVG 时使用 `--no-html`，针对 `gitlab|generic` 平台输出单主题 `![…](…)` 图片时使用 `--platform gitlab|generic`；仅当用户要求在 `sequence`/`dataflow` 上添加有限流向动画时才使用 `--animate-flow`，默认 SVG 均为静态且没有任何元素移动画布。

按诊断代码修复后，重新运行同一命令：

- `pr-pack/invalid-source-anchor` — 选择一个变更文件，对照固定的 Git blob 核对从 1 开始的行号。在变更行或 story 步骤上放置 `path` 和 `line` 以生成 head 侧链接。删除内容使用 `baseLine`，重命名变更行的旧路径使用 `basePath`。请选择在 PR diff 中可见的行；即使引用行确实存在，GitHub 也可能折叠未变更上下文或大文件。GitHub 构建会在表格中及 story 下方包含链接；其他平台则将位置显示为文本。
- `pr-attach/head-sha-outdated` — 对比回执 head 与线上 PR head，按需推送或拉取，并在目标提交上重新构建。仅当刻意附加旧版图表包时才使用 `--allow-stale`。
- `pr-attach/base-sha-outdated` — 基于 GitLab MR 当前的 merge base 重新构建。仅当刻意附加旧版图表包时才使用 `--allow-stale`。
- `pr-attach/base-sha-unavailable` — 等待 GitLab 生成当前 diff，或若经核实的构建回执缺少 `baseSha` 则重新构建。
- `pr-attach/gitlab-api-host` — 重试前确保 `glab` 的 API host、端口和协议与 HTTPS MR URL 一致。
- `repository-evidence/*` — 所引用路径或行号在固定修订版本下有误。被移除元素在 `meta.repository.base_revision`（merge-base）上校验，其余元素在 `revision` 上校验；当候选草稿省略两者时，`build` 会用经核实的 SHA 自动填充。请修复引用本身，绝不要修改变更标记。
- `pr-pack/base-sha-not-merge-base`, `pr-pack/head-sha-mismatch`, `pr-pack/view-revision-mismatch` — 重新阅读第 1 步；清单或某个视图固定的提交与当前检出目录不一致。
- `pr-pack/unknown-change-view` — 某条 `changes[].view` 指向了清单中未声明的视图 id。
- `pr-pack/risk-verdict` — 文本中包含了 `SAFE`、`LOW RISK`、`MERGEABLE`、`NO IMPACT` 或 `VERIFIED PR`。请删除它。只报告数量、名称和图表；结论由评审者自己决定。
- `pr-story/empty-diff`, `pr-story/invalid-detail` — `mode: "diff"` 下的 `story.detail` 未在所选范围内找到 `+/−` 行，或摘录/选区省略了必需的 `lines`/`baseLines`。请引用 `baseSha` 与 `headSha` 之间的变更行，或省略 `baseLines`/`lines` 以直接截取 hunk。
- `pr-attach/*` — 阅读回执：在附件超过 50 个、单个资产超过 5 MiB、`gh` 版本过旧（< 2.99.0）或未登录时，preflight 会在调用任何 `gh` 命令之前就停止；第二步失败时会恢复原始正文或删除临时评论，并在 `rollback` 下报告结果。在不熟悉的代码库上请先运行 `--dry-run`。
- 如果导出的 SVG 中未出现变更图例，说明编写的画布太小，放不下它：请加宽图表编写尺寸，而不是隐藏图例。
