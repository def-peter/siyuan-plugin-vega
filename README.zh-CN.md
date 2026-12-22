# Vega for SiYuan · Vega 图表

[English](README.md) · [更新日志](CHANGELOG.md) · [反馈问题](https://github.com/def-peter/siyuan-plugin-vega/issues) · [Vega-Lite 示例库](https://vega.github.io/vega-lite/examples/)

在思源笔记中输入 `/vega`，插入一张可以直接修改的图表。数据和图表设置都保存在普通的 Markdown 代码块里，停用插件后仍能查看和编辑 JSON。

![Vega 图表预览。蓝色和黄色的柱子对比两周的阅读时长，悬停显示当天的分钟数。](preview.png)

## 安装和使用

1. 在思源 **3.9.0 或更高版本**的集市中搜索「Vega 图表」。如果尚未收录，可[下载 package.zip](https://github.com/def-peter/siyuan-plugin-vega/releases/latest/download/package.zip)，通过「集市 → 已下载 → 安装本地包」安装。安装后启用插件。
2. 在正文新起一行，输入 `/vega` 或 `/图表`。第一次使用建议选「插入 Vega-Lite 图表」。已有 [Vega 规范](https://vega.github.io/vega/docs/) 时，选「插入 Vega 图表」。
3. 将光标移出代码块查看图表。点击右上角的铅笔编辑源码，也可以用 Tab 聚焦图表后按回车。移出光标后图表会更新。

## 用自己的数据画图

新建语言为 `vega-lite` 的代码块，粘贴下面的 JSON。修改 `values` 里的分钟数即可更新柱高。将 `bar` 换成 `line` 可以改画折线图。

```json
{
  "width": 420,
  "height": 220,
  "data": {"values": [
    {"日期": "周一", "分钟": 30},
    {"日期": "周二", "分钟": 45},
    {"日期": "周三", "分钟": 25}
  ]},
  "mark": {"type": "bar", "tooltip": true},
  "encoding": {
    "x": {"field": "日期", "type": "ordinal", "sort": null, "axis": {"labelAngle": 0}},
    "y": {"field": "分钟", "type": "quantitative"}
  }
}
```

预览图使用[两周阅读时长示例](https://github.com/def-peter/siyuan-plugin-vega/blob/main/examples/weekly-reading.vl.json)。复制完整 JSON 到 `vega-lite` 代码块即可复现。

## 使用说明

- **交互**　悬停提示、缩放等行为由图表规范定义。插件将双击留给图表自身处理，支持跟随思源切换明暗主题。
- **离线使用**　插件自带渲染引擎。请将数据写入 `data.values`，外部资源加载已禁用。如果渲染时有图层尝试加载外部数据，插件会保留源码并显示错误，避免展示不完整的图表。插件会忽略笔记中的 Vega-Embed 选项。请仅打开可信的图表。
- **排查问题**　如果只看到源码，检查代码块语言和光标位置。渲染失败时，错误信息会显示在源码下方。反馈时请附上思源版本、插件版本和不含敏感数据的最小示例。

## 本地开发

使用 Node.js 24.15.0 及以上的 24.x 版本，或 Node.js 26 及以上版本，搭配 pnpm 12。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

构建时会先检查类型，再将插件输出到 `dist/`，并在仓库根目录生成可供思源本地安装的 `package.zip`。Vega、Vega-Lite 和 Vega-Embed 随插件打包，插件 API 由思源在运行时提供。

开发时可运行 `pnpm dev` 监听文件变化并更新 `dist/`。需要更新安装包时，重新运行 `pnpm build`。

插件通过思源编辑器事件和 DOM 观察器识别普通代码块，使用 Shadow DOM 隔离图表。思源 3.9.0 的 [`customBlockRenders`](https://github.com/siyuan-note/siyuan/blob/v3.9.0/app/src/plugin/customBlockRender.ts#L114-L130) 仅处理专用自定义块。

开发规范见[官方插件示例](https://github.com/siyuan-note/plugin-sample/blob/main/README.zh-CN.md)和[集市说明](https://github.com/siyuan-note/bazaar/blob/main/README.zh-CN.md)。

## 许可证

这是独立开发的社区插件，采用 [MIT 许可证](LICENSE)。安装包中的 `THIRD-PARTY-LICENSES.md` 列出了随插件分发的第三方依赖及其许可。
