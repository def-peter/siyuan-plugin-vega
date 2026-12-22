import type { Plugin } from "siyuan";

function example(lite: boolean, chinese: boolean) {
  const month = chinese ? "月份" : "Month";
  const sales = chinese ? "销售额" : "Sales";
  const labels = chinese ? ["一月", "二月", "三月"] : ["Jan", "Feb", "Mar"];
  const values = labels.map((label, index) => ({
    [month]: label,
    [sales]: [120, 200, 150][index],
  }));
  const size = { width: 420, height: 220 };
  if (lite) {
    return {
      ...size,
      data: { values },
      mark: { type: "bar", tooltip: true },
      encoding: {
        x: { field: month, type: "ordinal", sort: null, axis: { labelAngle: 0 } },
        y: { field: sales, type: "quantitative" },
      },
    };
  }
  return {
    ...size,
    data: [{ name: "table", values }],
    scales: [
      { name: "x", type: "band", domain: { data: "table", field: month }, range: "width", padding: 0.25 },
      { name: "y", type: "linear", domain: { data: "table", field: sales }, range: "height", zero: true },
    ],
    axes: [
      { orient: "bottom", scale: "x", title: month },
      { orient: "left", scale: "y", title: sales },
    ],
    marks: [{
      type: "rect",
      from: { data: "table" },
      encode: {
        update: {
          x: { scale: "x", field: month },
          width: { scale: "x", band: 1 },
          y: { scale: "y", field: sales },
          y2: { scale: "y", value: 0 },
          tooltip: { signal: "datum" },
        },
      },
    }],
  };
}

export function chartCommands(lang: string): Plugin["protyleSlash"] {
  const chinese = lang.startsWith("zh");
  return ["vega-lite", "vega"].map((mode) => {
    const lite = mode === "vega-lite";
    const name = lite ? "Vega-Lite" : "Vega";
    const label = chinese ? `插入 ${name} 图表` : `Insert ${name} chart`;
    return {
      id: lite ? "insertVegaLite" : "insertVega",
      filter: lite
        ? ["vega", "vega-lite", "vegalite", "图表", "tubiao", "chart", label]
        : ["vega chart", "vega 图表", label],
      html: `<div class="b3-list-item__first"><span class="b3-list-item__text">${label}</span></div>`,
      showInLite: true,
      callback(editor) {
        const { disabled, lute } = editor.protyle;
        if (disabled || !lute) return;
        const source = JSON.stringify(example(lite, chinese), null, 2);
        const markdown = ["```" + mode, source, "```"].join("\n");
        editor.insert(lute.Md2BlockDOM(markdown), true);
      },
    };
  });
}
