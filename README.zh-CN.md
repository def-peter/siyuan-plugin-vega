# Vega for SiYuan · Vega 图表

[English](README.md)

这是一个开发中的思源笔记插件，目标是把 `vega-lite` 和 `vega` 代码块渲染为交互式图表。

目前已提供 JSON 解析和 Vega-Embed 渲染方法，尚未接入思源编辑器，打开笔记时还不会自动显示图表。

## 本地开发

使用 Node.js 24 或更高版本和 pnpm 12。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

构建时会先检查类型，再把插件输出到 `dist/`。Vega、Vega-Lite 和 Vega-Embed 随插件打包，插件 API 由思源在运行时提供。开发时可运行 `pnpm dev` 监听文件变化并重新构建。
