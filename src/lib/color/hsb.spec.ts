import { describe, expect, it } from "vitest";
import { hsbToRgb, rgbToHsb } from "./hsb";
import type { Rgb } from "./types";

const samples: Rgb[] = [
  { r: 0, g: 0, b: 0 },
  { r: 255, g: 255, b: 255 },
  { r: 128, g: 128, b: 128 },
  { r: 255, g: 0, b: 0 },
  { r: 0, g: 255, b: 0 },
  { r: 0, g: 0, b: 255 },
  { r: 103, g: 80, b: 164 },
  { r: 200, g: 120, b: 64 },
];

describe("HSB conversions", () => {
  it("round-trips RGB colors", () => {
    for (const rgb of samples) {
      expect(hsbToRgb(rgbToHsb(rgb))).toEqual(rgb);
    }
  });

  it("converts primary colors", () => {
    expect(rgbToHsb({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, b: 100 });
    expect(rgbToHsb({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 100, b: 100 });
    expect(hsbToRgb({ h: 240, s: 100, b: 100 })).toEqual({ r: 0, g: 0, b: 255 });
  });

  it("wraps the hue", () => {
    expect(hsbToRgb({ h: 360, s: 100, b: 100 })).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("maps any hue to the same gray when saturation is zero", () => {
    expect(hsbToRgb({ h: 0, s: 0, b: 50 })).toEqual(hsbToRgb({ h: 270, s: 0, b: 50 }));
  });
});

describe("rgbToHsb with a previous value", () => {
  const previous = { h: 270, s: 40, b: 60 };

  it("keeps the previous hue for grays", () => {
    expect(rgbToHsb({ r: 128, g: 128, b: 128 }, previous)).toMatchObject({ h: 270, s: 0 });
  });

  it("keeps the previous hue and saturation for black", () => {
    expect(rgbToHsb({ r: 0, g: 0, b: 0 }, previous)).toEqual({ h: 270, s: 40, b: 0 });
  });

  it("ignores the previous value for chromatic colors", () => {
    expect(rgbToHsb({ r: 255, g: 0, b: 0 }, previous)).toEqual({ h: 0, s: 100, b: 100 });
  });

  it("falls back to zero without a previous value", () => {
    expect(rgbToHsb({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, b: 0 });
  });
});
