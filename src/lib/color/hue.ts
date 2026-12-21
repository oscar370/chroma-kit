import { normalizeHue } from "./math";

export type HueName =
  "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "magenta";

// Upper bounds are exclusive; hues from 345 wrap back to red.
const HUE_NAMES: readonly (readonly [number, HueName])[] = [
  [15, "red"],
  [45, "orange"],
  [70, "yellow"],
  [165, "green"],
  [195, "cyan"],
  [255, "blue"],
  [290, "purple"],
  [345, "magenta"],
];

/**
 * Hue shared by HSB and HSL, from channels in `0–1`. Returns `null` for
 * achromatic colors, whose hue is undefined.
 */
export function hueFromChannels(r: number, g: number, b: number): number | null {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta === 0) return null;

  let hue: number;
  if (max === r) {
    hue = (g - b) / delta + (g < b ? 6 : 0);
  } else if (max === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }

  return hue * 60;
}

/** Approximate color name for a hue, for screen reader announcements. */
export function hueName(hue: number): HueName {
  const normalized = normalizeHue(hue);
  return HUE_NAMES.find(([upper]) => normalized < upper)?.[1] ?? "red";
}
