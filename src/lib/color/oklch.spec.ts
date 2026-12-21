import { describe, expect, it } from "vitest";
import { oklchToRgb, rgbToOklch } from "./oklch";
import type { Rgb } from "./types";

const samples: Rgb[] = [
  { r: 0, g: 0, b: 0 },
  { r: 255, g: 255, b: 255 },
  { r: 128, g: 128, b: 128 },
  { r: 255, g: 0, b: 0 },
  { r: 0, g: 255, b: 0 },
  { r: 0, g: 0, b: 255 },
  { r: 103, g: 80, b: 164 },
  { r: 0, g: 0, b: 1 },
];

describe("OKLCH conversions", () => {
  it("matches reference values", () => {
    const red = rgbToOklch({ r: 255, g: 0, b: 0 });
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);
  });

  it("treats grays, white and black as achromatic", () => {
    expect(rgbToOklch({ r: 128, g: 128, b: 128 })).toMatchObject({ c: 0, h: 0 });
    expect(rgbToOklch({ r: 255, g: 255, b: 255 }).l).toBeCloseTo(1, 4);
    expect(rgbToOklch({ r: 0, g: 0, b: 0 })).toEqual({ l: 0, c: 0, h: 0 });
  });

  it("round-trips RGB colors", () => {
    for (const rgb of samples) {
      expect(oklchToRgb(rgbToOklch(rgb))).toEqual(rgb);
    }
  });
});

describe("OKLCH gamut mapping", () => {
  it.each([
    { l: 0.7, c: 0.4, h: 150 },
    { l: 0.5, c: 0.35, h: 300 },
    { l: 0.9, c: 0.3, h: 60 },
  ])("keeps the hue of out-of-gamut color %o", (oklch) => {
    const mapped = rgbToOklch(oklchToRgb(oklch));

    expect(Math.abs(mapped.h - oklch.h)).toBeLessThan(2);
    expect(mapped.l).toBeCloseTo(oklch.l, 1);
    expect(mapped.c).toBeLessThan(oklch.c);
  });

  it("clamps lightness to black and white", () => {
    expect(oklchToRgb({ l: 0, c: 0.2, h: 30 })).toEqual({ r: 0, g: 0, b: 0 });
    expect(oklchToRgb({ l: 1.2, c: 0.2, h: 30 })).toEqual({ r: 255, g: 255, b: 255 });
  });
});
