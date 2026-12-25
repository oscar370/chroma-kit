import { clampChroma, clampRgb, converter, differenceEuclidean } from "./culori";
import { clamp, normalizeHue } from "./math";
import { roundRgb } from "./rgb";
import type { Oklch, Rgb } from "./types";

// Below this chroma the hue is numerical noise, so the color is treated as gray.
const ACHROMATIC_CHROMA = 1e-4;
// OKLab distance that absorbs the rounding of formatted text. CSS Color 4 uses
// a JND of 0.02, which shifts the hue of low-chroma colors by up to ~20°.
const CLIP_TOLERANCE = 1e-3;

const toOklch = converter("oklch");
const toRgb = converter("rgb");
const oklabDistance = differenceEuclidean("oklab");

export function rgbToOklch({ r, g, b }: Rgb): Oklch {
  const { l, c, h } = toOklch({ mode: "rgb", r: r / 255, g: g / 255, b: b / 255 });

  if (h === undefined || c < ACHROMATIC_CHROMA) return { l, c: 0, h: 0 };
  return { l, c, h };
}

/**
 * Converts to 8-bit sRGB. Colors out of gamut only by rounding (e.g. formatted
 * text of an sRGB color near a gamut cusp) are clipped; the rest keep lightness
 * and hue and lose chroma, since the engine relies mostly on hue.
 */
export function oklchToRgb(oklch: Oklch): Rgb {
  const l = clamp(0, 1, oklch.l);
  if (l === 0) return { r: 0, g: 0, b: 0 };
  if (l === 1) return { r: 255, g: 255, b: 255 };

  const color = { mode: "oklch" as const, l, c: Math.max(0, oklch.c), h: normalizeHue(oklch.h) };
  const clipped = toRgb(clampRgb(color));
  const mapped =
    oklabDistance(clipped, color) < CLIP_TOLERANCE ? clipped : toRgb(clampChroma(color, "oklch"));

  return roundRgb({ r: mapped.r * 255, g: mapped.g * 255, b: mapped.b * 255 });
}
