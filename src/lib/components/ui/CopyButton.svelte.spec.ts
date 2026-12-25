import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import CopyButton from "./CopyButton.svelte";

afterEach(() => vi.restoreAllMocks());

describe("CopyButton.svelte", () => {
  it("copies the text and confirms it", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await render(CopyButton, { text: "code" });

    await page.getByRole("button", { name: "Copy" }).click();

    expect(writeText).toHaveBeenCalledWith("code");
    await expect.element(page.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("reports when the clipboard is not available", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("Denied"));
    await render(CopyButton, { text: "code" });

    await page.getByRole("button", { name: "Copy" }).click();

    await expect.element(page.getByRole("button", { name: "Copy failed" })).toBeInTheDocument();
  });
});
