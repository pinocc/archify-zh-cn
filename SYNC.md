# 上游同步记录（SYNC.md）

## 最新同步

- 上游仓库：[`tt-a1i/archify`](https://github.com/tt-a1i/archify)（`archify/` 与 `archify-pr/` 目录）
- 上游提交：`ad52098b526890ccdf8e7a535795ebea145f419e`（2026-12-18）
- 上游版本：`v3.4.0`
- 同步日期：`2026-12-26`
- 内容统计：2 个正式用户技能（`skills/archify`、`skills/archify-pr`），16 篇核心上游 Markdown 译文 + 根 `README.md`，781 个静态/代码/许可/内部文档文件字节级原样同步；排除上游标注 `internal: true` 的 `.agents/skills/archify-review` 及 `website/`、`test/`、`benchmarks/` 等非分发目录。

## 同步历史

- **2026-12-26**：首版初始化同步 `tt-a1i/archify@ad52098`（`v3.4.0`）。完成 16 篇核心参考手册与 `README.md` 的简体中文本地化（严格保留 `authoring-defaults.md` 15 个英文二级标题、`[archify ...]` 规则标记及跨文件 `#anchor` 锚点），原样同步 781 个静态/代码/许可文件，建立 `upstream-lock.json`、增量同步脚本 `scripts/sync-upstream.mjs`、严格不变量与运行时校验脚本 `scripts/check-translation.mjs` 及 GitHub Actions（`ci.yml`、`check-upstream.yml`）。
