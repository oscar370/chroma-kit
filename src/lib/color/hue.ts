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

/** Approximate color name for a hue, for screen reader announcements. */
export function hueName(hue: number): HueName {
  const normalized = normalizeHue(hue);
  return HUE_NAMES.find(([upper]) => normalized < upper)?.[1] ?? "red";
}
