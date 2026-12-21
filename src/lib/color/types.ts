/** Channels in `0–255`. */
export type Rgb = { r: number; g: number; b: number };

/** Hue in `0–360`, saturation and brightness in `0–100`. */
export type Hsb = { h: number; s: number; b: number };

/** Hue in `0–360`, saturation and lightness in `0–100`. */
export type Hsl = { h: number; s: number; l: number };

/** Lightness in `0–1`, chroma `≥ 0`, hue in `0–360`. */
export type Oklch = { l: number; c: number; h: number };

export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";
