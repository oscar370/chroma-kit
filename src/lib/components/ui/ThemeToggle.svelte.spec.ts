import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import { DEFAULT_CONFIG } from "#lib/theme/config";
import { toDaisyCss } from "#lib/theme/daisy";
import { generateTheme } from "#lib/theme/generate";
import ThemeToggle from "./ThemeToggle.svelte";

const theme = generateTheme(DEFAULT_CONFIG);
let style: HTMLStyleElement;

const rootColor = (variable: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(variable).trim();

beforeEach(() => {
  style = document.createElement("style");
  style.textContent = toDaisyCss(theme);
  document.head.append(style);
});

afterEach(() => {
  style.remove();
});

describe("ThemeToggle.svelte", () => {
  it("renders an unchecked dark mode theme controller", async () => {
    await render(ThemeToggle);
    const toggle = page.getByRole("checkbox", { name: "Dark mode" });

    await expect.element(toggle).not.toBeChecked();
    await expect.element(toggle).toHaveClass("theme-controller");
    await expect.element(toggle).toHaveAttribute("value", "dark");
    expect(rootColor("--color-base-100")).toBe(theme.light.surfaceContainerLowest);
  });

  it("applies the dark theme colors while checked", async () => {
    await render(ThemeToggle);
    const toggle = page.getByRole("checkbox", { name: "Dark mode" });

    await toggle.click();
    await expect.element(toggle).toBeChecked();
    expect(rootColor("--color-base-100")).toBe(theme.dark.surfaceContainerLowest);
    expect(getComputedStyle(document.documentElement).colorScheme).toBe("dark");

    await toggle.click();
    expect(rootColor("--color-base-100")).toBe(theme.light.surfaceContainerLowest);
  });
});
