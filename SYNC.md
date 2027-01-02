# 上游同步记录（SYNC.md）

## 最新同步

- 上游仓库：[`tt-a1i/archify`](https://github.com/tt-a1i/archify)（`archify/` 与 `archify-pr/` 目录）
- 上游提交：`e57d2fe120a51f38377304f5c1dba404a04f63b4`（2026-12-28）
- 上游版本：`v3.5.0`
- 技能同步日期：`2027-01-01`
- README 对照版本：[`faace4a`](https://github.com/tt-a1i/archify/commit/faace4a9443c8550326b4b101224db7cfcfc6c0c)（2027-01-02）
- 内容统计：2 个技能，16 篇核心 Markdown 译文和根 README，806 个静态文件。

## 同步历史

- **2027-01-02**：根据上游 README 与 v3.5.0 查看器的实际操作，更新中文首页和查看器参考手册，说明如何保存独立 HTML、退出编辑和恢复本地草稿。两个技能目录与许可文件的上游内容仍对应 `e57d2fe`。
- **2027-01-01**：同步 `tt-a1i/archify@e57d2fe`（`v3.5.0`）。更新 14 篇核心文档，新增 39、更新 238、移除 14 个静态文件。PR 封装器通过 `--review-guide` 读取核心技能的评审指南。补充 Magpie 同名安装时的 `ARCHIFY_BIN` 路径设置。
- **2026-12-26**：首版初始化同步 `tt-a1i/archify@ad52098`（`v3.4.0`）。完成 16 篇核心参考手册与 `README.md` 的简体中文本地化（严格保留 `authoring-defaults.md` 15 个英文二级标题、`[archify ...]` 规则标记及跨文件 `#anchor` 锚点），原样同步 781 个静态/代码/许可文件，建立 `upstream-lock.json`、增量同步脚本 `scripts/sync-upstream.mjs`、严格不变量与运行时校验脚本 `scripts/check-translation.mjs` 及 GitHub Actions（`ci.yml`、`check-upstream.yml`）。
