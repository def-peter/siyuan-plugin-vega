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

The build type-checks the project and writes the plugin to `dist/`.
Vega, Vega-Lite and Vega-Embed are bundled locally. SiYuan provides the
plugin API at runtime. Run `pnpm dev` to rebuild on file changes.
