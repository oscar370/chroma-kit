import { DEFAULT_CONFIG } from "#lib/theme/config";
import { generateTheme } from "#lib/theme/generate";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import CodeEditor from "./CodeEditor.svelte";

const theme = generateTheme(DEFAULT_CONFIG);
const editor = page.getByRole("textbox", { name: "Template" });

async function setup(props: Partial<{ value: string; language: string; readonly: boolean }> = {}) {
  const onchange = vi.fn<(value: string) => void>();
  const base = { value: "", language: "css", ariaLabel: "Template", theme, onchange, ...props };
  const result = await render(CodeEditor, base);
  return { onchange, rerender: (next: object) => result.rerender({ ...base, ...next }) };
}

describe("CodeEditor.svelte", () => {
  it("emits typed text", async () => {
    const { onchange } = await setup();
    await editor.fill("color");

    expect(onchange).toHaveBeenLastCalledWith("color");
  });

  it("follows external values without emitting them", async () => {
    const { onchange, rerender } = await setup({ value: "first" });
    await rerender({ value: "second" });

    await expect.element(editor).toHaveTextContent("second");
    expect(onchange).not.toHaveBeenCalled();
  });

  it("cannot be edited when it is read-only", async () => {
    const { onchange } = await setup({ value: "code", readonly: true });
    await editor.click();
    await userEvent.keyboard("x");

    await expect.element(editor).toHaveAttribute("aria-readonly", "true");
    await expect.element(editor).toHaveTextContent("code");
    expect(onchange).not.toHaveBeenCalled();
  });

  it("completes theme paths and custom filters", async () => {
    await setup();
    await editor.click();
    await userEvent.keyboard("{{{{ theme.dark.onPrimaryC");
    await expect.element(page.getByRole("option", { name: "onPrimaryContainer" })).toBeVisible();

    await editor.fill("");
    await userEvent.keyboard("{{{{ theme.dark.primary | okl");
    await expect.element(page.getByRole("option", { name: "oklch" })).toBeVisible();
  });

  it("underlines the line with an error", async () => {
    const { rerender } = await setup({ value: "first\nsecond" });
    await rerender({ value: "first\nsecond", error: { message: "Wrong", line: 2 } });

    await expect.element(editor).toHaveAttribute("aria-invalid", "true");
    await expect
      .poll(() => document.querySelector(".cm-lintRange-error")?.textContent)
      .toBe("second");
  });

  it("highlights the exported language, or none if it is unknown", async () => {
    const highlighted = () => document.querySelectorAll(".cm-line span").length;
    const { rerender } = await setup({ value: "a { color: red; }", language: "unknown" });
    expect(highlighted()).toBe(0);

    await rerender({ language: "css", value: "a { color: red; }" });
    await expect.poll(highlighted).toBeGreaterThan(0);
  });

  it("does not trap the Tab key", async () => {
    await setup({ value: "code" });
    await editor.click();
    await userEvent.keyboard("{Tab}");

    await expect.element(editor).not.toHaveFocus();
  });
});
