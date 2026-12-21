import type { ColorChannels, Rgb } from "./types";

export const clamp = (min: number, max: number, value: number): number =>
  Math.min(max, Math.max(min, value));

const toRgbByte = (value: number): number => clamp(0, 255, Math.round(value));

export function normalizeHue(hue: number): number {
  const wrapped = hue % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

export function hexToRgb(hex: string): Rgb {
  const normalized = hex.replace(/^#/, "");

  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((character) => character + character)
          .join("")
      : normalized;

  if (expanded.length !== 6) {
    throw new Error(`Invalid hex color "${hex}".`);
  }

  const value = Number.parseInt(expanded, 16);

  if (Number.isNaN(value)) {
    throw new Error(`Invalid hex color "${hex}".`);
  }

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function tryHexToRgb(hex: string): Rgb | null {
  try {
    return hexToRgb(hex);
  } catch {
    return null;
  }
}

export function rgbToHex(rgb: Rgb): string {
  const r = toRgbByte(rgb[0]);
  const g = toRgbByte(rgb[1]);
  const b = toRgbByte(rgb[2]);

  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export function rgbToHsl(rgb: Rgb): ColorChannels {
  const r = clamp(0, 255, rgb[0]) / 255;
  const g = clamp(0, 255, rgb[1]) / 255;
  const b = clamp(0, 255, rgb[2]) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const delta = max - min;

  let hue = 0;
  let saturation = 0;

  if (delta > 0) {
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    if (max === r) {
      hue = (g - b) / delta + (g < b ? 6 : 0);
    } else if (max === g) {
      hue = (b - r) / delta + 2;
    } else {
      hue = (r - g) / delta + 4;
    }

    hue *= 60;
  }

  return [hue, saturation * 100, lightness * 100];
}

function hueToRgbChannel(p: number, q: number, t: number): number {
  const wrapped = t < 0 ? t + 1 : t > 1 ? t - 1 : t;

  if (wrapped < 1 / 6) {
    return p + (q - p) * 6 * wrapped;
  }
  if (wrapped < 1 / 2) {
    return q;
  }
  if (wrapped < 2 / 3) {
    return p + (q - p) * (2 / 3 - wrapped) * 6;
  }
  return p;
}

export function hslToRgb(hsl: ColorChannels): Rgb {
  const hue = normalizeHue(hsl[0]) / 360;
  const saturation = clamp(0, 100, hsl[1]) / 100;
  const lightness = clamp(0, 100, hsl[2]) / 100;

  if (saturation === 0) {
    const gray = toRgbByte(lightness * 255);
    return [gray, gray, gray];
  }

  const q =
    lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;

  return [
    toRgbByte(hueToRgbChannel(p, q, hue + 1 / 3) * 255),
    toRgbByte(hueToRgbChannel(p, q, hue) * 255),
    toRgbByte(hueToRgbChannel(p, q, hue - 1 / 3) * 255),
  ];
}

export function rgbToHsb(rgb: Rgb): ColorChannels {
  const r = clamp(0, 255, rgb[0]) / 255;
  const g = clamp(0, 255, rgb[1]) / 255;
  const b = clamp(0, 255, rgb[2]) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let hue = 0;

  if (delta > 0) {
    if (max === r) {
      hue = (g - b) / delta + (g < b ? 6 : 0);
    } else if (max === g) {
      hue = (b - r) / delta + 2;
    } else {
      hue = (r - g) / delta + 4;
    }

    hue *= 60;
  }

  const saturation = max === 0 ? 0 : delta / max;
  const brightness = max;

  return [hue, saturation * 100, brightness * 100];
}

export function hsbToRgb(hsb: ColorChannels): Rgb {
  const hue = normalizeHue(hsb[0]) / 60;
  const saturation = clamp(0, 100, hsb[1]) / 100;
  const brightness = clamp(0, 100, hsb[2]) / 100;

  const sector = Math.floor(hue);
  const fraction = hue - sector;
  const p = brightness * (1 - saturation);
  const q = brightness * (1 - fraction * saturation);
  const t = brightness * (1 - (1 - fraction) * saturation);

  // Sector 0..5 of the hue wheel maps to a different (r, g, b) triple.
  let r: number;
  let g: number;
  let b: number;

  switch (sector % 6) {
    case 0:
      r = brightness;
      g = t;
      b = p;
      break;
    case 1:
      r = q;
      g = brightness;
      b = p;
      break;
    case 2:
      r = p;
      g = brightness;
      b = t;
      break;
    case 3:
      r = p;
      g = q;
      b = brightness;
      break;
    case 4:
      r = t;
      g = p;
      b = brightness;
      break;
    default:
      r = brightness;
      g = p;
      b = q;
      break;
  }

  return [toRgbByte(r * 255), toRgbByte(g * 255), toRgbByte(b * 255)];
}
