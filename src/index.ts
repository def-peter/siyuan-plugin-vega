import { Plugin } from "siyuan";
import embed from "vega-embed";
import { parseChart } from "./chart";

export default class VegaPlugin extends Plugin {
  /** The caller owns the container and must call result.finalize() on removal. */
  async renderChart(container: HTMLElement, language: string, source: string) {
    const chart = parseChart(language, source);
    if (!chart) return;

    return embed(container, chart.spec, {
      mode: chart.mode,
      actions: false,
    });
  }
}
