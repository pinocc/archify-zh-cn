# 交互查看器运行时参考（Viewer Runtime）

仅在用户询问面向读者的能力时阅读本文档。常规生成无需实现或重新说明这些功能；它们已经内置在生成的 HTML 中。

## 节点解释与导航

Architecture、Workflow、Sequence、Dataflow 与 Lifecycle 节点可以携带可选的纯文本 `explanation`（1–1200 个字符）。聚焦后的语义通行证提供 Explain，正文不会进入规范 SVG 或视觉导出。现有标签、sublabel 与来源已足够时请省略该字段。

### 跨图导航（总览 → 模块 → 详情，跨 HTML 产物）

- 只有 `architecture`、`workflow`、`sequence`、`dataflow` 和 `lifecycle` 支持节点 `href` 与 `drilldowns`，其中 `drilldownTarget.diagram_type` 可接受全部十种原生图表类型。
- 目标只能是同目录下的 `filename.html`，可带 `?` 或 `#`，不允许 `../`、`/` 或 scheme。
- 节点 `href` 是单条列表的简写（label 默认取节点标签）；两者同时存在时以 `drilldowns` 为准。
- 只有一个子项时使用原生 SVG `<a>` 与角标，点击跟随链接，Alt-click 聚焦 Passport。
- 有多个子项时 Passport 列出全部目标，点击聚焦，Ctrl+click 或双击打开第一项。
- 十种原生图表类型都支持子图的 `meta.parentHref`。存在 `parentHref` 或 URL `?from=` 时，页眉显示返回控件。
- 示例：同级图 `examples/drilldown-platform.architecture.json` ↔ `examples/drilldown-integrations.architecture.json`；多子项总览图 `examples/drilldown-overview.architecture.json`。

## 探索功能

- 图表指南（Diagram Guide）列出当前操作与快捷键。可通过指南按钮或 `?` 打开；它绝不会自动弹出。
- 阅读深度（Reading Depth）在默认 100% 缩放下处于 READ 级别，在 175% 时展示 FULL 完整细节，仅在低于 100% 时回退为 MAP。聚焦、路由与语义交互在任意缩放比例下都会显示其精确事实。
- 语义透镜（Semantic Lens）在不改变已编写几何布局的前提下，汇总所选的节点/关系类型。
- 意图追踪（Intent Trace）在正式聚焦前预览精细指针或键盘目标。
- 节点查找器（Node Finder）支持按标签与稳定 ID 搜索。
- 语义通行证（Semantic Passport）在聚焦时打开，显示已编写的上游/下游事实，支持可复制的深层链接，提供显式关闭操作，在真正的外部点击与 Escape 键时关闭，且绝不会进入规范导出（canonical export）。
- 对有源码支撑的节点，可访问标签会包含来源数量。聚焦节点后可在 Passport 中读取经核验的路径与固定行号范围，不需要在画布上增加徽章。
- 语义雷达（Semantic Radar）镜像当前可见视口与已编写图谱，而不会成为第二个事实来源。
- 直接关系固定（Direct Relationship Pin）使某条唯一的已编译关系可交互操作，同时保留已编写的线条与稳定的关系标识。当源/目标/标签/ID 元数据冲突时，它必须快速失败（fail closed）。
- 路径探测（Route Probe）仅沿着已编写的有向关系解析恰好两个端点之间的路径。它绝不会依据几何位置推断路径。

## 嵌入阅读地址

在不透明的 `srcdoc` frame 中展示原生阅读器的宿主，可在该阅读器的 `html` 元素上设置 `data-reading-link-template`。请提供一个绝对 HTTP、HTTPS 或 file URL，且必须恰好包含一个 `{state}` 占位符，例如 `https://example.test/architecture#page=mechanism&reader={state}`。原生的聚焦（Focus）、关系（Relationship）、可达性（Reach）、路径（Route）与透镜（Lens）复制操作会将占位符替换为百分号编码的不透明查询状态。宿主保留自身页面身份，并将该值还原为原生 frame 的 hash；它绝不会解析或重建查询。

未配置该属性时保留独立链接行为。无效、含凭据或不受支持的 URL 模板会使复制失败，且不会访问剪贴板。该扩展点仅变更复制出的地址，不改变查询解析、历史记录、权限、嵌入隔离或已编写几何布局，也不会增加任何网络或存储表面。

<a id="presets-and-direct-edit"></a>
## 预设与直接编辑

按 **S** 在八种视觉预设间循环。前四种是 `classic`（默认）、`signal-flow`、`blueprint` 与 `editorial`，四种手绘或插画选项是 `sketch`、`pastel`、`playbook` 与 `notebook`。使用 `meta.visual_preset` 设置初始选项。Architecture、Workflow、Sequence、Dataflow 与 Lifecycle 还支持 49 个可见语义图标（另有 `none`），与预设和品牌标识相互独立。

在独立 Viewer 中选择 **Edit** 或按 **Shift+E** 进入可选的离线 Direct Edit。可调整标签与样式，也可拖动并对齐节点。Sequence、Timeline 与 Waterfall 的位置保持锁定。编辑默认关闭，嵌入帧、对比帧和打印模式不可用。

保存独立 HTML 时，先点**「保存」（Save）**或按 `Ctrl+S`（macOS 用 `⌘+S`），再点**「完成」（Done）**。在 `archify preview` 中，「保存」会直接写回预览文件。单独打开 HTML 时，支持直接写入文件的浏览器会让你选择保存位置，之后可写回所选文件。其他浏览器会下载编辑后的 `.html` 文件。保存只影响 HTML，图表的类型化源文件仍需单独维护。

「完成」会退出编辑并保留当前页面的修改。若只点「完成」，本次修改不会写入磁盘，重新打开文件时仍以文件中已有的保存内容为准。浏览器允许写入 `localStorage` 时，再次进入「编辑」（Edit）可恢复本地草稿。「重置」（Reset）会清除当前修改、编辑历史和草稿。

## 动效与演示

如需包含镜头构图、说明文字、字幕与同步音频的旁白式演练，请使用[引导式演示编写指南（Story authoring）](story-authoring.md)。`story attach` 命令会将引导式演示（Story）添加到原生动效控件中，并将 Story 视频添加到导出菜单。播放器在首次使用时按需加载，并遵循现有的预设与主题控件。播放时会提前调度两段短音频缓冲，而不是一次性合成整条时间线。超大视频导出会在渲染前被拒绝。如有需要，可使用 `Archify.story.exportVideo({start, seconds})` 导出更短的时间片段。

每张渲染后的图表默认都启用由读者控制的 Live/Still 动效。在 Live 模式下，每条边都会在同一共享周期内运行一段轻量光效：一颗彗星（含辉光、光环、尾迹与头部，且每条边上还有更暗的回波）向下游级联流动，留下柔和尾波，并在目标节点上激起涟漪；节点则入场一次，随后在同一周期内按已编写的步骤错峰微光闪烁。相位遵循已编写的步骤顺序（源节点秩序，在时序图中按时间先后）；流光承载在独立的交互查看器（Viewer）叠加层上，原始线型与箭头保持完好无损。紧凑边会获得更大更亮的彗星；回波则保持更暗。若无已保存的偏好设置，新页面默认以 Still 启动。选择 Live 会启动连续流光并保存该偏好；选择 Still 会停止流光并清除已保存的 Live 偏好。已保存的 Still 偏好会继续保持 Still。语义探索会临时接管动效预算，并在该操作释放后恢复连续流光。不含连线的图表仅保留有界的节点入场动效，而不会虚构流动效果。请省略 `meta.animation`；历史值 `"trace"` 与 `"none"` 仍作为输入兼容值被接受，但不会改变该默认行为。减弱动态效果（Reduced motion）、页面隐藏、打印与规范导出都会保留完整的静态语义。演示舞台（Presentation Stage）仅改变查看器界面与构图，绝不会改变已编写几何布局。这并非移动端产品功能；窄视口布局仅提供容器收纳适配。

## 规范导出

使用 **Export → Excalidraw** 导出离线、可编辑的 `.excalidraw` 场景，其中包含当前主题和预设中的形状、已布线箭头与绑定文本。CLI 也接受 `export-excalidraw <type> <input.json> <output.excalidraw>` 或 `export-excalidraw <artifact.html> <output.excalidraw>`。未保存的页面编辑请使用 Viewer。可编辑 PowerPoint 请参阅 [Story](story-authoring.md#editable-powerpoint)。

导出菜单也可复制/下载完整图表 PNG、下载 JPEG/WebP、下载双主题 SVG，以及录制启用轨迹的 WebM。交互查看器（Viewer）状态——指南、透镜、查找器、聚焦、镜头、雷达、演示、动效接管以及临时叠加层——都必须从规范导出中移除。

打开、关闭或完成导出会保留当前的 Focus/Reach 选择，以便继续探索。由导出触发的下载激活不算作外部关闭操作；真正的外部点击与 Escape 键仍保留既有行为。完整图表 PNG/SVG 导出仍包含完整的规范图表，而 Reach Share Card（可达性分享卡）用于传达当前激活的已编写闭包。

### Route Share Card（路径分享卡）

在真实的有向路径探测（Route Probe）解析出结果后，读者可以使用 **Export → Route Share Card**。它复用精确的有序路径快照与共享的分享卡（Share Card）扩展点：`format=share-card`、`variant=route`。隔离克隆仅允许使用静态 `data-share-route-*` 装饰属性。它仅支持下载，对于过期、不可达或冲突的路径会快速失败（fail closed），且绝不会成为规范产物。

### Reach Share Card（可达性分享卡）

在非空的已编写可达性查询返回结果后，读者可以使用 **Export → Reach Share Card**。它直接消费已解析出的上游/下游节点与边集合，而不会重新执行遍历：`format=share-card`、`variant=reach`。隔离克隆仅允许使用静态 `data-share-reach-*` 装饰属性。它仅支持下载。请将其称为已编写的可达性（authored reachability）——而不是影响面、爆炸半径、破坏范围或运行时因果关系。

## 真实性边界

交互查看器（Viewer）导出内容仅属于沟通资产。它们不能替代经过校验的 HTML、确定性交付回执或真实的视觉审查。不要为这些仅面向查看器的能力添加托管服务、额外存储表面、依赖项、Schema 分支或移动端产品表面。
