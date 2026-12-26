# 仓库维护说明（AGENTS.md）

本仓库是 [`tt-a1i/archify`](https://github.com/tt-a1i/archify)（Apache-2.0）中 `archify` 与 `archify-pr` 技能的第三方简体中文版（非官方仓库），通过 Magpie 等工具整目录订阅 `skills/` 分发至本地 Coding Agents。

## 目录与内容边界

- `skills/archify/`：核心 Archify 技能（完整运行时代码/资产 + 核心 Markdown 简体中文译文）。
- `skills/archify-pr/`：Archify PR 可视化技能（通过 `../archify/bin/archify.mjs` 调用同级核心 CLI）。
- `.skills/translate-archify/`：仓库内部维护技能（隐藏目录，不被 Magpie 当作业务技能分发）。
- 根目录保留上游许可与声明文件：`LICENSE`、`LICENSE-MIT`、`NOTICE`、`THIRD_PARTY_NOTICES.md`，并附非官方参考说明 `LICENSE.zh-CN.md`。
- **排除范围**：不收录 `.agents/skills/archify-review`（上游标注 `internal: true`）以及 `website/`、`test/`、`benchmarks/`、`experiments/`、`docs/` 等非分发目录。
- **核心翻译清单（16 篇上游文档 + 根 `README.md`）**：
  - `skills/archify/SKILL.md`
  - `skills/archify/references/*.md`（12 篇）
  - `skills/archify/modules/code-analysis/docs/USAGE.md`
  - `skills/archify-pr/SKILL.md`
  - `skills/archify-pr/references/pr-workflow.md`
- **严禁修改**：全部代码/脚本/Schema/HTML/JSON/资产、所有许可声明文件、`skills/archify/skill-release.json` 及未列入上述清单的其余内部文档。

## 常用命令

- 检查上游差异并导出待翻译文件：
  `node scripts/sync-upstream.mjs status --export-pending`
- 同步静态资产、代码、许可与非核心文档：
  `node scripts/sync-upstream.mjs --apply-static`
- 更新上游锁文件：
  `node scripts/sync-upstream.mjs --update-lock`
- 严格校验（CI 同款，含运行时 `doctor` 与 10 图表 `guide --draft` 检查）：
  `node scripts/check-translation.mjs --strict`

## 红线

- 翻译前先阅读 `TRANSLATION-GLOSSARY.md` 与 `.skills/translate-archify/SKILL.md`。
- 不得翻译 `skills/archify/references/authoring-defaults.md` 的 15 个 `## ` 英文二级标题。
- 不得翻译 `[archify explainer: ...]`、`[archify pr: ...]` 方括号规则标记。
- 未通过 `node scripts/check-translation.mjs --strict` 前不得提交。
