import { hueFromChannels } from "./hue";
import { clamp, normalizeHue } from "./math";
import { roundRgb } from "./rgb";
import type { Hsb, Rgb } from "./types";

export function hsbToRgb(hsb: Hsb): Rgb {
  const h = normalizeHue(hsb.h);
  const s = clamp(0, 100, hsb.s) / 100;
  const v = clamp(0, 100, hsb.b) / 100;
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return 255 * v * (1 - s * clamp(0, 1, Math.min(k, 4 - k)));
  };

  return roundRgb({ r: channel(5), g: channel(3), b: channel(1) });
}

/**
 * Converts to HSB. Channels the RGB color cannot determine are taken from
 * `previous`: the hue of grays, and also the saturation of black.
 */
export function rgbToHsb(rgb: Rgb, previous?: Hsb): Hsb {
  const r = clamp(0, 255, rgb.r) / 255;
  const g = clamp(0, 255, rgb.g) / 255;
  const b = clamp(0, 255, rgb.b) / 255;
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);

  return {
    h: hueFromChannels(r, g, b) ?? previous?.h ?? 0,
    s: max === 0 ? (previous?.s ?? 0) : (delta / max) * 100,
    b: max * 100,
  };
}
