import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import HueSlider from "./HueSlider.svelte";

async function setup(hue = 256) {
  const changes: number[] = [];
  const result = await render(HueSlider, { hue, onchange: (next: number) => changes.push(next) });
  const slider = page.getByRole("slider", { name: "Hue" });
  const input = slider.element() as HTMLInputElement;
  return { ...result, changes, slider, input };
}

async function press(input: HTMLInputElement, keys: string) {
  input.focus();
  await userEvent.keyboard(keys);
}

describe("HueSlider.svelte", () => {
  it("exposes the hue as an accessible slider with a color name", async () => {
    const { slider } = await setup();

    await expect.element(slider).toBeInTheDocument();
    await expect.element(slider).toHaveAttribute("aria-valuetext", "256 degrees, purple");
  });

  it("changes the hue with the arrow keys", async () => {
    const { slider, input, changes } = await setup();

    await press(input, "{ArrowRight}");

    expect(changes).toEqual([257]);
    await expect.element(slider).toHaveAttribute("aria-valuetext", "257 degrees, purple");
  });

  it("jumps to the ends with Home and End", async () => {
    const { input, changes } = await setup();

    await press(input, "{Home}{End}");

    expect(changes).toEqual([0, 360]);
  });

  it("does not emit when the hue is already at its bound", async () => {
    const { input, changes } = await setup(360);

    await press(input, "{ArrowRight}");

    expect(changes).toEqual([]);
  });

  it("emits whole degrees when the hue has decimals", async () => {
    const { input, changes } = await setup(256.4);

    await press(input, "{ArrowRight}");

    expect(changes).toEqual([257]);
  });

  it("follows external hue changes", async () => {
    const { input, rerender } = await setup();

    await rerender({ hue: 120 });

    expect(input.value).toBe("120");
    expect(input.style.getPropertyValue("--range-thumb")).toBe("hsl(120 100% 50%)");
  });
});
