import { hslToRgb, rgbToHsl } from "./hsl";
import { clamp, normalizeHue } from "./math";
import { oklchToRgb, rgbToOklch } from "./oklch";
import { hexToRgb, rgbToHex, roundRgb } from "./rgb";
import type { ColorFormat, Rgb } from "./types";

// Fewest decimals that parse back to the same 8-bit color, verified over all
// 16.7M colors.
const HSL_DECIMALS = 1;
const OKLCH_LIGHTNESS_DECIMALS = 2;
const OKLCH_CHROMA_DECIMALS = 5;
const OKLCH_HUE_DECIMALS = 2;

// CSS Color 4 maps 100% chroma to 0.4 in oklch().
const OKLCH_CHROMA_PERCENT = 0.4;

const FUNCTION_PATTERN = /^(rgb|hsl|oklch)\(\s*(.*?)\s*\)$/;
const NUMBER_PATTERN = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg)?$/;

type Token = { value: number; unit: "" | "%" | "deg" };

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

function parseToken(text: string): Token | null {
  const match = NUMBER_PATTERN.exec(text);
  if (!match) return null;
  return { value: Number(match[1]), unit: (match[2] ?? "") as Token["unit"] };
}

function splitArguments(text: string): Token[] | null {
  const parts = text.includes(",") ? text.split(",").map((part) => part.trim()) : text.split(/\s+/);
  if (parts.length !== 3) return null;

  const tokens = parts.map(parseToken);
  return tokens.every((token) => token !== null) ? tokens : null;
}

function parseRgbChannel({ value, unit }: Token): number | null {
  if (unit === "deg") return null;
  return clamp(0, 255, unit === "%" ? value * 2.55 : value);
}

function parseHue({ value, unit }: Token): number | null {
  return unit === "%" ? null : value;
}

function parsePercent({ value, unit }: Token): number | null {
  return unit === "deg" ? null : clamp(0, 100, value);
}

function parseFunction(name: string, tokens: Token[]): Rgb | null {
  // Each branch validates units per position; any null rejects the color.
  switch (name) {
    case "rgb": {
      const [r, g, b] = tokens.map(parseRgbChannel);
      return r === null || g === null || b === null ? null : roundRgb({ r, g, b });
    }
    case "hsl": {
      const h = parseHue(tokens[0]);
      const s = parsePercent(tokens[1]);
      const l = parsePercent(tokens[2]);
      return h === null || s === null || l === null ? null : hslToRgb({ h, s, l });
    }
    case "oklch": {
      const [lightness, chroma, hue] = tokens;
      if (lightness.unit === "deg" || chroma.unit === "deg") return null;
      const h = parseHue(hue);
      if (h === null) return null;

      const l = lightness.unit === "%" ? lightness.value / 100 : lightness.value;
      const c = chroma.unit === "%" ? (chroma.value / 100) * OKLCH_CHROMA_PERCENT : chroma.value;
      return oklchToRgb({ l: clamp(0, 1, l), c: Math.max(0, c), h });
    }
    default:
      return null;
  }
}

/** Parses hex, `rgb()`, `hsl()` or `oklch()` text into an 8-bit color. */
export function parseColor(text: string): Rgb | null {
  const input = text.trim().toLowerCase();
  const match = FUNCTION_PATTERN.exec(input);
  if (!match) return hexToRgb(input);

  const tokens = splitArguments(match[2]);
  return tokens ? parseFunction(match[1], tokens) : null;
}
