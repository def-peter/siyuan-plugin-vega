import type { Mode, VisualizationSpec } from "vega-embed";

export function parseChart(
  language: string,
  source: string,
): { mode: Mode; spec: VisualizationSpec } | undefined {
  const mode = language.trim().toLowerCase();
  if (mode !== "vega" && mode !== "vega-lite") return;

  // Vega-Embed interprets a string as a URL. Only accept inline JSON objects.
  const spec: unknown = JSON.parse(source);
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new TypeError("Expected a JSON object for the chart specification.");
  }

  return { mode, spec: spec as VisualizationSpec };
}
