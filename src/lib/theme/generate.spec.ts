import { Variant } from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "./config";
import { generateTheme } from "./generate";

const HEX = /^#[0-9a-f]{6}$/;

describe("generateTheme", () => {
  const theme = generateTheme(DEFAULT_CONFIG);

  it("resolves the same roles in both modes", () => {
    expect(Object.keys(theme)).toEqual(["light", "dark"]);
    expect(Object.keys(theme.dark)).toEqual(Object.keys(theme.light));
  });

  // Fails when a library upgrade adds, removes or renames roles, which changes
  // the public theme contract.
  it("exposes a stable set of roles", () => {
    expect(Object.keys(theme.light)).toMatchInlineSnapshot(`
      [
        "background",
        "onBackground",
        "surface",
        "surfaceDim",
        "surfaceBright",
        "surfaceContainerLowest",
        "surfaceContainerLow",
        "surfaceContainer",
        "surfaceContainerHigh",
        "surfaceContainerHighest",
        "onSurface",
        "onSurfaceVariant",
        "outline",
        "outlineVariant",
        "inverseSurface",
        "inverseOnSurface",
        "primary",
        "primaryDim",
        "onPrimary",
        "primaryContainer",
        "onPrimaryContainer",
        "primaryFixed",
        "primaryFixedDim",
        "onPrimaryFixed",
        "onPrimaryFixedVariant",
        "inversePrimary",
        "secondary",
        "secondaryDim",
        "onSecondary",
        "secondaryContainer",
        "onSecondaryContainer",
        "secondaryFixed",
        "secondaryFixedDim",
        "onSecondaryFixed",
        "onSecondaryFixedVariant",
        "tertiary",
        "tertiaryDim",
        "onTertiary",
        "tertiaryContainer",
        "onTertiaryContainer",
        "tertiaryFixed",
        "tertiaryFixedDim",
        "onTertiaryFixed",
        "onTertiaryFixedVariant",
        "error",
        "errorDim",
        "onError",
        "errorContainer",
        "onErrorContainer",
      ]
    `);
  });

  it("resolves every role to lowercase hex", () => {
    for (const color of [...Object.values(theme.light), ...Object.values(theme.dark)]) {
      expect(color).toMatch(HEX);
    }
  });

  it("resolves different colors per mode", () => {
    expect(theme.light.surface).not.toBe(theme.dark.surface);
    expect(theme.light.primary).not.toBe(theme.dark.primary);
  });

  it.each([
    ["seed", { seed: "#00ff00" }],
    ["variant", { variant: Variant.VIBRANT }],
    ["contrast", { contrast: 1 }],
    ["specVersion", { specVersion: "2025" }],
  ] as const)("reacts to %s", (_, change) => {
    expect(generateTheme({ ...DEFAULT_CONFIG, ...change })).not.toEqual(theme);
  });

  it("is deterministic", () => {
    expect(generateTheme(DEFAULT_CONFIG)).toEqual(theme);
  });
});
