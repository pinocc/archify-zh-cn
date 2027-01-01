<a id="story-authoring"></a>
# 引导式演示（Story）编写

Archify 提供两条互补的引导式演示（Story）工作流：

1. **为查看器附加演示** (`story scan | draft | attach`)：通过查看器内播放、音轨合成和离线 1080p WebM 或 MP4 导出增强单张原生 HTML 图表。
2. **组件编排和独立可交付成果** (`story validate | svg | stage | video | pptx`)：将一个或多个原生图表（通过`story-choreography`JSON规范或现有的`<native.html> <brief.json>`对）编排成双主题动画`.svg`、静态`.still.svg`、交互式`.stage.html`、可编辑的 PowerPoint (`.pptx`)，或通过无头 Chrome 直接导出 1080p `.mp4`/`.webm`视频。

<a id="1-viewer-attachment-scan-draft-attach"></a>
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

<a id="2-component-choreography-validate-svg-stage-video"></a>
## 2. 组件编排（`validate`、`svg`、`stage`、`video`）

对于多视图编排、组件身份过渡、指标标注、固定代码面板，或在不修改原生 HTML 的前提下直接通过 CLI 输出 `.svg`/`.mp4`：

```sh
node bin/archify.mjs story validate <choreography.json> [--repo-root path] [--quality standard|showcase] [--json]
node bin/archify.mjs story svg <choreography.json> <out.svg|stem> [--theme both|light|dark] [--preset name] [--still] [--repo-root path] [--json]
node bin/archify.mjs story stage <choreography.json> <out.html> [--theme light|dark] [--preset name] [--repo-root path] [--json]
node bin/archify.mjs story video <choreography.json> <out.mp4|out.webm> [--format mp4|webm] [--fps 1..120] [--start seconds] [--seconds duration] [--theme light|dark] [--preset name] [--repo-root path] [--json]
```

对于 `story video`，`--fps` 接受从 1 到 120 的整数（默认为 60）。 `--start` 是以秒为单位的非负偏移量（默认0）。 `--seconds` 是正时长（默认到结束）。保持故事中的间隔。例如，`--fps 24 --start 2 --seconds 5` 导出秒2–7。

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

关键能力和护栏：
- **视图和标注**：每个视图接受本机`.json`架构输入、渲染的`.html`或内联`diagram`对象，以及可选的`callouts: { "<nodeId>": { "text": "...", "tone": "accent|added|modified|removed|neutral" } }`。
- **固定参与者**：在`sequence`视图上设置`pinHeaders: true`以将其参与者行保持在图的顶部。聚焦参与者并追踪消息的步骤，然后放大这些消息，而不是框定每条生命线的整个高度。相机将每张参与者卡全部或在框架外进行稳定。专注的参与者仍然必须适应情节宽度。
- **跨视图转换**：`step.transition`从前一个视图平滑地变形共享组件（`id`，可选`targetId`，`label`，`subtitle`）。
- **声明性节拍操作**：省略 `duration` / `at` 自动计时步骤，或提供显式 `duration` + 严格增加的 `at` 时间戳。每个步骤支持`enter`、`connect`、`fade`、`relabel`、`focus`（与`detail`配对时为`center`或`left`）、`trace`（`trace`/`parallel`）， `metrics`（`before -> after`）和`detail`（`path`、`lines`、`highlight`、`selections`）。
- **计时**：自动计时包括编写入口/connection交错和完整轨迹。明确的步骤时长不能与下一步重叠或超过故事。在有意的间隙中，图表保持其姿势，而步骤的标题和代码面板淡出。返回视图使用同一本机层上的单独可见性窗口。
- **结构安全**：静态关系图上的实时`trace`标记（`erd`、`class`、`tree`）需要`allowStructuralTrace`；删除的元素总是拒绝实时转移令牌。在发出 SVG、阶段 HTML、视频或 PowerPoint 之前，会检查引用的 `detail` 路径和行号。每个视图的仓库修订版还绑定其代码摘录，包括作为本机HTML提供的视图。
- **源修订版**：`detail.revision`接受`head`、`base`或完整的40字符提交 SHA。别名使用所属视图的仓库引脚；省略的修订版使用其头销（如果存在）。固定摘录需要 `--repo-root` 并且永远不会退回到工作区文本。未固定的摘录相对于 `--repo-root` 或编舞目录进行阅读。每个已解析的摘录都受到保护，免受输出路径冲突。
- **输出**：`story svg`产生Camo安全的独立双主题`<stem>-light.svg`和`<stem>-dark.svg`（加上`--still`或`stills[]`的`.still.svg`静态关键帧）； `story stage` 生成一个独立的 HTML 播放器，并具有 1080p60 批量 MP4/WebM 导出； `story video`调用无头Chrome直接从CLI发出`.mp4`或`.webm`文件。

Story 调色板遵循首个声明视图的有效 preset，或在单 HTML 桥接模式下遵循原生图表的 preset。代码详情最多接受 20 行源码。当系统偏好减弱动效（reduced motion）时，Stage 会以暂停状态打开，但仍支持拖动进度条、显式播放和视频导出；独立动画 SVG 在该偏好下则展示静态总览。

Stage MP4 仅含视频轨，且需要支持 H.264 的 Chrome；附加式 Story MP4 还包含 AAC 音频轨。可通过 `.mp4` CLI 输出路径、`--format mp4`、Stage MP4 按钮或在附加查看器中调用 `Archify.story.exportVideo({format:'mp4'})` 请求 MP4。不支持的编解码器会报出特定格式的错误。

SVG 发布使用可恢复、不覆盖（no-clobber）的写入方式。如果进程在替换过程中终止，公共文件可能暂时缺失，而此前字节保存在恢复备份中。对于单个文件，请遵循[中断发布处理流程](delivery-contract.md#validate-and-deliver)。

当 `story svg` 在渲染或发布后续 SVG 时捕获错误，会尝试回滚此前写入。如果恢复不完整，命令会保留临时目录中可用的恢复副本。纯文本与 JSON 诊断都会标明每个副本、所请求的输出路径及其解析后的目标路径。重试前请先检查这些路径。

在 Stage 视频导出期间，播放控制会被锁定，并在导出成功、失败或取消后连同读者阅读位置一并恢复。现有的 `story scan|draft|attach` 命令继续独立于编排工作流可用。

<a id="editable-powerpoint"></a>
## 可编辑的 PowerPoint

使用 `story pptx` 离线导出，每个故事镜头或编排步骤一张幻灯片。形状和文本可在 PowerPoint 中编辑。演讲者笔记带有旁白。选择舞台或视频进行连续运动。

```sh
node bin/archify.mjs story pptx <story.json|choreography.json> <output.pptx> [--theme light|dark] [--preset name] [--repo-root path] [--json]
node bin/archify.mjs story pptx <native.html> <brief.json|plan.json> <output.pptx> [--json]
```

对于独立的简报或计划，请在JSON中包含图表事实，或将`story draft`中匹配的`<brief-stem>.source.json`保留在其旁边。提供本地 HTML 可以直接提供这些事实。两种形式都接受相同的主题、预设和仓库选项。通过 `--repo-root` 获取固定代码。 JSON 回执包括幻灯片计数、字节大小和 SHA-256。
