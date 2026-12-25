import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ComponentPreview from "./ComponentPreview.svelte";

const preview = () => page.getByRole("region", { name: "Preview with daisyUI" });
const primaryButton = () => page.getByRole("button", { name: "primary", exact: true });

describe("ComponentPreview.svelte", () => {
  it("renders the components without a spinner when idle", async () => {
    await render(ComponentPreview);

    await expect.element(preview()).toHaveAttribute("aria-busy", "false");
    await expect.element(primaryButton()).toBeInTheDocument();
    await expect.element(page.getByRole("status")).not.toBeInTheDocument();
  });

  it("overlays a spinner while busy", async () => {
    await render(ComponentPreview, { busy: true });

    await expect.element(preview()).toHaveAttribute("aria-busy", "true");
    await expect
      .element(page.getByRole("status", { name: "Generating theme" }))
      .toBeInTheDocument();
  });

  it("keeps the components when the overlay toggles", async () => {
    const { rerender } = await render(ComponentPreview);
    const button = primaryButton().element();

    await rerender({ busy: true });
    await expect.element(page.getByRole("status")).toBeInTheDocument();
    await rerender({ busy: false });
    await expect.element(page.getByRole("status")).not.toBeInTheDocument();

    expect(primaryButton().element()).toBe(button);
  });
});
