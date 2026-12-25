import { DEFAULT_CONFIG } from "#lib/theme/config";
import { generateTheme } from "#lib/theme/generate";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import Palette from "./Palette.svelte";

const theme = generateTheme(DEFAULT_CONFIG);
const roles = Object.keys(theme.light);

const swatch = (role: string) => page.getByRole("button", { name: role, exact: true });

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.style.colorScheme = "";
});

describe("Palette.svelte", () => {
  it("shows only existing roles with their text color", async () => {
    await render(Palette, { theme });
    const swatches = page.getByRole("button").elements();
    const names = swatches.map((element) => element.lastElementChild!.textContent);
    const samples = swatches.map((element) => element.firstElementChild as HTMLElement);

    expect(names.filter((name) => !roles.includes(name))).toEqual([]);
    expect(samples.filter(({ style }) => !style.backgroundColor)).toEqual([]);
    expect(samples.filter((el) => el.textContent.trim() && !el.style.color)).toEqual([]);
  });

  it("lists every role on demand", async () => {
    await render(Palette, { theme });
    const initial = page.getByRole("button").elements().length;
    await page.getByText(`All ${roles.length} roles`).click();

    expect(page.getByRole("button").elements()).toHaveLength(initial + roles.length);
  });

  it.each(["light", "dark"] as const)("shows and copies the %s color", async (mode) => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    document.documentElement.style.colorScheme = mode;
    await render(Palette, {
      theme: {
        light: { ...theme.light, primary: "#ff0000" },
        dark: { ...theme.dark, primary: "#0000ff" },
      },
    });
    const [hex, rgb] =
      mode === "light" ? ["#ff0000", "rgb(255, 0, 0)"] : ["#0000ff", "rgb(0, 0, 255)"];

    const sample = swatch("primary").element().firstElementChild!;
    expect(getComputedStyle(sample).backgroundColor).toBe(rgb);

    await swatch("primary").click();
    expect(writeText).toHaveBeenCalledWith(hex);
    await expect.element(swatch("Copied")).toBeInTheDocument();
  });

  it("reports when the clipboard is not available", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("Denied"));
    await render(Palette, { theme });
    await swatch("primary").click();

    await expect.element(swatch("Copy failed")).toBeInTheDocument();
  });
});
