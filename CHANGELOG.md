# Vega for SiYuan 更新日志

## [0.1.8](https://github.com/def-peter/siyuan-plugin-vega/releases/tag/v0.1.8) · 2026-12-22

首次公开发布。支持在思源笔记中用 `/vega` 插入 Vega-Lite 或 Vega 图表，点击铅笔即可编辑代码块中的 JSON。

- 修复多图层和拼接图表可能缺少部分数据却没有提示的问题。渲染时如果外部数据加载被拦截，插件会保留源码并提示使用 `data.values`。改用内联数据后，移出光标即可恢复预览。
- 调整本地开发所需的 Node.js 版本说明，与测试依赖保持一致。
- 项目采用 [MIT 许可证](LICENSE)。安装包随附项目许可证、第三方依赖许可和本更新日志。

## 本地测试版本 · 2026-12-22

以下版本仅生成了本地安装包。

### [0.1.7](https://github.com/def-peter/siyuan-plugin-vega/commit/79b1b98)

- 恢复鼠标悬停时左上角的 `vega-lite` 或 `vega` 名称。右上角仍保留铅笔和更多菜单。

### [0.1.6](https://github.com/def-peter/siyuan-plugin-vega/commit/f10aff3)

- 双击图表不再打开源码，图表自身可处理双击交互。编辑时请点击铅笔，或聚焦图表后按回车。
- 新增插件图标、集市预览图和[两周阅读时长示例](https://github.com/def-peter/siyuan-plugin-vega/blob/main/examples/weekly-reading.vl.json)，补充中英文使用说明。

### [0.1.5](https://github.com/def-peter/siyuan-plugin-vega/commit/55a8aee)

- 简化图表预览工具栏，仅显示编辑和更多按钮。进入源码后可使用思源原生的复制按钮。

### [0.1.4](https://github.com/def-peter/siyuan-plugin-vega/commit/d19105e)

- 统一编辑、复制和更多按钮的间距、圆角与悬停样式。

### [0.1.3](https://github.com/def-peter/siyuan-plugin-vega/commit/fab2f81)

- 将「编辑源码」改为思源内置的铅笔图标。
- 点击图表或块边缘时清理残留的输入光标，保留已选中的文字。

### [0.1.2](https://github.com/def-peter/siyuan-plugin-vega/commit/da5da78)

- 为工具栏预留空间，避免语言名称遮住图表。
- 新增「编辑源码」入口，修复编辑时预览过早恢复的问题。

### [0.1.1](https://github.com/def-peter/siyuan-plugin-vega/commit/f91894e)

- 支持在正文输入 `/vega` 或 `/图表`，插入可编辑的 Vega-Lite 或 Vega 示例。

### [0.1.0](https://github.com/def-peter/siyuan-plugin-vega/commit/d8df721)

- 自动将 `vega-lite` 和 `vega` 代码块渲染为交互式图表，保留原始 JSON。渲染失败时显示源码和错误提示。
- 支持内联数据离线渲染、悬浮提示和明暗主题切换。移除代码块或停用插件时释放图表资源。
