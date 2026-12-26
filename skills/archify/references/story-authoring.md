# 引导式演示（Story）编写

Archify 提供两条互补的引导式演示（Story）工作流：

1. **交互查看器（Viewer）演示附加**（`story scan | draft | attach`）：为单张原生 HTML 图表增强查看器内播放、配乐合成以及离线 1080p WebM 或 MP4 导出能力。
2. **组件编排与独立交付物**（`story validate | svg | stage | video`）：通过 `story-choreography` JSON 规格或现有的 `<native.html> <brief.json>` 组合，编排一张或多张原生图表，输出双主题动画 `.svg`、静态 `.still.svg`、交互式 `.stage.html`，或由无头 Chrome 直接渲染的 1080p `.mp4`/`.webm` 视频。

## 1. 附加到交互查看器（`scan`、`draft`、`attach`）

```sh
node bin/archify.mjs story draft <native.html> <brief.json> --json
node bin/archify.mjs story attach <native.html> <brief.json> <enhanced.html> --json
```

`draft` 会写出 brief 和 `<brief-stem>.source.json`。阅读源码映射以获取真实的节点 ID、连接 ID、方向、分组与图例，然后用用户的语言将大纲替换为完整的 brief。若只需检查而不写入文件，请使用 `story scan <native.html> --json`。

```json
{
  "version": 2,
  "title": "How a task reaches the worker",
  "intro": "Establish the whole path before following its handoffs.",
  "outro": "The queue separates accepting a task from finishing its work.",
  "scenes": [{
    "title": "Dispatch the work",
    "points": [{
      "anchor": "worker",
      "via": "dispatch",
      "title": "The worker receives the task",
      "text": "Explain this responsibility and its consequence.",
      "caption": "The queued task reaches the worker."
    }]
  }]
}
```

赋予每个区域明确分工：
- **顶部（`scene.title`）**：章节主题或核心判断；在各要点展开期间保持稳定。
- **底部（`point.caption`）**：叙述当前动作并衔接相邻步骤。
- **侧栏（`point.title`、`point.text`）**：解释职责、条件、分支或作用域。

选择与动效规则：
- `anchor` 选中一个节点；可选 `via` 选中单个连线 ID 或数组。要点或场景的 `action`：`trace` 按顺序追踪连线，`parallel` 同时展示多个分支，`relation` 展示无实时令牌流转的关联关系（`erd`、`class`、`tree`、`timeline`、`waterfall` 的默认值）。
- 如需代码摘录，向 `story attach` 传入 `--repo-root <repository>`。要点的 `code` 选择 `node`（默认：`anchor`）、`source` 索引、可选的 `fromLine`、`toLine`，以及已验证边界内的高亮行号 `emphasis`（最多 20 行）。

附加到交互查看器的视频导出默认为 **WebM (VP9/Opus)，1080p 60 fps**。导出菜单提供 WebM 和 MP4。支持时通过 `showSaveFilePicker` 流式下载。编程调用 `Archify.story.exportVideo()` 会返回 Blob；传入 `{format: "mp4"}` 可请求 H.264/AAC。

## 2. 组件编排（`validate`、`svg`、`stage`、`video`）

对于多视图编排、组件身份过渡、指标标注、固定代码面板，或在不修改原生 HTML 的前提下直接通过 CLI 输出 `.svg`/`.mp4`：

```sh
node bin/archify.mjs story validate <choreography.json> [--repo-root path] [--json]
node bin/archify.mjs story svg <choreography.json> <out.svg|stem> [--theme both|light|dark] [--still] [--repo-root path] [--json]
node bin/archify.mjs story stage <choreography.json> <out.html> [--theme light|dark] [--repo-root path] [--json]
node bin/archify.mjs story video <choreography.json> <out.mp4|out.webm> [--format mp4|webm] [--fps 30|60] [--repo-root path] [--json]
```

`svg`、`stage` 和 `video` 也接受 3 参数的单图桥接形式 `<native.html> <brief.json> <out>`，用于将已有 brief 编译为独立 SVG、舞台播放器或 MP4/WebM 视频。
在单图桥接模式下，`story svg diagram.html brief.json story.svg` 会写出动画版 `story.svg` 与静态首帧 `story.still.svg`。使用 `--theme both` 可为每个主题各生成一对。

最小 `story-choreography` 规格（对照 `schemas/story-choreography.schema.json` 校验）：

```json
{
  "schema_version": 1,
  "title": "Queue handoff walkthrough",
  "preset": "classic",
  "views": [
    { "id": "arch", "type": "architecture", "input": "arch.json" },
    { "id": "flow", "type": "dataflow", "input": "flow.json" }
  ],
  "steps": [
    { "view": "arch", "title": "Ingress queues requests", "body": "API writes work items to the shared queue.", "focus": ["api", "queue"] },
    { "view": "flow", "transition": { "from": "arch", "shared": [{ "id": "queue", "subtitle": "Durable buffer" }] },
      "title": "Worker drains batches", "body": "Consumer reads from the queue and persists state.", "trace": { "edges": ["queue~worker"], "action": "trace" } }
  ]
}
```

核心能力与护栏：
- **视图与标注**：每个视图接受原生 `.json` schema 输入、渲染后的 `.html` 或内联 `diagram` 对象，外加可选的 `callouts: { "<nodeId>": { "text": "...", "tone": "accent|added|modified|removed|neutral" } }`。
- **跨视图过渡**：`step.transition` 会从前一个视图平滑变形共享组件（`id`、可选的 `targetId`、`label`、`subtitle`）。
- **声明式节拍操作**：省略 `duration` / `at` 即可自动计算步骤时间，或提供显式 `duration` 与严格递增的 `at` 时间戳。每个步骤支持 `enter`、`connect`、`fade`、`relabel`、`focus`（单独时为 `center`，搭配 `detail` 时为 `left`）、`trace`（`trace`/`parallel`）、`metrics`（`before -> after`）以及 `detail`（`path`、`lines`、`highlight`、`selections`）。
- **时序**：自动定时会包含所编写的入场/连线错峰延迟以及完整的追踪过程。显式步骤时长不能与下一步重叠，也不能超出整个 story。在刻意留出的间隙中，图表会保持当前姿态，同时该步骤的字幕和代码面板淡出。返回同一视图时，会在同一原生图层上使用独立的可见时间窗。
- **结构安全**：在静态关系图（`erd`、`class`、`tree`）上使用实时 `trace` 令牌需要设置 `allowStructuralTrace`；被移除元素始终拒绝实时传输令牌。被引用的 `detail` 路径和行号会在输出 SVG、舞台 HTML 或视频之前进行校验。每个视图的代码库修订版本也会绑定其代码摘录，包括以原生 HTML 形式提供的视图。
- **源码修订版本**：`detail.revision` 接受 `head`、`base` 或完整的 40 位提交 SHA。别名使用所属视图的代码库固定版本；省略 revision 时，如有 head 固定版本则默认使用它。已固定版本的摘录要求传入 `--repo-root`，且绝不会回退到工作区文本。未固定版本的摘录相对于 `--repo-root` 或编排文件所在目录读取。每条解析出的摘录都会针对输出路径冲突进行保护。
- **输出产物**：`story svg` 生成兼容 GitHub Camo 代理的独立双主题 `<stem>-light.svg` 和 `<stem>-dark.svg`（传入 `--still` 或 `stills[]` 时额外生成 `.still.svg` 静态关键帧）；`story stage` 生成带 1080p60 批量 MP4/WebM 导出的自包含 HTML 播放器；`story video` 调用无头 Chrome 直接从 CLI 输出 `.mp4` 或 `.webm` 文件。

Story 调色板遵循首个声明视图的有效 preset，或在单 HTML 桥接模式下遵循原生图表的 preset。代码详情最多接受 20 行源码。当系统偏好减弱动效（reduced motion）时，Stage 会以暂停状态打开，但仍支持拖动进度条、显式播放和视频导出；独立动画 SVG 在该偏好下则展示静态总览。

Stage MP4 仅含视频轨，且需要支持 H.264 的 Chrome；附加式 Story MP4 还包含 AAC 音频轨。可通过 `.mp4` CLI 输出路径、`--format mp4`、Stage MP4 按钮或在附加查看器中调用 `Archify.story.exportVideo({format:'mp4'})` 请求 MP4。不支持的编解码器会报出特定格式的错误。

SVG 发布使用可恢复、不覆盖（no-clobber）的写入方式。如果进程在替换过程中终止，公共文件可能暂时缺失，而此前字节保存在恢复备份中。对于单个文件，请遵循[中断发布处理流程](delivery-contract.md#validate-and-deliver)。

当 `story svg` 在渲染或发布后续 SVG 时捕获错误，会尝试回滚此前写入。如果恢复不完整，命令会保留临时目录中可用的恢复副本。纯文本与 JSON 诊断都会标明每个副本、所请求的输出路径及其解析后的目标路径。重试前请先检查这些路径。

在 Stage 视频导出期间，播放控制会被锁定，并在导出成功、失败或取消后连同读者阅读位置一并恢复。现有的 `story scan|draft|attach` 命令继续独立于编排工作流可用。
