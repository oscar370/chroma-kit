import type { Hsb } from "#lib/color/types";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import ColorArea from "./ColorArea.svelte";

const VIOLET: Hsb = { h: 270, s: 40, b: 60 };

async function setup(hsb: Hsb = VIOLET) {
  const changes: Hsb[] = [];
  const result = await render(ColorArea, { hsb, onchange: (next: Hsb) => changes.push(next) });
  const slider = page.getByRole("slider", { name: "Saturation and brightness" });
  return { ...result, changes, slider };
}

async function renderInPopover(autofocus: boolean) {
  const popover = document.createElement("div");
  popover.popover = "auto";
  document.body.append(popover);
  await render(ColorArea, { target: popover, props: { hsb: VIOLET, autofocus } });
  return popover;
}

async function press(slider: ReturnType<typeof page.getByRole>, keys: string) {
  (slider.element() as HTMLElement).focus();
  await userEvent.keyboard(keys);
}

describe("ColorArea.svelte", () => {
  it("exposes saturation and brightness as an accessible slider", async () => {
    const { slider } = await setup();

    await expect.element(slider).toBeInTheDocument();
    await expect
      .element(slider)
      .toHaveAttribute("aria-valuetext", "Saturation 40%, brightness 60%");
  });

  it("changes saturation with the horizontal arrow keys", async () => {
    const { slider, changes } = await setup();

    await press(slider, "{ArrowRight}");

    expect(changes).toEqual([{ h: 270, s: 41, b: 60 }]);
    await expect
      .element(slider)
      .toHaveAttribute("aria-valuetext", "Saturation 41%, brightness 60%");
  });

  it("changes brightness with the vertical arrow and page keys", async () => {
    const { slider, changes } = await setup();

    await press(slider, "{ArrowUp}{PageDown}");

    expect(changes).toEqual([
      { h: 270, s: 40, b: 61 },
      { h: 270, s: 40, b: 51 },
    ]);
  });

  it("does not emit when the value is already at its bound", async () => {
    const { slider, changes } = await setup({ h: 270, s: 100, b: 60 });

    await press(slider, "{ArrowRight}");

    expect(changes).toEqual([]);
  });

  it("keeps the hue when saturation drops to zero", async () => {
    const { slider, changes } = await setup();

    await press(slider, "{Home}");

    expect(changes).toEqual([{ h: 270, s: 0, b: 60 }]);
  });

  it("sets saturation and brightness from a click", async () => {
    const { slider, changes } = await setup();

    await slider.click({ position: { x: 128, y: 128 } });

    const last = changes.at(-1);
    expect(last?.h).toBe(270);
    expect(last?.s).toBeCloseTo(50, 0);
    expect(last?.b).toBeCloseTo(50, 0);
  });

  it("receives focus when an enclosing popover opens", async () => {
    const popover = await renderInPopover(true);

    popover.showPopover();

    await expect.element(page.getByRole("slider")).toHaveFocus();
    popover.remove();
  });

  it("does not take focus without autofocus", async () => {
    const popover = await renderInPopover(false);

    popover.showPopover();

    await expect.element(page.getByRole("slider")).not.toHaveFocus();
    popover.remove();
  });

  it("paints the background with the current hue", async () => {
    const { slider, rerender } = await setup({ h: 120, s: 40, b: 60 });
    const element = slider.element() as HTMLElement;

    expect(getComputedStyle(element).backgroundColor).toBe("rgb(0, 255, 0)");

    await rerender({ hsb: { h: 240, s: 40, b: 60 } });

    expect(getComputedStyle(element).backgroundColor).toBe("rgb(0, 0, 255)");
  });
});
