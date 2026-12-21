export const clamp = (min: number, max: number, value: number): number =>
  Math.min(max, Math.max(min, value));

export const normalizeHue = (hue: number): number => ((hue % 360) + 360) % 360;
