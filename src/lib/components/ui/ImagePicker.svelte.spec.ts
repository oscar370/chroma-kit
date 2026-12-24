import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import ImagePicker from "./ImagePicker.svelte";

const DEFAULT_SRC = "/default.png";

type ChangeEvent = Event & { currentTarget: EventTarget & HTMLInputElement };

async function setup(props: { alt?: string; id?: string } = {}) {
  const files: (File | undefined)[] = [];
  const result = await render(ImagePicker, {
    defaultSrc: DEFAULT_SRC,
    onchange: (event: ChangeEvent) => files.push(event.currentTarget.files?.[0]),
    ...props,
  });
  const image = page.getByRole("img");
  const button = page.getByRole("button", { name: "Change image" });
  const input = result.container.querySelector<HTMLInputElement>('input[type="file"]')!;
  return { ...result, files, image, button, input };
}

const imageFile = (name: string) => new File(["image"], name, { type: "image/png" });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ImagePicker.svelte", () => {
  it("renders the default image and the change button", async () => {
    const { image, button } = await setup();

    await expect.element(image).toHaveAttribute("src", DEFAULT_SRC);
    await expect.element(image).toHaveAttribute("alt", "Selected image");
    await expect.element(button).toBeInTheDocument();
  });

  it("accepts a custom alt and input id", async () => {
    const { image, input } = await setup({ alt: "Seed image", id: "seed-image" });

    await expect.element(image).toHaveAttribute("alt", "Seed image");
    expect(input.id).toBe("seed-image");
  });

  it("renders a hidden file input that accepts images", async () => {
    const { input } = await setup();

    expect(input.accept).toBe("image/*");
    expect(input.checkVisibility()).toBe(false);
  });

  it("opens the file input from the button", async () => {
    const click = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {});
    const { button, input } = await setup();

    await button.click();

    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.contexts[0]).toBe(input);
  });

  it("previews the selected file and forwards the change event", async () => {
    const { input, image, files } = await setup();
    const file = imageFile("a.png");

    await userEvent.upload(input, file);

    expect(files).toHaveLength(1);
    expect(files[0]?.name).toBe("a.png");
    await expect.element(image).toHaveAttribute("src", expect.stringMatching(/^blob:/));
  });

  it("revokes the previous preview when another file is selected", async () => {
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    const { input, image } = await setup();

    await userEvent.upload(input, imageFile("a.png"));
    const first = image.element().getAttribute("src");
    await userEvent.upload(input, imageFile("b.png"));

    expect(revoke).toHaveBeenCalledExactlyOnceWith(first);
    await expect.element(image).not.toHaveAttribute("src", first);
  });

  it("revokes the active preview on unmount", async () => {
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    const { input, image, unmount } = await setup();

    await userEvent.upload(input, imageFile("a.png"));
    const src = image.element().getAttribute("src");
    await unmount();

    expect(revoke).toHaveBeenCalledExactlyOnceWith(src);
  });

  it("follows external defaultSrc changes", async () => {
    const { image, rerender } = await setup();

    await rerender({ defaultSrc: "/other.png" });

    await expect.element(image).toHaveAttribute("src", "/other.png");
  });
});
