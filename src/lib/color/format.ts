import { parse, type Color } from "./culori";
import { hslToRgb, rgbToHsl } from "./hsl";
import { normalizeHue } from "./math";
import { oklchToRgb, rgbToOklch } from "./oklch";
import { hexToRgb, rgbToHex, roundRgb } from "./rgb";
import type { ColorFormat, Rgb } from "./types";

export const COLOR_FORMATS: readonly ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];

// Fewest decimals that parse back to the same 8-bit color, verified over all
// 16.7M colors.
const HSL_DECIMALS = 1;
const OKLCH_LIGHTNESS_DECIMALS = 2;
const OKLCH_CHROMA_DECIMALS = 5;
const OKLCH_HUE_DECIMALS = 2;

// culori also parses named colors and other color spaces, which the picker
// does not support.
const FUNCTION_PATTERN = /^(rgb|hsl|oklch)\(/;

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor + 0;
}

// Rounds after normalizing, so the modulo cannot reintroduce float noise.
function roundHue(hue: number, decimals: number): number {
  const rounded = round(normalizeHue(hue), decimals);
  return rounded >= 360 ? 0 : rounded;
}

export function formatColor(rgb: Rgb, format: ColorFormat): string {
  switch (format) {
    case "hex":
      return rgbToHex(rgb);
    case "rgb": {
      const { r, g, b } = roundRgb(rgb);
      return `rgb(${r} ${g} ${b})`;
    }
    case "hsl": {
      const { h, s, l } = rgbToHsl(roundRgb(rgb));
      return `hsl(${roundHue(h, HSL_DECIMALS)} ${round(s, HSL_DECIMALS)}% ${round(l, HSL_DECIMALS)}%)`;
    }
    case "oklch": {
      const { l, c, h } = rgbToOklch(roundRgb(rgb));
      const lightness = round(l * 100, OKLCH_LIGHTNESS_DECIMALS);
      const chroma = round(c, OKLCH_CHROMA_DECIMALS);
      return `oklch(${lightness}% ${chroma} ${roundHue(h, OKLCH_HUE_DECIMALS)})`;
    }
  }
}

function toRgb(color: Color): Rgb | null {
  // Missing (`none`) channels are undefined; translucent colors are rejected
  // because the seed is opaque.
  if (color.alpha !== undefined) return null;

  switch (color.mode) {
    case "rgb": {
      const { r, g, b } = color;
      if (r === undefined || g === undefined || b === undefined) return null;
      return roundRgb({ r: r * 255, g: g * 255, b: b * 255 });
    }
    case "hsl": {
      const { h, s, l } = color;
      if (h === undefined || s === undefined || l === undefined) return null;
      return hslToRgb({ h, s: s * 100, l: l * 100 });
    }
    case "oklch": {
      const { l, c, h } = color;
      if (l === undefined || c === undefined || h === undefined) return null;
      return oklchToRgb({ l, c, h });
    }
    default:
      return null;
  }
}

/** Parses hex, `rgb()`, `hsl()` or `oklch()` text into an 8-bit color. */
export function parseColor(text: string): Rgb | null {
  const input = text.trim().toLowerCase();
  if (!FUNCTION_PATTERN.test(input)) return hexToRgb(input);

  const color = parse(input);
  return color ? toRgb(color) : null;
}
