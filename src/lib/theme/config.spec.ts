import { Variant } from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG,
  effectiveSpecVersion,
  parseConfig,
  platformApplies,
  serializeConfig,
  supportsSpec2025,
  type ThemeConfig,
} from "./config";
import { generateTheme } from "./generate";

const parse = (query: string) => parseConfig(new URLSearchParams(query));

describe("parseConfig", () => {
  it("returns the default config for empty params", () => {
    expect(parse("")).toEqual(DEFAULT_CONFIG);
  });

  it("reads every param", () => {
    expect(parse("seed=ff0000&variant=fruit-salad&contrast=-0.5&spec=2025&platform=watch")).toEqual(
      {
        seed: "#ff0000",
        variant: Variant.FRUIT_SALAD,
        contrast: -0.5,
        specVersion: "2025",
        platform: "watch",
      } satisfies ThemeConfig
    );
  });

  it("normalizes the seed to lowercase six-digit hex", () => {
    expect(parse("seed=ABC").seed).toBe("#aabbcc");
    expect(parse("seed=%236750A4").seed).toBe("#6750a4");
  });

  it("clamps the contrast to -1..1", () => {
    expect(parse("contrast=2").contrast).toBe(1);
    expect(parse("contrast=-3").contrast).toBe(-1);
  });

  it.each([
    ["seed", "seed=nope"],
    ["seed", "seed="],
    ["variant", "variant=TONAL_SPOT"],
    ["variant", "variant=2"],
    ["contrast", "contrast=high"],
    ["contrast", "contrast="],
    ["specVersion", "spec=2030"],
    ["platform", "platform=tv"],
  ] as const)("falls back to the default %s for %j", (key, query) => {
    expect(parse(query)[key]).toBe(DEFAULT_CONFIG[key]);
  });
});

describe("serializeConfig", () => {
  it("writes only the seed for the default config", () => {
    expect(serializeConfig(DEFAULT_CONFIG).toString()).toBe(`seed=${DEFAULT_CONFIG.seed.slice(1)}`);
  });

  it("writes params that differ from the default", () => {
    const params = serializeConfig({
      seed: "#ff0000",
      variant: Variant.VIBRANT,
      contrast: 0.3,
      specVersion: "2025",
      platform: "watch",
    });

    expect(params.toString()).toBe(
      "seed=ff0000&variant=vibrant&contrast=0.3&spec=2025&platform=watch"
    );
  });

  it.each(Object.values(Variant).filter((value) => typeof value === "number"))(
    "round-trips variant %i",
    (variant) => {
      const config: ThemeConfig = { ...DEFAULT_CONFIG, variant, contrast: -0.7 };

      expect(parseConfig(serializeConfig(config))).toEqual(config);
    }
  );
});

// Checked against the engine so a library upgrade that changes which variants
// support the 2025 spec, or where `platform` applies, fails here.
describe("spec and platform support", () => {
  const variants = Object.values(Variant).filter((value) => typeof value === "number");
  const differs = (a: ThemeConfig, b: ThemeConfig) =>
    JSON.stringify(generateTheme(a)) !== JSON.stringify(generateTheme(b));

  it.each(variants)("matches the engine fallback for variant %i", (variant) => {
    const config: ThemeConfig = { ...DEFAULT_CONFIG, variant, specVersion: "2025" };
    const spec2021: ThemeConfig = { ...config, specVersion: "2021" };

    expect(differs(config, spec2021)).toBe(supportsSpec2025(variant));
    expect(effectiveSpecVersion(config)).toBe(supportsSpec2025(variant) ? "2025" : "2021");
  });

  it.each(variants)("matches where the engine reads the platform for variant %i", (variant) => {
    for (const specVersion of ["2021", "2025"] as const) {
      const config: ThemeConfig = { ...DEFAULT_CONFIG, variant, specVersion };
      const watch: ThemeConfig = { ...config, platform: "watch" };

      expect(differs(config, watch)).toBe(platformApplies(config));
    }
  });
});
