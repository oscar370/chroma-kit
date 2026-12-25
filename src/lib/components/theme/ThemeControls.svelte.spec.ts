import { Variant } from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import { DEFAULT_CONFIG, type ThemeConfig } from "#lib/theme/config";
import ThemeControls from "./ThemeControls.svelte";

async function setup(overrides: Partial<ThemeConfig> = {}) {
  const changes: Partial<ThemeConfig>[] = [];
  const result = await render(ThemeControls, {
    config: { ...DEFAULT_CONFIG, ...overrides },
    onchange: (change: Partial<ThemeConfig>) => changes.push(change),
  });
  const variant = page.getByRole("combobox", { name: "Variant" });
  const contrast = page.getByRole("slider", { name: "Contrast" });
  const spec = page.getByRole("combobox", { name: "Spec version" });
  const platform = page.getByRole("combobox", { name: "Platform" });
  return { ...result, changes, variant, contrast, spec, platform };
}

describe("ThemeControls.svelte", () => {
  it("reflects the config", async () => {
    const { variant, contrast, spec, platform } = await setup({
      variant: Variant.VIBRANT,
      contrast: -0.5,
      specVersion: "2025",
      platform: "watch",
    });

    await expect.element(variant).toHaveValue(String(Variant.VIBRANT));
    await expect.element(contrast).toHaveValue("-0.5");
    await expect.element(page.getByText("-0.5")).toBeInTheDocument();
    await expect.element(spec).toHaveValue("2025");
    await expect.element(platform).toHaveValue("watch");
  });

  it("emits the selected variant as a number", async () => {
    const { variant, changes } = await setup();

    await variant.selectOptions("Fruit salad");

    expect(changes).toEqual([{ variant: Variant.FRUIT_SALAD }]);
  });

  it("emits contrast changes", async () => {
    const { contrast, changes } = await setup();
    const input = contrast.element() as HTMLInputElement;

    input.value = "0.3";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(changes).toEqual([{ contrast: 0.3 }]);
  });

  it("emits spec version and platform changes", async () => {
    const { spec, platform, changes } = await setup({ specVersion: "2025" });

    await spec.selectOptions("2021");
    await platform.selectOptions("Watch");

    expect(changes).toEqual([{ specVersion: "2021" }, { platform: "watch" }]);
  });

  it("disables the spec version for variants without 2025 support", async () => {
    const { spec, platform } = await setup({ variant: Variant.RAINBOW, specVersion: "2025" });

    await expect.element(spec).toBeDisabled();
    await expect.element(spec).toHaveValue("2021");
    await expect
      .element(spec)
      .toHaveAccessibleDescription("This variant only supports the 2021 spec.");
    await expect.element(platform).toBeDisabled();
  });

  it("hides the advanced options while they have their default value", async () => {
    const { spec, platform } = await setup();

    await expect.element(spec).not.toBeInTheDocument();
    await expect.element(platform).not.toBeInTheDocument();
  });

  it("keeps the advanced options open when they go back to their default", async () => {
    const { spec, rerender } = await setup({ specVersion: "2025" });
    await rerender({ config: DEFAULT_CONFIG });

    await expect.element(spec).toHaveValue("2021");
  });

  it("enables the platform only with the 2025 spec", async () => {
    const { platform, rerender } = await setup();
    await page.getByText("Advanced").click();

    await expect.element(platform).toBeDisabled();
    await expect.element(platform).toHaveAccessibleDescription("Only applies with the 2025 spec.");

    await rerender({ config: { ...DEFAULT_CONFIG, specVersion: "2025" } });

    await expect.element(platform).toBeEnabled();
    await expect.element(platform).not.toHaveAccessibleDescription();
  });

  it("notes that watch themes are always dark", async () => {
    const { platform, rerender } = await setup({ specVersion: "2025", platform: "watch" });

    await expect.element(platform).toHaveAccessibleDescription("Watch themes are always dark.");

    await rerender({ config: { ...DEFAULT_CONFIG, platform: "watch" } });

    await expect.element(platform).toHaveAccessibleDescription("Only applies with the 2025 spec.");
  });
});
