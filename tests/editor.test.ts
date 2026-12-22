// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { App, Protyle } from "siyuan";
import { editors } from "./siyuan";

// jsdom has no canvas. Vega falls back to its SVG text measurement estimates.
vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
const { default: VegaPlugin } = await import("../src/index");
const lite = JSON.stringify({
  data: { values: [{ x: "A", y: 1 }, { x: "B", y: 3 }] },
  mark: { type: "bar", tooltip: true },
  encoding: { x: { field: "x", type: "nominal" }, y: { field: "y", type: "quantitative" } },
});
const vega = JSON.stringify({
  width: 100, height: 60,
  marks: [{ type: "text", encode: { enter: { text: { value: "Hello" } } } }],
});
const root = document.createElement("div");
root.className = "protyle-wysiwyg";
const protyle = { wysiwyg: { element: root } };
let plugin: InstanceType<typeof VegaPlugin>;
const host = () => root.querySelector<HTMLElement>(".siyuan-plugin-vega");
const svg = () => host()?.shadowRoot?.querySelector("svg");

function addBlock(source = lite, language = "vega-lite") {
  const block = document.createElement("div");
  block.className = "code-block";
  block.dataset.type = "NodeCodeBlock";
  block.innerHTML = `
    <div class="protyle-action"><span class="protyle-action__language"></span></div>
    <div class="hljs"><div contenteditable="false">1</div><div contenteditable="true"></div></div>
    <div class="protyle-attr"></div>`;
  block.querySelector(".protyle-action__language")!.textContent = language;
  const code = block.querySelector<HTMLElement>(".hljs > :last-child")!;
  code.textContent = source;
  root.append(block);
  return { block, code };
}

beforeEach(() => {
  document.documentElement.lang = "zh-CN";
  document.body.append(root);
  plugin = new VegaPlugin({
    app: {} as App, name: "siyuan-plugin-vega", displayName: "Vega Charts", i18n: {},
  });
  plugin.onload();
});

afterEach(() => {
  plugin.onunload();
  vi.restoreAllMocks();
  root.removeAttribute("contenteditable");
  root.removeAttribute("data-readonly");
  root.replaceChildren();
  root.remove();
  editors.length = 0;
  delete document.documentElement.dataset.themeMode;
  document.documentElement.removeAttribute("lang");
});

it.each(["vega-lite", "vega"])("inserts a renderable %s block through the slash menu", async (mode) => {
  const matches = plugin.protyleSlash.filter((command) =>
    command.filter.some((term) => term.includes("vega")));
  expect(matches).toHaveLength(2);
  expect(matches[0].filter).toContain("图表");
  const command = matches[mode === "vega-lite" ? 0 : 1];
  expect(command.html).toContain(mode === "vega-lite" ? "插入 Vega-Lite 图表" : "插入 Vega 图表");
  const Md2BlockDOM = vi.fn((markdown: string) => markdown);
  const insert = vi.fn();
  const editor = { protyle: { lute: { Md2BlockDOM } }, insert } as unknown as Protyle;
  command.callback(editor, root);
  expect(Md2BlockDOM).toHaveBeenCalledOnce();
  const [markdown] = Md2BlockDOM.mock.calls[0];
  expect(insert).toHaveBeenCalledWith(markdown, true);
  const lines = markdown.split("\n");
  expect(lines.shift()).toBe("```" + mode);
  expect(lines.pop()).toBe("```");
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  addBlock(lines.join("\n"), mode);
  await vi.waitFor(() => expect(host()?.dataset.ready, host()?.shadowRoot?.textContent).toBe("true"));
  expect(svg()?.querySelectorAll(".mark-rect path")).toHaveLength(3);
  expect(svg()?.textContent).toContain("一月");
  plugin.onunload();
  expect(plugin.protyleSlash).toEqual([]);
});

it("does not insert slash examples in read-only editors", () => {
  const insert = vi.fn();
  const editor = { protyle: { disabled: true, lute: {} }, insert } as unknown as Protyle;
  for (const command of plugin.protyleSlash) command.callback(editor, root);
  expect(insert).not.toHaveBeenCalled();
});

it("renders real Vega-Lite bars, keeps source intact and restores it on unload", async () => {
  const { block } = addBlock();
  const original = block.innerHTML;
  editors.push({ protyle });
  plugin.onLayoutReady();
  await vi.waitFor(() => expect(host()?.dataset.ready, host()?.shadowRoot?.textContent).toBe("true"));
  expect(svg()?.querySelectorAll(".mark-rect path")).toHaveLength(2);
  const bar = svg()!.querySelector(".mark-rect path")!;
  bar.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 12, clientY: 10 }));
  await vi.waitFor(() => expect(document.querySelector("#siyuan-plugin-vega-tooltip")?.textContent).toContain("A"));
  expect(block.querySelector(".hljs > :last-child")!.textContent).toBe(lite);
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  expect(root.querySelectorAll(".siyuan-plugin-vega")).toHaveLength(1);
  plugin.onunload();
  expect(block.innerHTML).toBe(original);
  expect(document.querySelector("#siyuan-plugin-vega-tooltip")).toBeNull();
});

it("cleans up late and current chart results exactly once", async () => {
  const charts = await import("../src/chart");
  const late = vi.fn();
  const active = vi.fn();
  vi.spyOn(charts, "renderChart")
    .mockResolvedValueOnce({ finalize: late })
    .mockResolvedValueOnce({ finalize: active });
  addBlock();
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  plugin.eventBus.emit("destroy-protyle", { protyle });
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  await vi.waitFor(() => expect(host()?.dataset.ready).toBe("true"));
  expect(late).toHaveBeenCalledTimes(1);
  expect(active).not.toHaveBeenCalled();
  plugin.onunload();
  expect(active).toHaveBeenCalledTimes(1);
});

it("replaces empty hosts restored by undo and protects read-only source", async () => {
  const { block, code } = addBlock();
  code.setAttribute("contenteditable", "false");
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  block.replaceWith(block.cloneNode(true));
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  expect(root.querySelectorAll(".siyuan-plugin-vega")).toHaveLength(1);
  host()!.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  expect(svg()).toBeTruthy();
});

it("handles lazy loading, theme changes, language changes and editor destruction", async () => {
  plugin.eventBus.emit("loaded-protyle-dynamic", { protyle });
  const { block } = addBlock(vega, "vega");
  await vi.waitFor(() => expect(svg()?.textContent).toContain("Hello"));
  const light = host();
  document.documentElement.dataset.themeMode = "dark";
  await vi.waitFor(() => expect(host()).not.toBe(light));
  await vi.waitFor(() => expect(svg()?.textContent).toContain("Hello"));
  block.querySelector(".protyle-action__language")!.textContent = "json";
  await vi.waitFor(() => expect(host()).toBeNull());
  addBlock();
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  plugin.eventBus.emit("destroy-protyle", { protyle });
  expect(host()).toBeNull();
});

it("leaves double-click to the chart without opening the source", async () => {
  addBlock();
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  const original = host()!;
  const bar = svg()!.querySelector(".mark-rect path")!;
  const chartHandler = vi.fn();
  bar.addEventListener("dblclick", chartHandler);
  bar.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
  expect(chartHandler).toHaveBeenCalledOnce();
  expect(host()).toBe(original);
  original.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  expect(host()).toBe(original);
  expect(original.getAttribute("aria-label")).not.toMatch(/双击|double.click/i);
});

it("shows the native editor on Enter and renders again on blur", async () => {
  const { code } = addBlock();
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  host()!.focus();
  host()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  expect(document.activeElement).toBe(code);
  code.textContent = "{";
  await Promise.resolve();
  expect(host()).toBeNull();
  code.blur();
  await vi.waitFor(() => expect(host()?.dataset.error).toBe("true"));
  expect(host()?.dataset.ready).toBeUndefined();
  code.textContent = lite;
  await vi.waitFor(() => expect(svg()).toBeTruthy());
});

it("keeps the source visible when Chromium focuses the editing root instead of the code", async () => {
  root.setAttribute("contenteditable", "true");
  const { code } = addBlock();
  const next = document.createElement("div");
  root.append(next);
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  root.focus();
  vi.spyOn(code, "focus").mockImplementation(() => root.focus());
  root.querySelector<HTMLButtonElement>(".siyuan-plugin-vega-edit")!.click();
  expect(document.activeElement).toBe(root);
  expect(code.contains(document.getSelection()!.anchorNode)).toBe(true);
  await Promise.resolve();
  expect(host()).toBeNull();
  document.getSelection()!.collapse(next, 0);
  document.dispatchEvent(new Event("selectionchange"));
  await vi.waitFor(() => expect(svg()).toBeTruthy());
});

it("prevents native caret placement on a bar without swallowing Vega events or form focus", async () => {
  addBlock();
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  const bar = svg()!.querySelector(".mark-rect path")!;
  const listener = vi.fn();
  bar.addEventListener("mousedown", listener);
  const down = () => new MouseEvent("mousedown", { bubbles: true, composed: true, cancelable: true });
  expect(bar.dispatchEvent(down())).toBe(false);
  expect(listener).toHaveBeenCalledOnce();
  const input = document.createElement("input");
  host()!.shadowRoot!.append(input);
  expect(input.dispatchEvent(down())).toBe(true);
});

it("provides an edit action only for writable charts and removes it on entering source", async () => {
  const { block, code } = addBlock();
  const action = () => block.querySelector<HTMLButtonElement>('.protyle-action button[aria-label="编辑源码"]');
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  expect(action()).toBeTruthy();
  expect(action()!.querySelector("svg use")?.getAttribute("href")).toBe("#iconEdit");
  expect(action()!.classList.contains("ariaLabel")).toBe(true);
  action()!.click();
  expect(document.activeElement).toBe(code);
  expect(action()).toBeNull();
  code.blur();
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  root.dataset.readonly = "true";
  await Promise.resolve();
  expect(action()).toBeNull();
  host()!.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  expect(svg()).toBeTruthy();
});

it("clears a stale collapsed caret on chart clicks, including the block padding", async () => {
  root.setAttribute("contenteditable", "true");
  const { block } = addBlock();
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  root.focus();
  const selection = document.getSelection()!;
  for (const target of [svg()!, host()!, block]) {
    selection.collapse(block, 2);
    const event = new MouseEvent("mousedown", { bubbles: true, composed: true, cancelable: true });
    expect(target.dispatchEvent(event)).toBe(false);
    expect(selection.rangeCount).toBe(0);
    // The editor may restore a boundary selection between mouse down and click.
    selection.collapse(root, 0);
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(selection.rangeCount).toBe(0);
  }
  const paragraph = document.createElement("p");
  root.append(paragraph);
  selection.collapse(paragraph, 0);
  host()!.click();
  expect(selection.anchorNode).toBe(paragraph);
  selection.selectAllChildren(block);
  host()!.click();
  expect(selection.isCollapsed).toBe(false);
  plugin.onunload();
  const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
  expect(block.dispatchEvent(down)).toBe(true);
});

it("does not open hidden source when SiYuan selects the whole chart block", async () => {
  root.setAttribute("contenteditable", "true");
  const { block, code } = addBlock();
  plugin.eventBus.emit("switch-protyle", { protyle });
  await vi.waitFor(() => expect(svg()).toBeTruthy());
  root.focus();
  block.classList.add("protyle-wysiwyg--select");
  document.getSelection()!.collapse(code, 0);
  document.dispatchEvent(new Event("selectionchange"));
  expect(svg()).toBeTruthy();
});

it("ignores other languages and refuses external chart data", async () => {
  addBlock(lite, "json");
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  expect(host()).toBeNull();
  const { block } = addBlock('{"data":{"url":"https://example.org/data"},"mark":"bar"}');
  await vi.waitFor(() => expect(host()?.shadowRoot?.textContent).toContain("data.values"));
  block.remove();
  await vi.waitFor(() => expect(block.querySelector(".siyuan-plugin-vega")).toBeNull());
});

it.each(["external only", "mixed"])("rejects an incomplete layered preview (%s) and recovers after editing", async (kind) => {
  const inline = { data: { values: [{ x: 1 }, { x: 2 }] }, mark: "bar" };
  const points = { data: { url: "https://example.invalid/points.csv" }, mark: "point" };
  const encoding = { x: { field: "x", type: "quantitative" } };
  const source = JSON.stringify({ encoding, layer: kind === "mixed" ? [inline, points] : [points] });
  const { block, code } = addBlock(source);
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  await vi.waitFor(() => expect(host()?.dataset.error).toBe("true"));
  expect(host()?.dataset.ready).toBeUndefined();
  expect(host()?.shadowRoot?.textContent).toContain("data.values");
  expect(code.textContent).toBe(source);
  expect(svg()).toBeNull();
  expect(block.querySelector(".siyuan-plugin-vega-edit")).toBeNull();

  code.textContent = JSON.stringify({ encoding, layer: [inline, { mark: "point", data: inline.data }] });
  await vi.waitFor(() => expect(host()?.dataset.ready).toBe("true"));
  expect(svg()?.querySelectorAll(".role-mark path")).toHaveLength(4);
});

it("keeps ordinary url fields in inline rows and isolates simultaneous renders", async () => {
  document.documentElement.lang = "en";
  const { block } = addBlock(JSON.stringify({
    data: { values: [{ url: "A" }, { url: "B" }] },
    mark: "bar",
    encoding: { x: { field: "url", type: "nominal" } },
  }));
  const other = addBlock(JSON.stringify({
    hconcat: [{ data: { url: "https://example.invalid/data.csv" }, mark: "point" }],
  }));
  plugin.eventBus.emit("loaded-protyle-static", { protyle });
  await vi.waitFor(() => expect(other.block.querySelector("[data-error]")).toBeTruthy());
  expect(other.block.querySelector("[data-error]")?.shadowRoot?.textContent).toContain("External resources");
  await vi.waitFor(() => expect(block.querySelector("[data-ready]")).toBeTruthy());
  expect(svg()?.querySelectorAll(".mark-rect path")).toHaveLength(2);
});
