import { hexFromArgb, sourceColorFromImageBytes } from "@material/material-color-utilities";

// `sourceColorFromImage` quantizes every pixel at full resolution, which blocks
// the main thread for seconds on large photos. A small sample keeps the
// dominant colors.
const SAMPLE_SIZE = 128;

/** Extracts the seed color of an image as lowercase `#rrggbb`. */
export async function seedFromImage(image: Blob): Promise<string> {
  const bitmap = await createImageBitmap(image);
  const scale = Math.min(1, SAMPLE_SIZE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not get a 2D canvas context");

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const { data } = context.getImageData(0, 0, width, height);
  return hexFromArgb(sourceColorFromImageBytes(data));
}
