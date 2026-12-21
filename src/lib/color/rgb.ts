import { clamp } from "./math";
import type { Rgb } from "./types";

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Rounds and clamps every channel to an 8-bit integer. */
export function roundRgb({ r, g, b }: Rgb): Rgb {
  return {
    r: clamp(0, 255, Math.round(r)),
    g: clamp(0, 255, Math.round(g)),
    b: clamp(0, 255, Math.round(b)),
  };
}

export function hexToRgb(hex: string): Rgb | null {
  const match = HEX_PATTERN.exec(hex.trim());
  if (!match) return null;

  const digits =
    match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  const value = Number.parseInt(digits, 16);

  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

export function rgbToHex(rgb: Rgb): string {
  const { r, g, b } = roundRgb(rgb);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
