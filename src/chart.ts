import { loader } from "vega";
import embed, { type Mode, type VisualizationSpec } from "vega-embed";

export function chartMode(language: string) {
  const mode = language.trim().toLowerCase();
  if (mode === "vega" || mode === "vega-lite") return mode;
}

export function parseChart(
  language: string,
  source: string,
): { mode: Mode; spec: VisualizationSpec } | undefined {
  const mode = chartMode(language);
  if (!mode) return;

  // Vega-Embed interprets a string as a URL. Only accept inline JSON objects.
  const spec: unknown = JSON.parse(source);
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new TypeError("Expected a JSON object for the chart specification.");
  }

  return { mode, spec: spec as VisualizationSpec };
}

function externalResourceError(chinese: boolean) {
  return new Error(chinese
    ? "已禁用外部资源，请将数据写入 data.values。"
    : "External resources are disabled. Use data.values.");
}

function inlineLoader(chinese: boolean) {
  const local = loader();
  const resources: { loader: typeof local; error?: Error } = { loader: local };
  const deny = async () => {
    resources.error ??= externalResourceError(chinese);
    throw resources.error;
  };
  local.sanitize = local.load = local.http = local.file = deny;
  return resources;
}

export const tooltipId = "siyuan-plugin-vega-tooltip";

export async function renderChart(
  target: HTMLElement,
  mode: Mode,
  source: string,
  dark: boolean,
): Promise<{ finalize: () => void }> {
  const { spec } = parseChart(mode, source)!;
  // A note may come from another author. Keep loader and UI settings under plugin control.
  delete spec.usermeta;
  // Keep signal bindings inside the chart. Allow window events needed for dragging.
  spec.config = {
    ...spec.config,
    events: {
      bind: "container",
      globalCursor: false,
      selector: false,
      window: ["mousemove", "mouseup", "touchmove", "touchend", "pointermove", "pointerup"],
    },
  };
  const chinese = target.ownerDocument.documentElement.lang.startsWith("zh");
  for (const dataset of [spec.data].flat()) {
    if (dataset && "url" in dataset) throw externalResourceError(chinese);
  }
  const resources = inlineLoader(chinese);
  const result = await embed(target, spec, {
    mode,
    actions: false,
    ast: true,
    renderer: "svg",
    loader: resources.loader,
    theme: dark ? "dark" : undefined,
    config: { background: "transparent" },
    tooltip: {
      id: tooltipId,
      theme: dark ? "dark" : "light",
      // Render fields as text, including any field named "image".
      formatTooltip(value, escape) {
        if (typeof value !== "object" || !value) return escape(String(value));
        return Object.entries(value).map(([key, item]) =>
          `<b>${escape(key)}</b>  ${escape(String(item))}`
        ).join("<br>");
      },
    },
  });
  // Vega can resolve with a partial view after a nested dataset fails to load.
  if (resources.error) {
    result.finalize();
    throw resources.error;
  }
  return result;
}
