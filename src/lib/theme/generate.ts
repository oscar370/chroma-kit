import { argbFromHex, DynamicScheme, Hct, hexFromArgb } from "@material/material-color-utilities";
import type { ThemeConfig } from "./config";

/** Role name in camelCase (`onPrimaryContainer`) to lowercase `#rrggbb`. */
export type ThemeColors = Record<string, string>;

export type Theme = { light: ThemeColors; dark: ThemeColors };

const toCamelCase = (name: string): string =>
  name.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase());

function resolveColors(config: ThemeConfig, isDark: boolean): ThemeColors {
  const scheme = new DynamicScheme({
    sourceColorHct: Hct.fromInt(argbFromHex(config.seed)),
    variant: config.variant,
    contrastLevel: config.contrast,
    specVersion: config.specVersion,
    platform: config.platform,
    isDark,
  });

  return Object.fromEntries(
    scheme.colors.allColors.map((color) => [
      toCamelCase(color.name),
      hexFromArgb(color.getArgb(scheme)),
    ])
  );
}

export function generateTheme(config: ThemeConfig): Theme {
  return { light: resolveColors(config, false), dark: resolveColors(config, true) };
}
