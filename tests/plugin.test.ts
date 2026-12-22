import { expect, it, vi } from "vitest";
import type { App } from "siyuan";
import embed, { type Result } from "vega-embed";
import VegaPlugin from "../src/index";

vi.mock("vega-embed", () => ({ default: vi.fn() }));

function setup() {
  const plugin = new VegaPlugin({
    app: {} as App,
    name: "siyuan-plugin-vega",
    displayName: "Vega Charts",
    i18n: {},
  });
  const mount = { remove: vi.fn() };
  const container = {
    ownerDocument: { createElement: () => mount },
    append: vi.fn(),
  } as unknown as HTMLElement;
  const result = { finalize: vi.fn() } as unknown as Result;
  return { plugin, mount, container, result };
}

it.each([true, false])("releases a chart once (remove block first: %s)", async (removeFirst) => {
  const { plugin, mount, container, result } = setup();
  vi.mocked(embed).mockResolvedValueOnce(result);
  const dispose = await plugin.renderChart(container, "vega-lite", '{"mark":"bar"}');
  expect(embed).toHaveBeenCalledWith(mount, { mark: "bar" }, {
    mode: "vega-lite",
    actions: false,
  });
  expect(dispose).toBeTypeOf("function");
  if (removeFirst) dispose?.();
  plugin.onunload();
  expect(mount.remove).toHaveBeenCalledTimes(1);
  expect(result.finalize).toHaveBeenCalledTimes(1);
});

it("releases a chart that finishes rendering after unload", async () => {
  const { plugin, mount, container, result } = setup();
  vi.mocked(embed).mockResolvedValueOnce(result);
  const rendering = plugin.renderChart(container, "vega", "{}");
  plugin.onunload();
  expect(mount.remove).toHaveBeenCalledOnce();
  await expect(rendering).resolves.toBeUndefined();
  expect(result.finalize).toHaveBeenCalledOnce();
});

it("removes the mount when rendering fails", async () => {
  const { plugin, mount, container } = setup();
  vi.mocked(embed).mockRejectedValueOnce(new Error("Invalid spec"));
  await expect(plugin.renderChart(container, "vega", "{}")).rejects.toThrow("Invalid spec");
  expect(mount.remove).toHaveBeenCalledOnce();
});
