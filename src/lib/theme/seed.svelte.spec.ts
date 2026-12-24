// Runs in the browser project because it needs `createImageBitmap` and
// `OffscreenCanvas`.
import { argbFromHex, Hct } from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import { seedFromImage } from "./seed";

async function solidImage(color: string, width: number, height: number): Promise<Blob> {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  return canvas.convertToBlob({ type: "image/png" });
}

const hue = (hex: string) => Hct.fromInt(argbFromHex(hex)).hue;

function hueDistance(a: string, b: string): number {
  const distance = Math.abs(hue(a) - hue(b)) % 360;
  return Math.min(distance, 360 - distance);
}

describe("seedFromImage", () => {
  it("returns a lowercase hex seed close to the dominant hue", async () => {
    const seed = await seedFromImage(await solidImage("#1e88e5", 64, 48));

    expect(seed).toMatch(/^#[0-9a-f]{6}$/);
    expect(hueDistance(seed, "#1e88e5")).toBeLessThan(10);
  });

  it("samples large images", async () => {
    const seed = await seedFromImage(await solidImage("#43a047", 3000, 2000));

    expect(hueDistance(seed, "#43a047")).toBeLessThan(10);
  });

  it("rejects data that is not an image", async () => {
    await expect(
      seedFromImage(new Blob(["not an image"], { type: "image/png" }))
    ).rejects.toThrow();
  });
});
