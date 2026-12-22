# Vega for SiYuan · Vega 图表

[English](README.md)

在思源笔记的编辑器中，将普通的 `vega-lite` 和 `vega` 代码块自动渲染为交互式图表。插件保留原始 JSON，停用后仍可查看和编辑代码。

## 试用

1. 在思源 3.9.0 或更高版本的测试工作空间中，打开「集市 → 已下载 → 安装本地包」，选择构建生成的 `package.zip`，启用「Vega 图表」。
2. 新建代码块，语言设为 `vega-lite`，粘贴下面的 JSON，再将光标移出代码块。

```json
{
  "data": {"values": [{"day": "Mon", "count": 12}, {"day": "Tue", "count": 19}]},
  "mark": {"type": "bar", "tooltip": true},
  "encoding": {
    "x": {"field": "day", "type": "ordinal", "sort": null},
    "y": {"field": "count", "type": "quantitative"}
  }
}
```

悬停查看数值。双击图表或聚焦后按回车可编辑源码，移出光标后重新渲染。渲染失败时源码保持可见，错误信息显示在下方。图表会随思源明暗主题切换。

使用 `vega` 语言时请填写 Vega 规范。首版使用内联数据，禁用外部资源加载，不读取笔记中的 Vega-Embed 选项。仅打开可信来源的图表。当前已通过模拟编辑器测试，尚未在思源客户端验证。

## 本地开发

使用 Node.js 24 或更高版本和 pnpm 12。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

构建时会先检查类型，再将插件输出到 `dist/`，并在仓库根目录生成可供思源本地安装的 `package.zip`。Vega、Vega-Lite 和 Vega-Embed 随插件打包，插件 API 由思源在运行时提供。

开发时可运行 `pnpm dev` 监听文件变化并更新 `dist/`。需要更新安装包时，重新运行 `pnpm build`。

插件通过思源编辑器事件和 DOM 观察器识别普通代码块，使用 Shadow DOM 隔离图表。思源 3.9.0 的 [`customBlockRenders`](https://github.com/siyuan-note/siyuan/blob/v3.9.0/app/src/plugin/customBlockRender.ts#L114-L130) 仅处理专用自定义块。

开发规范见[官方插件示例](https://github.com/siyuan-note/plugin-sample/blob/main/README.zh-CN.md)和[集市说明](https://github.com/siyuan-note/bazaar/blob/main/README.zh-CN.md)。
