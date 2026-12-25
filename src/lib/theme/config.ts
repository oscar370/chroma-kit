import { clamp } from "#lib/color/math";
import { hexToRgb, rgbToHex } from "#lib/color/rgb";
import { Variant, type DynamicScheme, type Platform } from "@material/material-color-utilities";

// The package does not export `SpecVersion` from its entry point.
export type SpecVersion = DynamicScheme["specVersion"];

export type ThemeConfig = {
  /** Lowercase `#rrggbb`. */
  seed: string;
  variant: Variant;
  /** `-1..1`; `0` is standard. */
  contrast: number;
  specVersion: SpecVersion;
  platform: Platform;
};

export const DEFAULT_CONFIG: ThemeConfig = {
  // Extracted from `placeholder_image_component.webp`; update both together.
  seed: "#0d7c89",
  variant: Variant.TONAL_SPOT,
  contrast: 0,
  specVersion: "2021",
  platform: "phone",
};

export const VARIANT_SLUGS: Record<Variant, string> = {
  [Variant.MONOCHROME]: "monochrome",
  [Variant.NEUTRAL]: "neutral",
  [Variant.TONAL_SPOT]: "tonal-spot",
  [Variant.VIBRANT]: "vibrant",
  [Variant.EXPRESSIVE]: "expressive",
  [Variant.FIDELITY]: "fidelity",
  [Variant.CONTENT]: "content",
  [Variant.RAINBOW]: "rainbow",
  [Variant.FRUIT_SALAD]: "fruit-salad",
};

export const SPEC_VERSIONS: readonly SpecVersion[] = ["2021", "2025"];
export const PLATFORMS: readonly Platform[] = ["phone", "watch"];

// Mirrors the private `DynamicScheme.maybeFallbackSpecVersion`: other variants
// silently fall back to the 2021 spec.
const SPEC_2025_VARIANTS: ReadonlySet<Variant> = new Set([
  Variant.NEUTRAL,
  Variant.TONAL_SPOT,
  Variant.VIBRANT,
  Variant.EXPRESSIVE,
]);

export const supportsSpec2025 = (variant: Variant): boolean => SPEC_2025_VARIANTS.has(variant);

/** The spec version the engine actually uses for this config. */
export function effectiveSpecVersion(config: ThemeConfig): SpecVersion {
  return supportsSpec2025(config.variant) ? config.specVersion : "2021";
}

/** The engine only reads `platform` with the 2025 spec. */
export const platformApplies = (config: ThemeConfig): boolean =>
  effectiveSpecVersion(config) === "2025";

function parseSeed(value: string | null): string {
  const rgb = value === null ? null : hexToRgb(value);
  return rgb ? rgbToHex(rgb) : DEFAULT_CONFIG.seed;
}

function parseVariant(value: string | null): Variant {
  const entry = Object.entries(VARIANT_SLUGS).find(([, slug]) => slug === value);
  return entry ? Number(entry[0]) : DEFAULT_CONFIG.variant;
}

function parseContrast(value: string | null): number {
  const contrast = value === null || value.trim() === "" ? Number.NaN : Number(value);
  return Number.isFinite(contrast) ? clamp(-1, 1, contrast) : DEFAULT_CONFIG.contrast;
}

function parseOption<T extends string>(
  value: string | null,
  options: readonly T[],
  fallback: T
): T {
  return options.find((option) => option === value) ?? fallback;
}

/** Reads a config from URL params. Missing or invalid values fall back to the default. */
export function parseConfig(params: Pick<URLSearchParams, "get">): ThemeConfig {
  return {
    seed: parseSeed(params.get("seed")),
    variant: parseVariant(params.get("variant")),
    contrast: parseContrast(params.get("contrast")),
    specVersion: parseOption(params.get("spec"), SPEC_VERSIONS, DEFAULT_CONFIG.specVersion),
    platform: parseOption(params.get("platform"), PLATFORMS, DEFAULT_CONFIG.platform),
  };
}

/** Writes `seed` always and every other param only when it differs from the default. */
export function serializeConfig(config: ThemeConfig): URLSearchParams {
  const params = new URLSearchParams({ seed: config.seed.replace(/^#/, "") });

  if (config.variant !== DEFAULT_CONFIG.variant) {
    params.set("variant", VARIANT_SLUGS[config.variant]);
  }
  if (config.contrast !== DEFAULT_CONFIG.contrast) {
    params.set("contrast", String(config.contrast));
  }
  if (config.specVersion !== DEFAULT_CONFIG.specVersion) {
    params.set("spec", config.specVersion);
  }
  if (config.platform !== DEFAULT_CONFIG.platform) {
    params.set("platform", config.platform);
  }

  return params;
}
