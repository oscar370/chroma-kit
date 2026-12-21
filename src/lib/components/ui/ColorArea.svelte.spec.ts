import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import ColorArea from "./ColorArea.svelte";

describe("ColorArea.svelte", () => {
  it("exposes the area as an accessible slider", async () => {
    await render(ColorArea, { value: "#6750a4", colorSpace: "hsl" });

    await expect.element(page.getByRole("slider", { name: "Color area" })).toBeInTheDocument();
  });

  it("does not crash when given an invalid hex value", async () => {
    await render(ColorArea, { value: "not-a-hex", colorSpace: "hsl" });

    await expect.element(page.getByRole("slider", { name: "Color area" })).toBeInTheDocument();
  });

  it("changes the color with the arrow keys", async () => {
    const changes: string[] = [];
    await render(ColorArea, {
      value: "#6750a4",
      colorSpace: "hsl",
      onchange: (value: string) => changes.push(value),
    });

    const slider = page.getByRole("slider", { name: "Color area" });
    (slider.element() as HTMLCanvasElement).focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatch(/^#[0-9a-f]{6}$/);
    expect(changes[0]).not.toBe("#6750a4");
  });

  it("changes the color when clicking the area", async () => {
    const changes: string[] = [];
    await render(ColorArea, {
      value: "#6750a4",
      colorSpace: "hsl",
      onchange: (value: string) => changes.push(value),
    });

    const slider = page.getByRole("slider", { name: "Color area" });
    await slider.click({ position: { x: 128, y: 128 } });

    expect(changes.length).toBeGreaterThan(0);
    expect(changes[changes.length - 1]).toMatch(/^#[0-9a-f]{6}$/);
  });
});
