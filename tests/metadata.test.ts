import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import manifest from "../plugin.json";
import pkg from "../package.json";

it("keeps the SiYuan manifest and package identity in sync", () => {
  expect(manifest.name).toBe(pkg.name);
  expect(manifest.version).toBe(pkg.version);
  expect(manifest.author).toBe(pkg.author);
  expect(manifest.url).toBe(pkg.homepage);
  for (const file of Object.values(manifest.readme)) {
    expect(readFileSync(file, "utf8")).toContain(`(${manifest.preview})`);
  }
});

it.each([
  [manifest.icon, 160, 160, 64],
  [manifest.preview, 1024, 768, 512],
] as const)("checks the marketplace image %s", (file, width, height, maxKiB) => {
  const png = readFileSync(file);
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.readUInt32BE(16)).toBe(width);
  expect(png.readUInt32BE(20)).toBe(height);
  expect(png.length).toBeLessThanOrEqual(maxKiB * 1024);
});
