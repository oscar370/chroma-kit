import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "./config";
import { toDaisyCss } from "./daisy";
import { generateTheme } from "./generate";

const theme = generateTheme(DEFAULT_CONFIG);
const css = toDaisyCss(theme);
const [light, dark] = css.split("}").filter(Boolean);

describe("toDaisyCss", () => {
  it("targets :root for light and the theme controller for dark", () => {
    expect(light).toMatch(/^:root\{color-scheme:light;/);
    expect(dark).toMatch(
      /^:root:has\(input\.theme-controller\[value="dark"\]:checked\),\[data-theme="dark"\]\{color-scheme:dark;/
    );
  });

  it("maps Material roles to daisyUI variables per mode", () => {
    expect(light).toContain(`--color-primary:${theme.light.primary};`);
    expect(light).toContain(`--color-base-100:${theme.light.surfaceContainerLowest};`);
    expect(dark).toContain(`--color-accent:${theme.dark.tertiary};`);
    expect(dark).toContain(`--color-base-content:${theme.dark.onSurface};`);
  });

  it("resolves every mapped role", () => {
    expect(css).not.toContain("undefined");
  });

  it("keeps daisyUI's info, success and warning colors", () => {
    expect(css).not.toMatch(/--color-(info|success|warning)/);
  });
});
