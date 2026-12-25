import { converter } from "./culori";
import { clamp } from "./math";
import { roundRgb } from "./rgb";
import type { Hsl, Rgb } from "./types";

const toHsl = converter("hsl");
const toRgb = converter("rgb");

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const rgb = toRgb({ mode: "hsl", h, s: clamp(0, 100, s) / 100, l: clamp(0, 100, l) / 100 });
  return roundRgb({ r: rgb.r * 255, g: rgb.g * 255, b: rgb.b * 255 });
}

/** Converts to HSL. Grays have an undefined hue and get `0`. */
export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const hsl = toHsl({ mode: "rgb", r: r / 255, g: g / 255, b: b / 255 });
  return { h: hsl.h ?? 0, s: hsl.s * 100, l: hsl.l * 100 };
}
