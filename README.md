# Vega for SiYuan

[简体中文](README.zh-CN.md)

Render interactive charts from ordinary `vega-lite` and `vega` code blocks in
the SiYuan editor. Disabling the plugin leaves the original JSON intact.

## Try it

In a SiYuan 3.9.0+ test workspace, install the built `package.zip` from
the marketplace's downloaded tab and enable Vega Charts. On a new line,
type `/vega` and select **Insert Vega-Lite chart** or **Insert Vega chart**.
Leave the block to see the example bar chart. Hover over it and click
the pencil icon (**Edit source**) in the upper right to change the data.

You can also create a `vega-lite` code block manually and paste this JSON.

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

Hover for values. Double-click the chart or focus it and press Enter to
edit its source. Leave the block to render again. Errors appear below the
editable source. Charts follow SiYuan's light and dark themes.

Use the `vega` language for Vega specifications. Use inline data from trusted
sources. External resource loading and note-supplied Vega-Embed options are
disabled.

## Development

Use Node.js 24 or later and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

The build type-checks the project, writes the plugin to `dist/` and creates
`package.zip` at the repository root for local installation in SiYuan.
Vega, Vega-Lite and Vega-Embed are bundled locally. SiYuan provides the
plugin API at runtime. Run `pnpm dev` to update `dist/` on file changes.
Run `pnpm build` again to refresh the archive.

## Editor integration

The plugin observes ordinary code blocks using SiYuan editor events and
DOM mutations. Each chart lives in a shadow root. In SiYuan 3.9.0,
[`customBlockRenders`](https://github.com/siyuan-note/siyuan/blob/v3.9.0/app/src/plugin/customBlockRender.ts#L114-L130)
only handles `NodeCustomBlock` elements with different Markdown syntax.

See the [official plugin sample](https://github.com/siyuan-note/plugin-sample)
and [marketplace guidelines](https://github.com/siyuan-note/bazaar).
