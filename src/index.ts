import { Plugin } from "siyuan";
import embed, { type Result } from "vega-embed";
import { parseChart } from "./chart";
import "./index.css";

export default class VegaPlugin extends Plugin {
  private readonly charts = new Set<() => void>();

  /** Use a dedicated container and call the returned cleanup when removing it. */
  async renderChart(container: HTMLElement, language: string, source: string) {
    const chart = parseChart(language, source);
    if (!chart) return;

    const mount = container.ownerDocument.createElement("div");
    mount.className = "siyuan-plugin-vega";
    container.append(mount);

    let result: Result | undefined;
    const dispose = () => {
      if (!this.charts.delete(dispose)) return;
      mount.remove();
      result?.finalize();
    };

    this.charts.add(dispose);
    try {
      result = await embed(mount, chart.spec, {
        mode: chart.mode,
        actions: false,
      });
    } catch (error) {
      dispose();
      throw error;
    }

    // The plugin may have unloaded while Vega was loading data.
    if (!this.charts.has(dispose)) {
      result.finalize();
      return;
    }
    return dispose;
  }

  onunload() {
    for (const dispose of this.charts) dispose();
  }
}
