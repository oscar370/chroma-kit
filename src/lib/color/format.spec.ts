import { describe, expect, it } from "vitest";
import { formatColor, parseColor } from "./format";
import type { ColorFormat, Rgb } from "./types";

const VIOLET: Rgb = { r: 103, g: 80, b: 164 };
const FORMATS: ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];

describe("formatColor", () => {
  it("formats every supported format", () => {
    expect(formatColor(VIOLET, "hex")).toBe("#6750a4");
    expect(formatColor(VIOLET, "rgb")).toBe("rgb(103 80 164)");
    expect(formatColor(VIOLET, "hsl")).toBe("hsl(256.4 34.4% 47.8%)");
    expect(formatColor(VIOLET, "oklch")).toMatch(/^oklch\(\d+\.?\d*% 0\.\d+ \d+\.?\d*\)$/);
  });

  it("formats achromatic colors without float noise", () => {
    expect(formatColor({ r: 128, g: 128, b: 128 }, "hsl")).toBe("hsl(0 0% 50.2%)");
    expect(formatColor({ r: 0, g: 0, b: 0 }, "oklch")).toBe("oklch(0% 0 0)");
  });
});

describe("parseColor", () => {
  it.each([
    ["#6750a4", VIOLET],
    ["6750A4", VIOLET],
    ["#fff", { r: 255, g: 255, b: 255 }],
    ["rgb(103 80 164)", VIOLET],
    ["rgb(103, 80, 164)", VIOLET],
    ["RGB(100% 0% 0%)", { r: 255, g: 0, b: 0 }],
    ["hsl(256.4 34.4% 47.8%)", VIOLET],
    ["hsl(256.4deg, 34.4%, 47.8%)", VIOLET],
    ["hsl(120 100 50)", { r: 0, g: 255, b: 0 }],
    ["oklch(62.8% 0.2577 29.23)", { r: 255, g: 0, b: 0 }],
    ["oklch(0.628 0.2577 29.23deg)", { r: 255, g: 0, b: 0 }],
    ["  rgb( 0 0 0 )  ", { r: 0, g: 0, b: 0 }],
  ])("parses %j", (text, expected) => {
    expect(parseColor(text)).toEqual(expected);
  });

  it("clamps out-of-range values like CSS", () => {
    expect(parseColor("rgb(300 -5 0)")).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("maps out-of-gamut OKLCH into sRGB", () => {
    expect(parseColor("oklch(70% 0.4 150)")).not.toBeNull();
  });

  it.each([
    "",
    "red",
    "#12345",
    "rgb(0 0)",
    "rgb(0 0 0 0)",
    "rgb(0 0 0 / 50%)",
    "rgba(0, 0, 0, 0.5)",
    "rgb(0deg 0 0)",
    "hsl(50% 50% 50%)",
    "oklch(none 0.1 30)",
    "rgb(none 0 0)",
    "hsl(none 50% 50%)",
    "rgb(0 0 0 / 1)",
    "rgb(a b c)",
  ])("rejects %j", (text) => {
    expect(parseColor(text)).toBeNull();
  });

  it.each(FORMATS)("round-trips %s across a color grid", (format) => {
    const failures: string[] = [];
    for (let r = 0; r < 256; r += 15) {
      for (let g = 0; g < 256; g += 15) {
        for (let b = 0; b < 256; b += 15) {
          const text = formatColor({ r, g, b }, format);
          const parsed = parseColor(text);
          if (parsed?.r !== r || parsed.g !== g || parsed.b !== b) failures.push(text);
        }
      }
    }

    expect(failures).toEqual([]);
  });
});
