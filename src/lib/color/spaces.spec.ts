import { describe, expect, it } from "vitest";
import { hexToRgb, rgbToHex } from "./conversions";
import {
  channelIndex,
  clampChannelValue,
  constantChannel,
  defaultAxes,
  fractionToValue,
  getChannel,
  getSpace,
  resolveAxes,
  valueToFraction,
} from "./spaces";
import type { SpaceId } from "./types";

const samples = ["#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#123456", "#c87840"];

describe("space registry", () => {
  it("exposes rgb, hsl, and hsb channel layouts", () => {
    expect(getSpace("rgb").channels.map((channel) => channel.id)).toEqual(["red", "green", "blue"]);
    expect(getSpace("hsl").channels.map((channel) => channel.id)).toEqual([
      "hue",
      "saturation",
      "lightness",
    ]);
    expect(getSpace("hsb").channels.map((channel) => channel.id)).toEqual([
      "hue",
      "saturation",
      "brightness",
    ]);
  });

  it("round-trips colors through every space", () => {
    const spaces: SpaceId[] = ["rgb", "hsl", "hsb"];

    for (const id of spaces) {
      const space = getSpace(id);

      for (const hex of samples) {
        const rgb = hexToRgb(hex);
        expect(rgbToHex(space.toRgb(space.fromRgb(rgb)))).toBe(hex);
      }
    }
  });
});

describe("channel helpers", () => {
  it("finds channel indices and reports missing channels", () => {
    const hsl = getSpace("hsl");
    expect(channelIndex(hsl, "lightness")).toBe(2);
    expect(channelIndex(hsl, "red")).toBe(-1);
  });

  it("returns the constant channel not used by the axes", () => {
    expect(constantChannel(getSpace("hsl"), "saturation", "lightness").id).toBe("hue");
    expect(constantChannel(getSpace("hsb"), "hue", "brightness").id).toBe("saturation");
  });

  it("returns channel metadata", () => {
    expect(getChannel(getSpace("hsl"), "hue")).toMatchObject({ min: 0, max: 360, cyclic: true });
  });

  it("resolves valid axes and falls back to defaults", () => {
    const hsl = getSpace("hsl");
    expect(resolveAxes(hsl, "hue", "lightness")).toEqual({ x: "hue", y: "lightness" });
    expect(resolveAxes(hsl, "hue", "hue")).toEqual(defaultAxes.hsl);
    expect(resolveAxes(hsl, "red", undefined)).toEqual(defaultAxes.hsl);
  });
});

describe("axis mapping", () => {
  const hue = getChannel(getSpace("hsl"), "hue");
  const lightness = getChannel(getSpace("hsl"), "lightness");

  it("maps fractions to values and back", () => {
    expect(fractionToValue(lightness, 0.5)).toBe(50);
    expect(valueToFraction(lightness, 50)).toBe(0.5);
  });

  it("inverts the y axis when requested", () => {
    expect(fractionToValue(lightness, 1, true)).toBe(0);
  });

  it("clamps out-of-range values and wraps cyclic channels", () => {
    expect(clampChannelValue(lightness, 150)).toBe(100);
    expect(clampChannelValue(hue, 400)).toBe(40);
    expect(valueToFraction(hue, 360)).toBe(0);
  });
});
