---
name: archify-pr
description: "使用架构图、工作流、时序图、ERD 或生命周期图讲解 Git 分支变更、diff、GitHub Pull Request 与 GitLab Merge Request。遇到实质性架构、流程、数据库 Schema 或异步状态变更时按需提议附带图表。默认构建本地图包，只有获得授权才发布 Story 或静态图。依赖核心 archify 技能。"
license: Apache-2.0
metadata:
  version: "3.5"
  author: tt-a1i
---

# Archify PR

> **前置依赖：** 本技能依赖核心 `archify` 技能（`archify/bin/archify.mjs`）。上游安装方式为运行 `npx -y skills@latest add https://archify.si --skill archify --skill archify-pr --agent <agent> --global --copy --yes` 将两者一并安装至目标 Agent（项目级安装可去掉 `--global`；原生 Windows 上安装 Devin 请勿带 `--global`）。简体中文版用户也可通过本仓库 `pinocc/archify-zh-cn` 整目录订阅 `skills` 一并安装 `archify` 与 `archify-pr`。

**Magpie 同名安装**　如果本技能目录名为 `archify-pr-pinocc`，且用户没有指定 `ARCHIFY_BIN`，先从本技能所在目录定位同级的 `archify-pinocc/bin/archify.mjs`。确认文件存在后，对每次调用（包括 `--review-guide`）用 `ARCHIFY_BIN` 传入该文件的绝对路径。这个变量告诉封装器应使用哪一份核心技能。保持原工作目录，用实际安装目录替换下例中的 `<skills-root>`。

```bash
ARCHIFY_BIN="<skills-root>/archify-pinocc/bin/archify.mjs" node "<skills-root>/archify-pr-pinocc/bin/archify-pr.mjs" --review-guide
```

将分支变更或 Pull Request 转化为能够展示改动内容、传播路径与相邻上下文的图表。以代码作为唯一权威依据；只汇报证据，绝不给出风险定性结论。

所有命令均通过本技能的封装脚本 `bin/archify-pr.mjs` 执行：

```bash
node <archify-pr-root>/bin/archify-pr.mjs pr validate <manifest.json> --repo-root <repo> --json
```

该封装脚本会将 Archify 命令原样转发给已安装的核心 `archify/bin/archify.mjs`。它自己的 `--review-guide` 选项会定位核心技能的 PR 指南。它绝不会下载或安装任何内容。

## 请求路由

### 显式 PR 可视化

当用户要求讲解或可视化 PR、MR、分支变更或 `git diff` 时，阅读 [PR 工作流](references/pr-workflow.md)，通过 `git merge-base` 固定三点范围并直接构建本地图包。默认停在本地结果。仅请求讲解并不授权远端预览或写入。用户指定具体 `archify pr` 命令时，只执行该步骤。

### 常规 PR 准备

当用户仅要求创建或总结 PR 时：

1. 运行 `node <archify-pr-root>/bin/archify-pr.mjs pr preflight --repo-root <repo> --json`。若 PR 目标基分支不同于仓库默认分支，请带上 `--base <ref>`。
2. 读取返回结果中的 `policy` 与 `materiality`。
3. 按模式执行：
   - `on-demand`：保持静默，完成纯文字 PR 流程。
   - `ask`：仅当过滤器建议时才发起可选提议。
   - `proactive`（仅限显式开启）：在用户授权范围内为实质性 PR 挂载图表。

## 交互模式

- `ask`（默认，无需规则行）：仅对实质性变更提议附带图表。只有用户要求挂载，或接受明确包含挂载的提议时才发布。
- `on-demand`：绝不主动提议，仅在明确要求挂载时发布。规则行 `[archify pr: on-demand]`。
- `proactive`：用户主动开启后，允许无需再次询问就为实质性 PR 挂载图表。遵循更窄的指示，包括仅限本地的工作。规则行 `[archify pr: proactive]`。

规则可以指定挂载目标，例如 `[archify pr: ask, target=comment]`。显式 `--mode` 或 `--target` 优先，其次是个人规则，再其次是仓库根目录的 `AGENTS.md` 或 `CONTRIBUTING.md`。默认值为 `ask` 与 `body`。仓库规则中的 `proactive` 会解析为 `ask`。Codex、Claude Code、Cursor、Devin、Gemini CLI 与 Antigravity 的发现规则见 [PR 工作流](references/pr-workflow.md) 中的 **个人规则发现**。使用 `--global-rules <path>` 显式指定个人文件。

仅当用户要求修改个人模式时，才在当前 Agent 的全局规则文件（如 `~/.codex/AGENTS.md`、`~/.claude/CLAUDE.md` 或 `~/.config/devin/AGENTS.md`）中写入或替换一行规则，并告知文件名。删除该行即可恢复仓库或默认策略。绝不未经要求切换到 `proactive`。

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
2. 说明具体收益：PR 正文或评论中放一张静态总览图，并在可用时将交互视图发布为 GitHub PR Artifact（Preview 关闭时自动退回 `user-attachments`，或在 GitLab MR 评论中放静态图）。
3. 明确说明这是可选项。若用户拒绝或忽略，直接完成纯文字 PR 且不要再次询问。

## 构建、预览与发布

在构建、预览或发布前，通过 [PR 工作流](references/pr-workflow.md) 阅读核心指南，并保持以下范围彼此独立。

1. **本地图包。** 针对固定的版本运行 `pr validate` 与 `pr build`。为 GitLab 单主题 SVG 使用 `--platform gitlab`。返回本地文件与发现结果。
2. **远端预览。** 远端读取属于工作范围时，`pr attach --dry-run` 通过 `gh pr view` 或 `glab api` 读取 GitHub 或 GitLab。它跳过上传和写入。预览不会授予发布权限。
3. **经授权发布。** 只有符合交互策略时才运行不带 `--dry-run` 的 `pr attach`。使用用户要求的 GitHub 目标或 `policy.target`。在 GitHub 上，`pr attach` 默认自动启用 `--pr-artifacts`（可用 `--no-pr-artifacts` 关闭）：经过摘要校验的 `views/<id>.html` 会发布为 PR Artifact（使用 `--allow-stale` 时跳过）；已发布的非主折叠子视图不会重复上传 `user-attachments`；缺少令牌或 API 不可用时会退回 `user-attachments`。若只适用默认策略且已有正文，应先展示 dry-run 或确认 body 目标再写入。GitLab 只接受完整 HTTPS MR URL 上的评论目标。

报告实际结果。GitHub 写入失败后，`attach` 会在可能时尝试回滚。重试前检查返回的 `rollback` 结果并核查目标。恢复也可能失败。GitLab 上传失败后，文件可能仍留在项目存储中。

## 核心技能缺失处理

若封装脚本以 `archify-pr/core-skill-missing` 退出，说明核心 `archify` 技能未安装或 `ARCHIFY_BIN` 配置有误。请将该诊断信息及其建议的安装命令汇报给用户。除非用户明确要求，否则绝不要自行运行 `npx skills add`，也不要擅自安装、更新或卸载核心技能。

## 证据规则

- 必须复现代码托管平台所展示的三点 diff；绝不要对比工作树或已漂移的两点基准。
- 引用固定版本下的仓库路径与行号。
- 绝不写出 `SAFE`、`LOW RISK`、`MERGEABLE`、`NO IMPACT`、`VERIFIED PR` 或任何其他风险定性结论。只汇报数量、名称与图表，风险判断归评审人所有。
- 不要为了凑数而在图表包中加入内容全部为 `unchanged` 的视图。
