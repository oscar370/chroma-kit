import { hueFromChannels } from "./hue";
import { clamp, normalizeHue } from "./math";
import { roundRgb } from "./rgb";
import type { Hsl, Rgb } from "./types";

export function hslToRgb(hsl: Hsl): Rgb {
  const h = normalizeHue(hsl.h);
  const s = clamp(0, 100, hsl.s) / 100;
  const l = clamp(0, 100, hsl.l) / 100;
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * clamp(-1, 1, Math.min(k - 3, 9 - k)));
  };

  return roundRgb({ r: channel(0), g: channel(8), b: channel(4) });
}

/** Converts to HSL. Grays have an undefined hue and get `0`. */
export function rgbToHsl(rgb: Rgb): Hsl {
  const r = clamp(0, 255, rgb.r) / 255;
  const g = clamp(0, 255, rgb.g) / 255;
  const b = clamp(0, 255, rgb.b) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const delta = max - min;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  return { h: hueFromChannels(r, g, b) ?? 0, s: s * 100, l: l * 100 };
}
