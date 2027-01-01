# PR 工作流

请读取实际执行命令所用核心技能随附的指南，并从同一工作目录与环境定位它。

```sh
node <archify-pr-root>/bin/archify-pr.mjs --review-guide
```

打开命令输出的 `references/pr-review.md` 绝对路径。按该指南执行固定范围、路由选择、清单、变更标记、Story、发布、诊断与收尾。Schema 与示例从核心技能根目录解析。所有命令都将 `node bin/archify.mjs` 替换为 `node <archify-pr-root>/bin/archify-pr.mjs`，参数与工作目录保持不变。

- 解释请求停在本地图包。远端读取或写入须遵循 [授权规则](../SKILL.md#交互模式)。
- 若封装器报告 `archify-pr/core-skill-missing` 或 `archify-pr/review-guide-missing`，停止并报告诊断，同时检查 `ARCHIFY_BIN` 是否指向预期核心的 `bin/archify.mjs`。没有明确请求时绝不安装或更新技能。
