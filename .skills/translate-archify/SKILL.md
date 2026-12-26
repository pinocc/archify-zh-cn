---
name: translate-archify
description: 将 tt-a1i/archify 上游的新增或变更核心 Markdown 文档按本仓库术语表与运行时不变量规范增量翻译为简体中文。仅限本仓库维护使用。
disable-model-invocation: true
---

# translate-archify（仓库内部维护技能）

本技能放在隐藏目录 `.skills/` 下，避免被 Magpie 当作业务技能分发。每次同步 `tt-a1i/archify` 上游更新时按以下流程执行：

## 1. 检查上游变更

```bash
node scripts/sync-upstream.mjs status --export-pending
```

- 查看 `translatable`（16 个核心文档及未来新增的 `references/*.md`）、`static`（代码、资产、许可与其余内部文档）两类变更。
- 若存在 `static` 变更，先执行：

```bash
node scripts/sync-upstream.mjs --apply-static
```

## 2. 遵循术语表与运行时红线

翻译前先阅读根目录 [`TRANSLATION-GLOSSARY.md`](../../TRANSLATION-GLOSSARY.md)，特别注意：

- `skills/archify/references/authoring-defaults.md` 的 15 个 `## ` 英文二级标题**绝对不得翻译**（`draft-guide.mjs` 运行时解析）。
- `[archify explainer: ...]` 与 `[archify pr: ...]` 方括号规则标记**绝对不得翻译**（`preflight.mjs` 正则解析）。
- 所有被跨文件引用的 `#anchor` 须在对应中文标题正上方保留 `<a id="<anchor>"></a>`。
- 保持 `name`、`license: Apache-2.0`、`metadata.version`、`metadata.author` 与上游一致，不得擅自添加 `disable-model-invocation`。
- 严禁修改任何代码、Schema、许可文件、`skill-release.json` 或未纳入翻译清单的内部文档。

## 3. 逐文件增量翻译

- 待翻译英文原文已导出至 `.sync-work/pending/<本地相对路径>`（或对照 `.sync-work/upstream/` 原文）。
- 优先对照上游 diff 只补译改动段落，保留已有润色。
- 对上游已删除的受管文件，同步清理。

## 4. 更新锁文件与严格运行时校验

```bash
node scripts/sync-upstream.mjs --update-lock
node scripts/check-translation.mjs --strict
```

- 校验包含静态 SHA-256、frontmatter、围栏闭合、相对链接与 `#anchor`、中文覆盖率、`archify doctor`、全部 10 种图表 `guide --draft` 以及 `archify-pr --help`。
- 全部通过（退出码 `0`）后，在 `SYNC.md` 顶部补充同步日期、上游 commit SHA、版本号及变更摘要。
