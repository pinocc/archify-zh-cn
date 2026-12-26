---
name: archify-pr
description: "使用架构图、工作流、时序图、ERD 或生命周期图讲解 Git 分支变更、diff、GitHub Pull Request 与 GitLab Merge Request。遇到实质性架构、流程、数据库 Schema 或异步状态变更时，按需提议附带可选图表；在用户同意或明确要求时，构建并挂载兼容 GitHub Camo 代理的深浅双主题引导式演示或静态图。依赖核心 archify 技能。"
license: Apache-2.0
metadata:
  version: "3.4"
  author: tt-a1i
---

# Archify PR

> **前置依赖：** 本技能依赖核心 `archify` 技能（`archify/bin/archify.mjs`）。上游安装方式为运行 `npx -y skills@latest add https://archify.si --skill archify --skill archify-pr --agent <agent> --global --copy --yes` 将两者一并安装至目标 Agent（项目级安装可去掉 `--global`；原生 Windows 上安装 Devin 请勿带 `--global`）。简体中文版用户也可通过本仓库 `pinocc/archify-zh-cn` 整目录订阅 `skills` 一并安装 `archify` 与 `archify-pr`。

将分支变更或 Pull Request 转化为能够展示改动内容、传播路径与相邻上下文的图表。以代码作为唯一权威依据；只汇报证据，绝不给出风险定性结论。

所有命令均通过本技能的封装脚本 `bin/archify-pr.mjs` 执行：

```bash
node <archify-pr-root>/bin/archify-pr.mjs pr validate <manifest.json> --repo-root <repo> --json
```

该封装脚本会原样委托给已安装的核心 `archify/bin/archify.mjs`，自身绝不下载或安装任何内容。

## 请求路由

### 显式 PR 可视化

当用户要求讲解或可视化 PR、分支变更、`git diff`，或要求运行 `archify pr` 时，直接启动工作流。阅读 [`references/pr-workflow.md`](references/pr-workflow.md)，通过 `git merge-base` 固定三点 diff 范围并构建图表包，不要再询问是否需要图表。

面向 GitLab Merge Request 时，构建须带上 `--platform gitlab`（变更值得演示时一并生成引导式演示 Story），并使用完整 MR URL 挂载至评论。面向 GitHub 时，使用请求或前置检查（preflight）策略指定的挂载目标。若仅命中默认策略且该共享 PR 已存在手写正文，应先展示挂载 dry-run 或确认目标后再写入。

### 常规 PR 准备

当用户仅要求创建或总结 PR 时：

1. 运行 `node <archify-pr-root>/bin/archify-pr.mjs pr preflight --repo-root <repo> --json`。若 PR 目标基分支不同于仓库默认分支，请带上 `--base <ref>`。
2. 读取返回结果中的 `policy` 与 `materiality`。
3. 按模式执行：
   - `on-demand`：保持静默，完成纯文字 PR 流程。
   - `ask`：仅当过滤器建议时才发起可选提议。
   - `proactive`（仅限显式开启）：对实质性 PR 无需询问直接挂载图表。

## 交互模式

- `ask`（默认，无需配置规则行）：仅对实质性变更提议附带图表，并按用户答复执行。
- `on-demand`：绝不主动提议，仅在明确要求时执行。规则行：`[archify pr: on-demand]`。
- `proactive`：遇到实质性变更时无需询问直接构建并挂载。仅在用户明确要求启用此模式时使用。规则行：`[archify pr: proactive]`。

规则行也可同时指定挂载目标，例如 `[archify pr: ask, target=comment]`。优先级从高到低为：本次显式请求（向 preflight 传入 `--mode` 或 `--target`）→ 当前 Agent 的个人规则 → 仓库根目录的 `AGENTS.md` 或 `CONTRIBUTING.md`。默认策略为 `ask` 且目标为 `body`。仓库规则中若声明 `proactive`，会降级解析为 `ask`。前置检查（preflight）支持发现 Codex、Claude Code、Cursor 与 Devin 的个人规则；详见 [个人规则发现](references/pr-workflow.md#personal-rule-discovery)，也可传入 `--global-rules <path>` 显式指定当前 Agent 的个人规则文件。

仅当用户要求切换个人模式时，在当前 Agent 的全局规则文件（如 `~/.codex/AGENTS.md`、`~/.claude/CLAUDE.md` 或 `~/.config/devin/AGENTS.md`）中写入或替换一行规则，并告知用户文件路径。删除该行即可恢复仓库或默认策略。绝不未经要求擅自切换至 `proactive`。

## 实质性变更判定（Materiality filter）

若 `materiality.shouldOffer` 为 `false`，静默完成常规 PR 流程。对于候选变更，提议前须先审查改动代码。凡属于以下任一情况，均保持静默：

- 仅涉及文档、Markdown、注释或文案；
- 锁文件、版本或依赖清单，或简单配置值改动；
- 格式化、lint 修复，或无逻辑变化的文件重命名；
- 仅修改测试，不涉及生产架构、接口或状态变更；
- 小型单点改动：一两个文件且明显少于约 40 行变动，无跨模块链路、API 契约、状态机或迁移改动。Schema 与迁移改动即使低于此阈值仍视为候选。

仅当至少满足以下一项时才提议附带图表：

- 跨两层及以上或三个及以上核心模块的跨模块/跨服务拓扑或职责变更；
- 异步队列、定时任务、重试、幂等性或状态机迁移变更；
- 数据库 Schema、外键或索引迁移，或公开 API 契约的新增、删除或变更。

不确定时保持静默。漏提议一次的代价远低于不必要的打扰。

## 提议文案

使用用户当前语言，最多三句短句：

1. 具体点出本次 diff 中最难一眼读懂的部分。
2. 说明具体收益：例如一段循环播放的引导式演示（Story）外加可折叠的静态变更前后对比图（通过 GitHub `user-attachments` 托管）。GitLab 上则提议在 MR 评论中附上同样的引导式演示与静态图。
3. 明确说明这是可选项。若用户拒绝或忽略，直接完成纯文字 PR 且不要再次询问。

## 构建与挂载

用户同意或明确要求后，阅读 [PR 工作流](references/pr-workflow.md) 获取完整的 manifest、变更标记、引导式演示（Story）、命令与挂载流程，其中涵盖：

- `git merge-base` 三点 diff 范围及固定的 `baseSha` / `headSha`；
- 保留一跳上下文并附带变更标记的合并超集视图；
- 含 `storyOnly` 辅助视图与 `collapsed` 静态参考图的引导式演示（Story）动态演练；
- 来自真实 Git 版本的 `detail.mode: "diff"` 代码摘录；
- `pr validate`、`pr build`、`pr attach --dry-run`，再执行 `pr attach`；
- 针对 `pr-pack/*`、`pr-story/*` 与 `pr-attach/*` 的诊断修复。

## 核心技能缺失处理

若封装脚本以 `archify-pr/core-skill-missing` 退出，说明核心 `archify` 技能未安装或 `ARCHIFY_BIN` 配置有误。请将该诊断信息及其建议的安装命令汇报给用户。除非用户明确要求，否则绝不要自行运行 `npx skills add`，也不要擅自安装、更新或卸载核心技能。

## 证据规则

- 必须复现代码托管平台所展示的三点 diff；绝不要对比工作树或已漂移的两点基准。
- 引用固定版本下的仓库路径与行号。
- 绝不写出 `SAFE`、`LOW RISK`、`MERGEABLE`、`NO IMPACT`、`VERIFIED PR` 或任何其他风险定性结论。只汇报数量、名称与图表，风险判断归评审人所有。
- 不要为了凑数而在图表包中加入内容全部为 `unchanged` 的视图。
