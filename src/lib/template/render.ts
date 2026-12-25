import { COLOR_FORMATS, formatColor, parseColor } from "#lib/color/format";
import type { ColorFormat } from "#lib/color/types";
import type { Theme, ThemeColors } from "#lib/theme/generate";
import { Liquid, LiquidError } from "liquidjs";
import type { RenderResult } from "./types";

export const CUSTOM_FILTERS: readonly string[] = ["kebab", ...COLOR_FORMATS];

// liquidjs appends the position to its messages; it is reported separately.
const POSITION_SUFFIX = /, line:\d+, col:\d+$/;

const engine = new Liquid({
  strictVariables: true,
  strictFilters: true,
  templates: {},
  memoryLimit: 1_000_000,
  renderLimit: 500,
});

engine.registerFilter("kebab", (value: unknown) =>
  String(value)
    .replace(/([a-z\d])([A-Z])/g, "$1-$2")
    .toLowerCase()
);

for (const format of COLOR_FORMATS) {
  engine.registerFilter(format, (value: unknown) => convertColor(String(value), format));
}

function convertColor(text: string, format: ColorFormat): string {
  const rgb = parseColor(text);
  if (!rgb) throw new Error(`"${text}" is not a color`);
  return formatColor(rgb, format);
}

function convertColors(colors: ThemeColors, format: ColorFormat): ThemeColors {
  return Object.fromEntries(
    Object.entries(colors).map(([role, color]) => [role, convertColor(color, format)])
  );
}

function toFailure(error: unknown): RenderResult {
  if (!LiquidError.is(error)) return { ok: false, message: String(error) };

  const [line] = error.token.getPosition();
  return { ok: false, message: error.message.replace(POSITION_SUFFIX, ""), line };
}

/** Renders a Liquid template with the theme colors in the given format. */
export function renderTemplate(template: string, theme: Theme, format: ColorFormat): RenderResult {
  const context = {
    theme: {
      light: convertColors(theme.light, format),
      dark: convertColors(theme.dark, format),
    },
  };

  try {
    return { ok: true, output: String(engine.parseAndRenderSync(template, context)) };
  } catch (error) {
    return toFailure(error);
  }
}
