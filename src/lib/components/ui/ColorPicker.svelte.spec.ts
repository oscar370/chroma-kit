import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import ColorPicker from "./ColorPicker.svelte";

async function setup(value = "#6750a4") {
  const changes: string[] = [];
  const result = await render(ColorPicker, {
    id: "seed",
    value,
    onchange: (next: string) => changes.push(next),
  });
  const input = page.getByRole("textbox");
  const button = page.getByRole("button", { name: "Open color picker" });
  const select = page.getByRole("combobox", { name: "Color format" });
  const popover = result.container.querySelector<HTMLElement>("[popover]")!;
  const area = page.getByRole("slider", { name: "Saturation and brightness" });
  const hue = page.getByRole("slider", { name: "Hue" });
  return { ...result, changes, input, button, select, popover, area, hue };
}

const inputElement = () => page.getByRole("textbox").element() as HTMLInputElement;

afterEach(() => {
  document.querySelectorAll("[data-outside]").forEach((element) => element.remove());
});

describe("ColorPicker.svelte", () => {
  it("renders an input with the given id and named controls", async () => {
    const { input, button, select, popover } = await setup();

    await expect.element(input).toHaveAttribute("id", "seed");
    await expect.element(input).toHaveValue("#6750a4");
    await expect.element(button).toBeInTheDocument();
    await expect.element(select).toHaveValue("hex");
    expect(popover.getAttribute("role")).toBe("dialog");
    expect(popover.getAttribute("aria-label")).toBe("Color picker");
    expect(popover.matches(":popover-open")).toBe(false);
  });

  it("emits a normalized hex when typing a valid color", async () => {
    const { input, changes } = await setup();

    await input.fill("#F00");

    expect(changes).toEqual(["#ff0000"]);
  });

  it("accepts any format and reformats on blur", async () => {
    const { input, changes } = await setup();

    await input.fill("rgb(0 128 255)");
    expect(changes).toEqual(["#0080ff"]);
    await expect.element(input).toHaveValue("rgb(0 128 255)");

    inputElement().blur();

    await expect.element(input).toHaveValue("#0080ff");
  });

  it("discards the typed text with Escape", async () => {
    const { input, changes } = await setup();

    await input.fill("#12");
    await userEvent.keyboard("{Escape}");

    expect(changes).toEqual([]);
    await expect.element(input).toHaveValue("#6750a4");
  });

  it("flags invalid text on Enter and reverts it on blur", async () => {
    const { input, changes } = await setup();

    await input.fill("not a color");
    await expect.element(input).toHaveAttribute("aria-invalid", "false");

    await userEvent.keyboard("{Enter}");
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await expect.element(input).toHaveValue("not a color");

    inputElement().blur();

    await expect.element(input).toHaveAttribute("aria-invalid", "false");
    await expect.element(input).toHaveValue("#6750a4");
    expect(changes).toEqual([]);
  });

  it("reformats the input when the format changes without emitting", async () => {
    const { select, changes } = await setup();

    await select.selectOptions("oklch");

    await expect.poll(() => inputElement().value).toMatch(/^oklch\(/);
    expect(changes).toEqual([]);
  });

  it("opens the popover and focuses the area", async () => {
    const { button, popover, area } = await setup();

    await button.click();

    expect(popover.matches(":popover-open")).toBe(true);
    await expect.element(area).toHaveFocus();
  });

  it("closes with Escape and returns focus to the button", async () => {
    const { button, popover } = await setup();

    await button.click();
    await userEvent.keyboard("{Escape}");

    expect(popover.matches(":popover-open")).toBe(false);
    await expect.element(button).toHaveFocus();
  });

  it("closes when clicking outside", async () => {
    const { button, popover } = await setup();
    const outside = document.createElement("button");
    outside.textContent = "Outside";
    outside.dataset.outside = "";
    document.body.append(outside);

    await button.click();
    await page.getByRole("button", { name: "Outside" }).click();

    expect(popover.matches(":popover-open")).toBe(false);
  });

  it("updates the value and input from the area", async () => {
    const { button, input, changes } = await setup("#ff0000");

    await button.click();
    await userEvent.keyboard("{ArrowDown}");

    expect(changes).toHaveLength(1);
    expect(changes[0]).not.toBe("#ff0000");
    await expect.element(input).toHaveValue(changes[0]);
  });

  it("does not snap to the rounded hex after its own changes", async () => {
    const { button, area } = await setup("#050407");

    await button.click();
    await userEvent.keyboard("{ArrowRight>8/}");

    // Starts at saturation 42.9%. Rebuilding HSB from the emitted 8-bit hex
    // would snap it to a quantized value instead of 50.9%.
    await expect.element(area).toHaveAttribute("aria-valuetext", "Saturation 51%, brightness 3%");
  });

  it("keeps the hue when an external gray arrives", async () => {
    const { button, hue, rerender, changes } = await setup();

    await rerender({ value: "#808080" });
    await button.click();

    await expect.element(hue).toHaveAttribute("aria-valuetext", "256 degrees, purple");
    expect(changes).toEqual([]);
  });

  it("follows external value changes without emitting", async () => {
    const { input, rerender, changes } = await setup();

    await rerender({ value: "#00ff00" });

    await expect.element(input).toHaveValue("#00ff00");
    expect(changes).toEqual([]);
  });
});
