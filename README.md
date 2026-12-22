# Vega for SiYuan

[简体中文](README.zh-CN.md)

A SiYuan plugin in development for rendering interactive charts from
`vega-lite` and `vega` code blocks.

The scaffold includes a JSON parser and a Vega-Embed rendering method.
The editor does not yet detect or render blocks automatically.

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

The target is ordinary fenced code blocks. In SiYuan 3.9.0,
[`customBlockRenders`](https://github.com/siyuan-note/siyuan/blob/v3.9.0/app/src/plugin/customBlockRender.ts#L114-L130)
only handles `NodeCustomBlock` elements. Registering a renderer there would
require different Markdown syntax. The editor integration still needs to
handle code block updates and release chart resources when blocks disappear.

See the [official plugin sample](https://github.com/siyuan-note/plugin-sample)
and [marketplace guidelines](https://github.com/siyuan-note/bazaar).
