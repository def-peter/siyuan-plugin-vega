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

构建时会先检查类型，再将插件输出到 `dist/`，并在仓库根目录生成可供思源本地安装的 `package.zip`。Vega、Vega-Lite 和 Vega-Embed 随插件打包，插件 API 由思源在运行时提供。

开发时可运行 `pnpm dev` 监听文件变化并更新 `dist/`。需要更新安装包时，重新运行 `pnpm build`。

## 编辑器接入

目标是让用户直接使用普通 Markdown 代码块。思源 3.9.0 的 [`customBlockRenders`](https://github.com/siyuan-note/siyuan/blob/v3.9.0/app/src/plugin/customBlockRender.ts#L114-L130) 仅处理 `NodeCustomBlock`，使用该接口需要改写笔记语法。后续接入编辑器时，还需处理代码块内容更新和图表销毁。

开发规范见[官方插件示例](https://github.com/siyuan-note/plugin-sample/blob/main/README.zh-CN.md)和[集市说明](https://github.com/siyuan-note/bazaar/blob/main/README.zh-CN.md)。
