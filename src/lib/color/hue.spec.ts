import { describe, expect, it } from "vitest";
import { hueFromChannels, hueName } from "./hue";

describe("hueFromChannels", () => {
  it("computes the hue of chromatic colors", () => {
    expect(hueFromChannels(1, 0, 0)).toBe(0);
    expect(hueFromChannels(0, 1, 0)).toBe(120);
    expect(hueFromChannels(0, 0, 1)).toBe(240);
    expect(hueFromChannels(1, 0, 1)).toBe(300);
  });

  it("returns null for achromatic colors", () => {
    expect(hueFromChannels(0.5, 0.5, 0.5)).toBeNull();
    expect(hueFromChannels(0, 0, 0)).toBeNull();
  });
});

describe("hueName", () => {
  it.each([
    [0, "red"],
    [30, "orange"],
    [60, "yellow"],
    [120, "green"],
    [180, "cyan"],
    [220, "blue"],
    [270, "purple"],
    [320, "magenta"],
  ])("names hue %d as %s", (hue, name) => {
    expect(hueName(hue)).toBe(name);
  });

  it("treats lower bounds as inclusive", () => {
    expect(hueName(15)).toBe("orange");
    expect(hueName(255)).toBe("purple");
    expect(hueName(345)).toBe("red");
  });

  it("wraps 360 and out-of-range hues", () => {
    expect(hueName(360)).toBe("red");
    expect(hueName(-90)).toBe("purple");
    expect(hueName(480)).toBe("green");
  });
});
