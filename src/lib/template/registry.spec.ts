import type { ColorFormat } from "#lib/color/types";
import { DEFAULT_CONFIG } from "#lib/theme/config";
import { toDaisyCss } from "#lib/theme/daisy";
import { generateTheme } from "#lib/theme/generate";
import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";
import { describe, expect, it } from "vitest";
import { DEFAULT_PRESET_ID, PRESETS } from "./registry";
import { renderTemplate } from "./render";

const FORMATS: ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];
const theme = generateTheme(DEFAULT_CONFIG);

function output(id: string): string {
  const preset = PRESETS.find((candidate) => candidate.id === id);
  if (!preset) throw new Error(`Unknown preset "${id}"`);

  const result = renderTemplate(preset.template, theme, "hex");
  if (!result.ok) throw new Error(result.message);
  return result.output;
}

const colorDeclarations = (css: string): string[] =>
  [...css.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6});/g)].map(([, name, value]) => `${name}: ${value}`);

describe("PRESETS", () => {
  it("lists the default preset first and the rest by name", () => {
    const [first, ...rest] = PRESETS;
    const names = rest.map(({ name }) => name);

    expect(first.id).toBe(DEFAULT_PRESET_ID);
    expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b, "en")));
  });

  it("has unique names", () => {
    expect(new Set(PRESETS.map(({ name }) => name)).size).toBe(PRESETS.length);
  });

  describe.each(PRESETS)("$name", ({ language, template }) => {
    it("uses a language from CodeMirror's catalog", () => {
      expect(LanguageDescription.matchLanguageName(languages, language, false)).not.toBeNull();
    });

    it.each(FORMATS)("renders in %s", (format) => {
      expect(renderTemplate(template, theme, format)).toMatchObject({ ok: true });
    });
  });
});

describe("initial presets", () => {
  it("maps daisyUI like this app does", () => {
    expect(colorDeclarations(output("daisyui"))).toEqual(colorDeclarations(toDaisyCss(theme)));
  });

  it.each([
    ["css", "--on-primary"],
    ["tailwind", "--color-on-primary"],
  ])("exports every role of both modes in %s", (id, variable) => {
    const declarations = colorDeclarations(output(id));

    expect(declarations).toHaveLength(Object.keys(theme.light).length * 2);
    expect(declarations).toContain(`${variable}: ${theme.light.onPrimary}`);
    expect(declarations).toContain(`${variable}: ${theme.dark.onPrimary}`);
  });
});
