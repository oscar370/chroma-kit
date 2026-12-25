import type { ColorFormat } from "#lib/color/types";
import type { Theme } from "#lib/theme/generate";
import { describe, expect, it } from "vitest";
import { renderTemplate } from "./render";

const THEME: Theme = {
  light: { primary: "#6750a4", onPrimaryContainer: "#ffffff" },
  dark: { primary: "#ff0000", onPrimaryContainer: "#000000" },
};
const FORMATS: ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];

const render = (template: string, format: ColorFormat = "hex") =>
  renderTemplate(template, THEME, format);

describe("renderTemplate", () => {
  it.each([
    ["hex", "#6750a4 #ff0000"],
    ["rgb", "rgb(103 80 164) rgb(255 0 0)"],
    ["hsl", "hsl(256.4 34.4% 47.8%) hsl(0 100% 50%)"],
  ] as const)("writes both modes in %s", (format, output) => {
    const template = "{{ theme.light.primary }} {{ theme.dark.primary }}";
    expect(render(template, format)).toEqual({ ok: true, output });
  });

  it("keeps CSS braces untouched", () => {
    expect(render(":root { --primary: {{ theme.light.primary }}; }")).toEqual({
      ok: true,
      output: ":root { --primary: #6750a4; }",
    });
  });

  it("loops over every role with kebab-case names", () => {
    const template = `:root {
{%- for color in theme.light %}
  --{{ color[0] | kebab }}: {{ color[1] }};
{%- endfor %}
}`;
    expect(render(template)).toEqual({
      ok: true,
      output: `:root {
  --primary: #6750a4;
  --on-primary-container: #ffffff;
}`,
    });
  });
});

describe("format filters", () => {
  it.each(FORMATS)("override the %s format without changing the color", (format) => {
    expect(render("{{ theme.light.primary | hex }}", format)).toEqual({
      ok: true,
      output: "#6750a4",
    });
  });

  it.each(FORMATS)("convert to %s", (format) => {
    expect(render(`{{ theme.light.primary | ${format} }}`)).toEqual(
      render("{{ theme.light.primary }}", format)
    );
  });
});

describe("template errors", () => {
  it.each([
    ["unknown roles", "\n{{ theme.light.primry }}", "undefined variable: theme.light.primry"],
    ["unknown filters", "\n{{ theme.light.primary | nope }}", "undefined filter: nope"],
    ["values that are not colors", '\n{{ "solid" | hex }}', '"solid" is not a color'],
    ["unclosed blocks", "\n{% if theme %}", "tag {% if theme %} not closed"],
    ["unclosed outputs", "\n{{ theme.light", 'output "{{ theme.light" not closed'],
  ])("reports %s with their line", (_, template, message) => {
    expect(render(template)).toEqual({ ok: false, message, line: 2 });
  });

  it("rejects partials", () => {
    expect(render('{% render "other" %}')).toMatchObject({ ok: false, line: 1 });
  });

  it("stops runaway loops", () => {
    expect(render("{% for i in (1..999999999) %}{{ i }}{% endfor %}")).toMatchObject({
      ok: false,
      line: 1,
    });
  });
});
