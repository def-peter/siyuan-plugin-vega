import { describe, expect, it } from "vitest";
import { parseChart } from "../src/chart";

describe("parseChart", () => {
  it.each(["vega", "vega-lite"])("recognizes %s blocks", (mode) => {
    expect(parseChart(` ${mode.toUpperCase()} `, '{"width":240}')).toEqual({
      mode,
      spec: { width: 240 },
    });
  });

  it("leaves unrelated code blocks alone", () => {
    expect(parseChart("js", "const a = 1")).toBeUndefined();
  });

  it("reports invalid JSON", () => {
    expect(() => parseChart("vega", "{")).toThrow(SyntaxError);
  });

  it.each(["null", "[]", "42", '"https://example.org/spec.json"'])(
    "rejects a non-object specification %s",
    (source) => {
      expect(() => parseChart("vega-lite", source)).toThrow(TypeError);
    },
  );
});
