import { describe, expect, it } from "vitest";
import {
  hexToRgb,
  hsbToRgb,
  hslToRgb,
  normalizeHue,
  rgbToHex,
  rgbToHsb,
  rgbToHsl,
  tryHexToRgb,
} from "./conversions";
import type { Rgb } from "./types";

const samples: Rgb[] = [
  [0, 0, 0],
  [255, 255, 255],
  [255, 0, 0],
  [0, 255, 0],
  [0, 0, 255],
  [18, 52, 86],
  [200, 120, 64],
  [128, 128, 128],
];

describe("normalizeHue", () => {
  it("wraps values into [0, 360)", () => {
    expect(normalizeHue(-60)).toBe(300);
    expect(normalizeHue(360)).toBe(0);
    expect(normalizeHue(725)).toBe(5);
  });
});

describe("hex conversions", () => {
  it("parses full and short hex", () => {
    expect(hexToRgb("#123456")).toEqual([0x12, 0x34, 0x56]);
    expect(hexToRgb("abc")).toEqual([0xaa, 0xbb, 0xcc]);
  });

  it("formats RGB as lowercase hex", () => {
    expect(rgbToHex([18, 52, 86])).toBe("#123456");
    expect(rgbToHex([0, 0, 0])).toBe("#000000");
  });

  it("round-trips RGB through hex", () => {
    for (const color of samples) {
      expect(hexToRgb(rgbToHex(color))).toEqual(color);
    }
  });

  it("returns null for invalid hex", () => {
    expect(tryHexToRgb("not-a-hex")).toBeNull();
    expect(tryHexToRgb("")).toBeNull();
    expect(tryHexToRgb("#12345")).toBeNull();
  });
});

describe("HSL conversions", () => {
  it("round-trips RGB colors", () => {
    for (const color of samples) {
      expect(hslToRgb(rgbToHsl(color))).toEqual(color);
    }
  });

  it("converts primary colors to the expected HSL values", () => {
    expect(rgbToHsl([255, 0, 0])).toEqual([0, 100, 50]);
    expect(rgbToHsl([0, 255, 0])).toEqual([120, 100, 50]);
    expect(rgbToHsl([0, 0, 255])).toEqual([240, 100, 50]);
  });
});

describe("HSB conversions", () => {
  it("round-trips RGB colors", () => {
    for (const color of samples) {
      expect(hsbToRgb(rgbToHsb(color))).toEqual(color);
    }
  });

  it("converts primary colors to the expected HSB values", () => {
    expect(rgbToHsb([255, 0, 0])).toEqual([0, 100, 100]);
    expect(rgbToHsb([0, 255, 0])).toEqual([120, 100, 100]);
    expect(rgbToHsb([0, 0, 255])).toEqual([240, 100, 100]);
  });
});
