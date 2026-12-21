import { clamp, normalizeHue } from "./math";
import { roundRgb } from "./rgb";
import type { Oklch, Rgb } from "./types";

type Triplet = [number, number, number];

// Below this chroma the hue is numerical noise, so the color is treated as gray.
const ACHROMATIC_CHROMA = 1e-4;
// OKLab distance that absorbs the rounding of formatted text. CSS Color 4 uses
// a JND of 0.02, which shifts the hue of low-chroma colors by up to ~20°.
const CLIP_TOLERANCE = 1e-3;
const CHROMA_ITERATIONS = 24;

const toLinear = (channel: number): number => {
  const v = clamp(0, 255, channel) / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const fromLinear = (v: number): number => {
  const c = clamp(0, 1, v);
  return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
};

// Matrices from Björn Ottosson's OKLab reference implementation.
function linearToOklab([r, g, b]: Triplet): Triplet {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinear([L, A, B]: Triplet): Triplet {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function oklchToOklab({ l, c, h }: Oklch): Triplet {
  const radians = (h * Math.PI) / 180;
  return [l, c * Math.cos(radians), c * Math.sin(radians)];
}

const inGamut = (linear: Triplet): boolean => linear.every((v) => v >= 0 && v <= 1);

const clip = (linear: Triplet): Triplet => linear.map((v) => clamp(0, 1, v)) as Triplet;

const deltaE = (a: Triplet, b: Triplet): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * Clips colors that are out of gamut only by rounding (e.g. formatted text of
 * an sRGB color near a gamut cusp). Otherwise reduces chroma only, keeping
 * lightness and hue, since the engine relies mostly on hue.
 */
function mapToGamut(oklch: Oklch): Triplet {
  const origin = oklchToOklab(oklch);
  const linear = oklabToLinear(origin);
  if (inGamut(linear)) return linear;

  const clipped = clip(linear);
  if (deltaE(linearToOklab(clipped), origin) < CLIP_TOLERANCE) return clipped;

  let low = 0;
  let high = oklch.c;
  for (let i = 0; i < CHROMA_ITERATIONS; i++) {
    const chroma = (low + high) / 2;
    if (inGamut(oklabToLinear(oklchToOklab({ ...oklch, c: chroma })))) low = chroma;
    else high = chroma;
  }

  return clip(oklabToLinear(oklchToOklab({ ...oklch, c: low })));
}

export function rgbToOklch(rgb: Rgb): Oklch {
  const [l, a, b] = linearToOklab([toLinear(rgb.r), toLinear(rgb.g), toLinear(rgb.b)]);
  const c = Math.hypot(a, b);

  if (c < ACHROMATIC_CHROMA) return { l, c: 0, h: 0 };
  return { l, c, h: normalizeHue((Math.atan2(b, a) * 180) / Math.PI) };
}

/** Converts to 8-bit sRGB, mapping colors outside the sRGB gamut into it. */
export function oklchToRgb(oklch: Oklch): Rgb {
  const l = clamp(0, 1, oklch.l);
  if (l === 0) return { r: 0, g: 0, b: 0 };
  if (l === 1) return { r: 255, g: 255, b: 255 };

  const [r, g, b] = mapToGamut({ l, c: Math.max(0, oklch.c), h: normalizeHue(oklch.h) });
  return roundRgb({ r: fromLinear(r), g: fromLinear(g), b: fromLinear(b) });
}
