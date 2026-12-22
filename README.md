# Vega for SiYuan

[简体中文](README.zh-CN.md) · [Changelog (中文)](CHANGELOG.md) · [Report an issue](https://github.com/def-peter/siyuan-plugin-vega/issues) · [Vega-Lite gallery](https://vega.github.io/vega-lite/examples/)

Type `/vega` in a SiYuan note to insert an editable chart. The data and chart
settings live in an ordinary Markdown code block. You can still read and edit
the JSON after disabling the plugin.

![Vega Charts in SiYuan comparing reading time across two weeks, with a tooltip showing minutes for Saturday.](preview.png)

## Get started

1. In **SiYuan 3.9.0 or later**, search the marketplace for **Vega Charts**. If the plugin isn't listed yet, [download package.zip](https://github.com/def-peter/siyuan-plugin-vega/releases/latest/download/package.zip) and install it as a local package from the marketplace's downloaded tab. Enable the plugin after installation.
2. Type `/vega` on a new line. Choose **Insert Vega-Lite chart** for a first chart, or **Insert Vega chart** if you have a [Vega specification](https://vega.github.io/vega/docs/).
3. Leave the code block to render the chart. Click the pencil in the upper right or focus the chart with Tab and press Enter to edit the source. Leave the block to see your changes.

## Plot your own data

Paste this JSON into a `vega-lite` code block. Change the minutes in `values` to update the bars, or replace `bar` with `line` to draw a line chart.

```json
{
  "width": 420,
  "height": 220,
  "data": {"values": [
    {"day": "Mon", "minutes": 30},
    {"day": "Tue", "minutes": 45},
    {"day": "Wed", "minutes": 25}
  ]},
  "mark": {"type": "bar", "tooltip": true},
  "encoding": {
    "x": {"field": "day", "type": "ordinal", "sort": null, "axis": {"labelAngle": 0}},
    "y": {"field": "minutes", "type": "quantitative"}
  }
}
```

To reproduce the preview, paste the [two-week reading example](https://github.com/def-peter/siyuan-plugin-vega/blob/main/examples/weekly-reading.vl.json) into a `vega-lite` block.

## Usage notes

- **Interaction** depends on the specification, including tooltips, zoom and double-click gestures. Charts follow SiYuan's light and dark themes.
- **Offline rendering** works with inline data in `data.values`. The plugin bundles the rendering libraries, blocks external resources and ignores Vega-Embed options supplied by notes. If a layer tries to load external data during rendering, the plugin keeps the source visible and shows an error to avoid displaying an incomplete chart. Only open charts you trust.
- **Troubleshooting** starts with checking the block language and moving the caret outside the block. Errors appear below the source. When reporting issues, include your SiYuan and plugin versions and a minimal example without sensitive data.

## Development

Use pnpm 12 with Node.js 24.x (24.15.0 or later in that series) or Node.js 26 and above.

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

## License

This independent community plugin is available under the [MIT License](LICENSE).
The plugin archive includes `THIRD-PARTY-LICENSES.md` for bundled dependencies.
