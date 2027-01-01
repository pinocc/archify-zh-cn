<a id="pr-review-authoring"></a>
# PR 评审图表编写

将此参考用于拉取请求、合并请求、分支更改和 `git diff`。当要求解释或可视化更改时，默认情况下**停在本地图包**。报告已更改的代码及其固定修订版中的相邻代码。将结论留给评审员。远程预览和发布有不同的范围。

<a id="1-read-the-real-change"></a>
## 1. 读取真实变更

预检从本地结帐读取已提交的更改。对预期的头和目标分支使用本地引用。为新包初始化一次草稿。

```sh
node bin/archify.mjs pr preflight --repo-root <repo> --base origin/<base> --head HEAD --init <pack-dir> --json
```

如果 `pr-pack.json` 已存在，则 `--init` 以非零值退出且 `pr-preflight/init-exists` 并保留清单。要恢复，请重新运行预检，而不使用 `--init` 进行只读检查。

```sh
node bin/archify.mjs pr preflight --repo-root <repo> --base origin/<base> --head HEAD --json
```

检查返回的合并基数 (`baseSha`)、`headSha`、计数、`materiality` 和 `policy`。将引脚与草稿进行比较，检查 `git diff --find-renames <baseSha> <headSha>` 并完成预期清单中的标题、摘要和视图。

在 GitHub 上，使用 `policy.target` 附加 `--target`。独立行（例如仓库根目录中的 `AGENTS.md` 或 `CONTRIBUTING.md` 中的`[archify pr: ask, target=comment]`）设置团队首选项。每个字段都从显式的`--mode`或`--target`解析，然后是个人规则，然后是仓库规则，然后是`ask`和`body`。忽略代码块中的示例和HTML注释。

<a id="personal-rule-discovery"></a>
### 查找个人规则

`--global-rules <path>` 选择一个个人文件。否则使用从进程标记检测到的主机或通过`ARCHIFY_AGENT=codex|claude|cursor|devin|gemini|antigravity`选择的主机。 Home来自`HOME`，然后是`USERPROFILE`，然后是操作系统。

| 主持人 | 个人规则 |
| --- | --- |
| 法典 | `$CODEX_HOME/AGENTS.md`（默认`~/.codex/AGENTS.md`） |
| Claude Code | `$CLAUDE_CONFIG_DIR/CLAUDE.md`（默认`~/.claude/CLAUDE.md`） |
| 光标 | `~/.cursor/AGENTS.md` |
| 德文 | `$XDG_CONFIG_HOME/devin/AGENTS.md`（默认`~/.config/devin/AGENTS.md`） |
| 双子座CLI | `$GEMINI_CLI_HOME/.gemini/GEMINI.md`（默认`~/.gemini/GEMINI.md`） |
| 反重力 | `~/.gemini/GEMINI.md` |

- 匹配的主机规则获胜。 `GEMINI_CLI_HOME` 只定位Gemini规则文件，不会自行激活主机检测； `GEMINI_CLI` 和 `ANTIGRAVITY_AGENT` 需要真值（目录环境变量从不授予 `proactive` 同意）。在没有指令或没有识别主机的情况下，预检会检查其他位置。 `on-demand` 获胜，否则后备规则解析为 `ask`。对于所选模式，保留一个共享显式目标，将 `body` 与源 `global-conflict` 用于冲突目标，或者如果未指定，则继承仓库目标。
- 回退发现永远不会启用`proactive`。只有所选主机的个人规则、显式个人路径或显式用户请求 (`--mode proactive`) 才能做到这一点。仓库内的文件（包括符号链接目标）保留仓库的 `ask` 上限。
- 在提供之前检查代码。即使低于 40 更改行，小的架构和迁移更改仍然是候选更改。

<a id="2-slice-by-dependency-change-stacks"></a>
## 2. 按依赖关系切片（变更栈）

按变更传播的方向安排视图顺序，只绘制该 PR 实际触及的层次：

1. 当迁移、表、列、键或索引发生更改时，**存储形状** — `erd`。用 `change: "modified"` 和 `previousType` 标记重新键入的列。
2. **边界和状态** — `lifecycle`用于状态机和转换，`architecture`用于新的或退役的服务、存储、队列及其关系，`workflow`用于更改的决策路径。
3. **交互和有效负载** — 使用 `sequence` 更改呼叫顺序或新的跃点，使用 `dataflow` 更改更改的转换。具有 `messages[].payload` 或 `flows[].payload` 的消息或流需要在同一关系 (`payload/missing-id`) 上有稳定、唯一的 `id`。在有效负载内使用 `summary`、`contentType`、`before`、`after` 或 `sample`。 HTML 查看器在语义护照中比较之前和之后。 SVG 导出省略有效负载。

单表迁移只需一张 `erd` 视图。新增服务并伴有新调用时，使用一张 `architecture` 视图加一张 `sequence` 视图。不要往图包里硬塞内容全部为 `unchanged` 的视图。

<a id="3-merged-superset-with-one-hop-of-context"></a>
## 3. 带一跳上下文的合并超集

每张视图都是同时包含变更前后双方的单张图表：

- 作者前后的并集。将每个元素保留在其创作位置；渲染器将 `change: "removed"` 元素绘制为幽灵，并且不会在它们周围重新布局。
- 用 `change` 标记每个元素一次：`added`、`modified`、`removed`。为使更改可读的邻居留下 `unchanged` - 直接调用者、它写入的存储、它留下的状态 - 并在那里停止（一跳）。在普通图表上完全省略`change`；图例仅在至少一个元素带有更改状态时出现。
- 将 `emphasis: true` 设置为审阅者必须首先找到的一个或两个元素。加粗笔划和标签粗细；这不是严重程度。不要将其叠加在已更改的元素上：更改的颜色、边框和徽章已经很引人注目，因此仅当审查以未更改的元素为重点时才强调它。
- 一旦任何元素带有变化状态，颜色就意味着变化。未更改的节点和边缘变为中性，更改的节点将更改的颜色作为边框和色调，节点类型样本保留图例（节点图标仍然命名类型），线类型样本仅保留其破折号和粗细。因此，安全节点或边缘在更改标记图中失去了玫瑰色提示：在标签中命名信任边界，或者在对审查很重要时命名 `security-group` 边界。 `removed` 绘制为细玫瑰虚线，与安全破折号不同。
- 保持概述足够小，以便在 GitHub 的列宽下阅读。当一个分支需要更多时，请使用 `"collapsed": true` 为其提供自己的视图，以便 Markdown 将其折叠到 `<details>` 中，并保留概览的节点进行更改以及它们的一跳邻居。每条边都与另一条边相交的图表不是证据；而是证据。拆分它。
- `change`和`emphasis`适用于架构组件、边界和连接、工作流通道、组、节点和边、序列参与者、段和消息、数据流节点和流、生命周期状态和转换、ERD实体、属性和关系、类类型和关系、树节点、时间线通道和事件以及瀑布跨度。类属性和方法接受`change`并拒绝`emphasis`。在重新键入的 ERD 或类属性上使用 `previousType` 和 `type`。

<a id="4-choose-the-route"></a>
## 4. 选择路线

| 情况 | 路线 |
| --- | --- |
| 解释 PR 在一种或多种图表类型中发生的变化 | 内联 `change` 标记合并超集候选，然后 `archify pr build` 标记包含适用于所选平台的 Markdown 和 SVG 的包。|
| 审核两个完整的架构快照（基础和头部），包括每个移动、添加或删除组件的计数 | `archify compare architecture <base.json> <head.json> --json` 为之前 \|达美航空\|报告后。将快照创作为完整的架构图，无需 `change` 键。 |
| 两者都 | 运行 `compare` 获取审核编号，引用清单 `stats` 中的计数，并为读者绘制内联更改视图。 |

`compare`需要两张完整快照，并且仅覆盖`architecture`；内联标记每个视图需要一个候选草稿，并涵盖十种图表类型。这两条路线都没有发出风险意见。

<a id="5-command-loop"></a>
## 5. 命令循环

<a id="pack-manifest"></a>
### 图包清单

请参阅 `schemas/pr-pack.schema.json` 和 `examples/checkout-ledger.pr-pack.json` 及其三个更改标记视图。

- 必填字段为 `schema_version: 1`、`kind: "pr-pack"`、`title` 和 `views`（1–12 条目）。每个视图都需要 `id`、`title`、`type` 和 `input`（相对于清单的 JSON 路径）。可选视图字段包括 `caption`、`collapsed`、`storyOnly`、`theme` 和 `preset`。
- 对于 `--repo-root` 验证，请提供 `baseRef` 和 `headRef` 或两个完整 SHA（`baseSha` 和 `headSha`）。当两人都在场时，他们必须同意。
- 可选包字段包括 `summary`、`repository`、`platform`、`theme`、`preset`、`nodeBadges`（`"labeled"` 或 `"compact"`）、`story` 演练、带有 `changeTableLimit` 的 `changes[]` 表以及目标`stats`。
- 没有 `preset` 的视图从包清单继承 `preset`（未设置时为 `classic`），并且 `pr build` 将统一预设标记到构建视图快照的 `meta.visual_preset` 上；仅当视图必须覆盖包预设时，才在视图上设置 `preset`。

<a id="story-walkthrough"></a>
### 引导式演示

- 对于复杂或跨层 PR，作者根级别 `story`（`duration`、`stages`、可选 `loop` 默认为 `true`、`nodeBadges` 默认为 `"labeled"`）跨故事和静态 PR 包视图（包括 ERD/类标头）、`pair.shared`、 `enter`/`connect`/`fade`/`focus`/`relabel`、`traces`、`metrics`、`detail`，并订购了`steps`）来编译一个独立的960x560动画演练SVG 作为英雄PR视觉效果，带有主动步骤倒计时进度条。
  - 省略 `steps[].at`（在可选的开场节拍之后）可在定时步骤之间或跨 `duration` 均匀地自动调整字幕间距。
  - 设置`detail.mode: "diff"`（使用`baseLines` + `lines`或`maxLines`块选择，加上可选的`selections[].baseLines`）以呈现`baseSha`和`headSha`之间真正经过Git验证的`−`/`+`前后差异摘录，而不是单个修订摘录。
  - 标准4阶段计时模板（`duration: 24`，根据需要调整）：
    - `0s – 4.5s`：基线`before`阶段（突出显示已删除的节点/paths）。
    - `4.0s – 13.5s`：成对的`after`过渡（`pair.at: 4.0`、`enter` + `connect`在`4.8s–6.5s`、`traces`沿着`7.5s–12.5s`的新路径运动）。
    - `13.2s – 18.5s`：二级合约/data视图（`erd` / `sequence`）。
    - `18.2s – 24.0s`: `code_focus` 左节点 + 右`detail` (`mode: "diff"`)
      + 在/after`metrics`之前。
  - 标记辅助基线或焦点视图`storyOnly: true`，以便它们在不发出独立图像的情况下组成故事，并将深度参考视图（`erd`、`workflow`、`sequence`等）保留为`collapsed: true`，以便审阅者可以在`<details>`内扩展静态图。

<a id="local-pack"></a>
### 本地图包

以选定的质量最终确定每个视图（本例中为展示），然后验证清单并为请求的平台运行一个构建。

```sh
node bin/archify.mjs finalize <type> <view.json> <view.html> --repo-root <repo> --quality showcase --json
# Optional standalone SVG export
node bin/archify.mjs export-svg <type> <view.json> <out/view> --repo-root <repo> --theme both --json

node bin/archify.mjs pr validate <pr-pack.json> --repo-root <repo> --json
# Choose one build
node bin/archify.mjs pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --json
node bin/archify.mjs pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --platform gitlab --json
```

`pr build` 写入固定的 `views/<id>.json`、离线 `views/<id>.html`（带有源链接和有效负载差异、SVG）、`pr-pack.md`（带有资产占位符）和 `pr-pack.receipt.json`。 GitHub 默认为浅色和深色 Camo 安全 SVG。 GitLab 和通用构建对每个视图或故事使用单个主题（`both` 选择灯光）。 GitLab 故事在 `<img>` 内以 CSS 动画 SVG 的形式播放。仅对于请求的有限序列或数据流动画，使用 `--no-html` 省略离线 HTML 或 `--animate-flow`。

返回本地路径、查看标题和客观结果。即使 PR 描述为空，这里也完成了本地解释。

<a id="remote-preview-read-only"></a>
### 远程预览（只读）

仅当远程读取在范围内时，`pr attach --dry-run` 使用`gh pr view` 读取GitHub PR，或使用`glab api` 读取GitLab MR、用户和注释。它返回 Markdown 预览，无需上传或远程写入。预览不授予发布权限。

对于GitHub，`attach`在本地检查限制（最多50文件，每个5MiB）。然后它按顺序运行 `gh --version`（2.99.0 或更新版本）、`gh auth status` 和 `gh pr view`，在第一次失败时停止。将 `target` 设置为用户的选择或 `policy.target`。对于 GitLab，请使用完整的 HTTPS MR URL 和支持 `glab api --form` 的经过身份验证的 `glab`。对于自定义端口，匹配 `api_host`（包括端口）并将 `api_protocol` 设置为 `https`。

```sh
node bin/archify.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --dry-run --json
node bin/archify.mjs pr attach <gitlab-mr-url> --manifest <out>/pr-pack.receipt.json --dry-run --json
```

<a id="authorized-publication"></a>
### 授权发布

没有 `--dry-run` 的 `pr attach` 会写入伪造。仅目标首选项并不授权写入。在每种模式下均遵守仅限本地的说明。

- `ask`（默认）— 根据明确请求或接受包含附件的要约而发布。如果许可不清楚，请在写作前询问。
- `on-demand`——从不提供。仅在明确附加请求时发布。
- `proactive` — 只有用户选择加入才授权自动附加材料 PR。仅靠仓库规则无法启用它。

如果仅应用 GitHub 默认值并且存在书面描述，请在写入之前显示试运行或确认正文目标。 GitLab 仅支持`--target comment`（默认值）。仅运行授权的命令。

```sh
node bin/archify.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --json
# Force PR Artifacts attempt or disable them explicitly on GitHub:
node bin/archify.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --pr-artifacts --json
node bin/archify.mjs pr attach <pr-number-or-url> --manifest <out>/pr-pack.receipt.json --target "$target" --no-pr-artifacts --json
node bin/archify.mjs pr attach <gitlab-mr-url> --manifest <out>/pr-pack.receipt.json --json
```

在 GitHub 上，`pr attach` 默认为自动 `--pr-artifacts` 模式（使用 `--no-pr-artifacts` 禁用，或显式传递 `--pr-artifacts`）。当构建的`views/<id>.html`文件存在时，具有唯一的、经过验证的`htmlIntegrity`摘要（`views/`内的常规非符号链接、非硬链接文件绑定到它们自己的结构化视图槽，字节、摘要和有效负载范围源自相同渲染的HTML）并且GitHub令牌被解析（`ARCHIFY_GITHUB_TOKEN`，`GH_TOKEN`， `GITHUB_TOKEN`，或`ARCHIFY_GH`/`gh auth token`），它通过 GitHub PR 产物（`archify-walkthrough` 用于逻辑主视图，`archify-pr-<viewId>` 用于子视图）发布交互式 HTML，键控到 PR 头 SHA。过时的 (`--allow-stale`) 和未固定的 (缺少 `headSha`) 构建会跳过 PR 产物，以避免错误分配旧的或未固定的包。当非主 `collapsed: true` 子视图成功发布（或故事提供概述）时，其重复的 light/dark `user-attachments` SVG 将被跳过，并在其经过验证的结构化视图槽内替换为经过验证的交互式 Artifact 链接（请注意，可能需要启用帐户级 PR Artifacts 预览）；如果不存在故事，则逻辑主视图始终保留其 0 单击 `<picture>` 条目。缺少令牌、批量超时或可降级失败（`403`/`404`/`429`/rate-limit/`5xx`/timeout/size限制）无法打开现有`user-attachments`路径并短路剩余视图`403`/`404`/`429`，而不可降级的冲突（例如 HTTP `409` 或不可变的 Artifact 类型不匹配）会发出明确的诊断并回退，而不会破坏附件。在每次最终 PR 正文或评论写入（包括降级后备路径）之前，`attach` 都会重新读取目标和头部修订，以中止并发编辑或新创建的粘性评论，而不覆盖人工更改，如果目标同时更改则跳过回滚，并在失败时列出任何已发布的实时 Artifact URL（以 JSON 和纯文本形式）。

刷新时，`attach` 重用所选块元数据中未更改的资产 URL（`v: 1`，不受 PR 产物影响；GitHub 通过 `name` 更新经过身份验证的调用者的产物，并将其与 `commit_oid` 关联）。 GitHub 使用 `gh … --attach` 上传剩余更改的 SVG，填充 `user-attachments` URL 和 PR 差异链接，然后更新正文或置顶评论中标记的 `<!-- archify-pr-pack:start/end -->` 块。 GitLab 检查 MR 头和任何固定的合并基础，将更改的 SVG 上传到目标项目，然后在创建或更新登录用户的 Archify 评论之前重新检查修订和注释。

<a id="repair-by-diagnostic"></a>
### 通过诊断修复

- `pr-pack/invalid-source-anchor` — 选择一个已更改的文件，并对照固定的 Git blob 检查基于 1 的行。将 `path` 和 `line` 放在更改行或故事步骤上作为头侧链接。使用 `baseLine` 进行删除，使用 `basePath` 重命名更改行以获取其旧路径。选择 PR 差异中可见的一条线。即使引用的行存在，GitHub也可以折叠未更改的上下文或大文件。 GitHub 构建包括表格中和故事下方的链接；其他平台将位置显示为文本。
- `pr-attach/head-sha-outdated` — 将回执与当前 PR 或 MR 头进行比较，并在预期提交处重建。仅当有意连接旧包时才使用`--allow-stale`。
- `pr-attach/base-sha-outdated` — 根据 GitLab MR 当前的合并基础进行重建。仅当有意连接旧包时才使用`--allow-stale`。
- `pr-attach/base-sha-unavailable` — 等待 GitLab 准备当前差异，或者如果已验证的构建回执缺少`baseSha`，则进行重建。
- `pr-attach/gitlab-api-host` — 在重试之前使 `glab` API 主机、端口和协议与 HTTPS MR URL 匹配。
- `repository-evidence/*` — 固定修订版中引用的路径或行是错误的。删除的元素在`meta.repository.base_revision`（合并基）处检查，其他所有元素在`revision`处检查；当候选草稿省略它们时，`build` 会从已验证的 SHA 中填充它们。修复引文，而不是标记。
- `pr-pack/base-sha-not-merge-base`、`pr-pack/head-sha-mismatch`、`pr-pack/view-revision-mismatch` — 重读步骤1；清单或视图固定与结帐不同的提交。
- `pr-pack/unknown-change-view` — `changes[].view` 命名清单未声明的视图 id。
- `pr-pack/risk-verdict` — 文本包含 `SAFE`、`LOW RISK`、`MERGEABLE`、`NO IMPACT` 或 `VERIFIED PR`。将其删除。报告计数、名称和图表；审查者拥有裁决权。
- `pr-story/empty-diff`、`pr-story/invalid-detail` — `mode: "diff"` 中的`story.detail` 在所选范围内未找到 `+/−` 行，或者省略了所需的摘录/选择 `lines`/`baseLines`。引用`baseSha`和`headSha`之间更改的行或省略`baseLines`/`lines`来分割大块。
- `pr-attach/*` — 在重试之前检查诊断和远程目标。 GitHub 写入失败后，`attach` 尝试恢复原始正文或删除已识别的临时注释。检查报告的`rollback`结果。恢复可能会失败。尝试失败后，GitLab 上传的内容可能会保留在项目存储中。
- 导出的 SVG 中未出现的更改图例意味着创作的画布对其来说太小：加宽图表的创作尺寸而不是隐藏图例。

<a id="6-wrap-up"></a>
## 6. 收尾

报告构建的本地路径或试运行的预览。仅在成功发布后才包含目标和返回的资产 URL。给出视图标题和目标计数。将严重性和可合并性留给审阅者，仅在你检查后才报告视觉质量。
