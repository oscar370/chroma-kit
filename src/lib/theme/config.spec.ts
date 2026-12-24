import { Variant } from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, parseConfig, serializeConfig, type ThemeConfig } from "./config";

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
    expect(serializeConfig(DEFAULT_CONFIG).toString()).toBe("seed=6750a4");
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
